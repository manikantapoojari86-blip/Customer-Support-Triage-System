from typing import Literal
from pydantic import BaseModel, Field, field_validator

CategoryLiteral = Literal[
    "Billing",
    "Technical Support",
    "Account",
    "Order / Delivery",
    "Refund",
    "General Inquiry",
]

PriorityLiteral = Literal["P1", "P2", "P3", "P4"]

SentimentLiteral = Literal["Positive", "Neutral", "Frustrated"]

TeamLiteral = Literal[
    "Billing Team",
    "Technical Support Team",
    "Account Team",
    "Order & Delivery Team",
    "Refunds Team",
    "General Support Team",
]


class TicketClassification(BaseModel):
    category: CategoryLiteral
    priority: PriorityLiteral
    sentiment: SentimentLiteral
    team: TeamLiteral
    reply: str = Field(..., min_length=15, max_length=2000)

    @field_validator("reply")
    @classmethod
    def validate_reply(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 15:
            raise ValueError("Drafted reply must be at least 15 characters long.")
        return cleaned


class SingleTicketRequest(BaseModel):
    ticket_text: str = Field(..., min_length=5, max_length=5000)

    @field_validator("ticket_text")
    @classmethod
    def validate_ticket_text(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise ValueError("Ticket text must be at least 5 characters long.")
        return cleaned


class BulkTicketRequest(BaseModel):
    tickets: list[str] = Field(..., min_length=1, max_length=100)


class TicketRecord(BaseModel):
    id: int
    ticket_text: str
    category: CategoryLiteral
    priority: PriorityLiteral
    sentiment: SentimentLiteral
    team: str
    reply: str
    created_at: str


class BulkFailureItem(BaseModel):
    index: int
    ticket_text: str
    error: str


class BulkTriageResponse(BaseModel):
    processed_count: int
    failed_count: int
    results: list[TicketRecord]
    failures: list[BulkFailureItem]


class AnalyticsResponse(BaseModel):
    total_tickets: int
    by_category: dict[str, int]
    by_priority: dict[str, int]
    by_sentiment: dict[str, int]
    by_team: dict[str, int]


class EvaluationItemInput(BaseModel):
    id: int
    ticket_text: str = Field(..., min_length=5)
    expected_category: CategoryLiteral
    expected_priority: PriorityLiteral
    expected_sentiment: SentimentLiteral
    expected_team: TeamLiteral


class EvaluationRequest(BaseModel):
    dataset: list[EvaluationItemInput] = Field(..., min_length=1, max_length=50)


class EvaluationItemResult(BaseModel):
    id: int
    ticket_text: str
    expected_category: str
    predicted_category: str | None = None
    category_match: bool = False
    expected_priority: str
    predicted_priority: str | None = None
    priority_match: bool = False
    expected_sentiment: str
    predicted_sentiment: str | None = None
    sentiment_match: bool = False
    expected_team: str
    predicted_team: str | None = None
    team_match: bool = False
    reply: str | None = None
    error: str | None = None


class EvaluationSummary(BaseModel):
    total_evaluated: int
    successful_predictions: int
    failed_predictions: int
    category_accuracy: float
    priority_accuracy: float
    sentiment_accuracy: float
    team_accuracy: float
    overall_exact_accuracy: float
    items: list[EvaluationItemResult]
