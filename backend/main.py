import asyncio
import csv
import io
import os

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from ai_service import AIClassificationError, classify_ticket
from database import get_analytics, get_tickets, init_db, insert_ticket
from schemas import (
    AnalyticsResponse,
    BulkFailureItem,
    BulkTicketRequest,
    BulkTriageResponse,
    EvaluationItemResult,
    EvaluationRequest,
    EvaluationSummary,
    SingleTicketRequest,
    TicketRecord,
)

load_dotenv()

app = FastAPI(
    title="Customer Support Ticket Triage API",
    description="AI-powered customer support ticket triage backend using FastAPI, Google Gemini, Pydantic, and SQLite.",
    version="1.0.0",
)

raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.run\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    init_db()


@app.get("/api/health")
def health_check() -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    return {
        "status": "ok",
        "database": "sqlite",
        "gemini_configured": bool(api_key and api_key != "your_gemini_api_key_here"),
        "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
    }


@app.post("/api/triage", response_model=TicketRecord)
async def triage_single_ticket(payload: SingleTicketRequest) -> TicketRecord:
    try:
        classification = await asyncio.to_thread(classify_ticket, payload.ticket_text)
    except AIClassificationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return insert_ticket(payload.ticket_text, classification)


async def _process_ticket_list(ticket_texts: list[str]) -> BulkTriageResponse:
    results: list[TicketRecord] = []
    failures: list[BulkFailureItem] = []

    semaphore = asyncio.Semaphore(4)

    async def process_one(index: int, raw_text: str) -> None:
        cleaned = raw_text.strip()
        if len(cleaned) < 5:
            failures.append(
                BulkFailureItem(
                    index=index,
                    ticket_text=raw_text,
                    error="Ticket description must be at least 5 characters.",
                )
            )
            return

        async with semaphore:
            try:
                classification = await asyncio.to_thread(classify_ticket, cleaned)
                record = insert_ticket(cleaned, classification)
                results.append(record)
            except AIClassificationError as exc:
                failures.append(
                    BulkFailureItem(index=index, ticket_text=cleaned, error=str(exc))
                )

    await asyncio.gather(*(process_one(idx, text) for idx, text in enumerate(ticket_texts)))
    results.sort(key=lambda item: item.id, reverse=True)

    return BulkTriageResponse(
        processed_count=len(results),
        failed_count=len(failures),
        results=results,
        failures=failures,
    )


@app.post("/api/triage/bulk", response_model=BulkTriageResponse)
async def triage_bulk_tickets(payload: BulkTicketRequest) -> BulkTriageResponse:
    return await _process_ticket_list(payload.tickets)


@app.post("/api/triage/csv", response_model=BulkTriageResponse)
async def triage_csv_file(file: UploadFile = File(...)) -> BulkTriageResponse:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file.")

    content_bytes = await file.read()
    try:
        content = content_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="CSV file must be UTF-8 encoded.") from exc

    reader = csv.DictReader(io.StringIO(content))
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV file is empty or missing headers.")

    normalized_headers = {h.strip().lower(): h for h in reader.fieldnames if h}
    text_column = None
    for candidate in ("ticket_text", "ticket", "description", "message", "text", "issue"):
        if candidate in normalized_headers:
            text_column = normalized_headers[candidate]
            break

    if text_column is None:
        raise HTTPException(
            status_code=400,
            detail="CSV must include a 'ticket_text', 'ticket', 'description', or 'message' column.",
        )

    tickets = [
        (row.get(text_column) or "").strip()
        for row in reader
        if (row.get(text_column) or "").strip()
    ]

    if not tickets:
        raise HTTPException(status_code=400, detail="No valid ticket rows found in CSV.")

    return await _process_ticket_list(tickets)


@app.get("/api/tickets", response_model=list[TicketRecord])
def list_tickets(
    category: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    sentiment: str | None = Query(default=None),
    team: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> list[TicketRecord]:
    return get_tickets(
        category=category,
        priority=priority,
        sentiment=sentiment,
        team=team,
        search=search,
    )


@app.get("/api/analytics", response_model=AnalyticsResponse)
def read_analytics() -> AnalyticsResponse:
    data = get_analytics()
    return AnalyticsResponse(**data)


@app.post("/api/evaluate", response_model=EvaluationSummary)
async def evaluate_labeled_dataset(payload: EvaluationRequest) -> EvaluationSummary:
    semaphore = asyncio.Semaphore(4)
    evaluated_items: list[EvaluationItemResult] = []

    async def eval_one(item) -> EvaluationItemResult:
        async with semaphore:
            try:
                prediction = await asyncio.to_thread(classify_ticket, item.ticket_text)
                return EvaluationItemResult(
                    id=item.id,
                    ticket_text=item.ticket_text,
                    expected_category=item.expected_category,
                    predicted_category=prediction.category,
                    category_match=(prediction.category == item.expected_category),
                    expected_priority=item.expected_priority,
                    predicted_priority=prediction.priority,
                    priority_match=(prediction.priority == item.expected_priority),
                    expected_sentiment=item.expected_sentiment,
                    predicted_sentiment=prediction.sentiment,
                    sentiment_match=(prediction.sentiment == item.expected_sentiment),
                    expected_team=item.expected_team,
                    predicted_team=prediction.team,
                    team_match=(prediction.team == item.expected_team),
                    reply=prediction.reply,
                )
            except AIClassificationError as exc:
                return EvaluationItemResult(
                    id=item.id,
                    ticket_text=item.ticket_text,
                    expected_category=item.expected_category,
                    expected_priority=item.expected_priority,
                    expected_sentiment=item.expected_sentiment,
                    expected_team=item.expected_team,
                    error=str(exc),
                )

    evaluated_items = list(await asyncio.gather(*(eval_one(item) for item in payload.dataset)))
    evaluated_items.sort(key=lambda x: x.id)

    total = len(evaluated_items)
    successful = sum(1 for item in evaluated_items if item.error is None)
    failed = total - successful

    cat_correct = sum(1 for item in evaluated_items if item.category_match)
    pri_correct = sum(1 for item in evaluated_items if item.priority_match)
    sen_correct = sum(1 for item in evaluated_items if item.sentiment_match)
    team_correct = sum(1 for item in evaluated_items if item.team_match)
    exact_correct = sum(
        1
        for item in evaluated_items
        if item.category_match
        and item.priority_match
        and item.sentiment_match
        and item.team_match
    )

    def pct(correct: int) -> float:
        return round((correct / total) * 100, 2) if total > 0 else 0.0

    return EvaluationSummary(
        total_evaluated=total,
        successful_predictions=successful,
        failed_predictions=failed,
        category_accuracy=pct(cat_correct),
        priority_accuracy=pct(pri_correct),
        sentiment_accuracy=pct(sen_correct),
        team_accuracy=pct(team_correct),
        overall_exact_accuracy=pct(exact_correct),
        items=evaluated_items,
    )
