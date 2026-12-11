import json
import os
from typing import Any

from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import ValidationError

from schemas import TicketClassification

load_dotenv()

CLASSIFICATION_SYSTEM_PROMPT = """
You are an expert AI Customer Support Ticket Triage Engine for fast food, e-commerce, and fintech operations.

Analyze the customer support ticket and classify it into STRICT JSON matching the exact schema below.

ALLOWED CATEGORIES (choose exactly one):
- "Billing" (double charges, failed payments, unexpected invoices, card declines, subscription charges)
- "Technical Support" (app crashes, 500 errors, checkout bugs, API/SDK glitches, broken features)
- "Account" (login issues, password resets, locked accounts, 2FA failures, profile updates, KYC blocks)
- "Order / Delivery" (missing deliveries, late drivers, wrong items, cold food, damaged packages, tracking errors)
- "Refund" (refund status inquiries, delayed refunds, partial refunds, chargeback requests, return reimbursements)
- "General Inquiry" (business hours, menu/product questions, policy questions, general feedback)

ALLOWED PRIORITIES (choose exactly one):
- "P1" (Critical: account compromise, unauthorized transactions, double charge blocking funds, total app outage, severe safety/allergy issue, stuck high-value transfer)
- "P2" (High: failed payment during active checkout, missing delivery right now, locked out of account, damaged item received, incorrect order)
- "P3" (Medium: delayed refund beyond normal window, non-blocking UI bug, promo code not applying, invoice copy request)
- "P4" (Low: general product question, feature suggestion, polite positive feedback, store hours inquiry)

ALLOWED SENTIMENTS (choose exactly one):
- "Positive"
- "Neutral"
- "Frustrated"

ALLOWED TEAMS (must match the category):
- "Billing" -> "Billing Team"
- "Technical Support" -> "Technical Support Team"
- "Account" -> "Account Team"
- "Order / Delivery" -> "Order & Delivery Team"
- "Refund" -> "Refunds Team"
- "General Inquiry" -> "General Support Team"

OUTPUT RULES:
1. Return ONLY a single valid raw JSON object.
2. Do NOT wrap the JSON in Markdown code fences (no ```json or ```).
3. Do NOT include any commentary, explanations, or extra keys.
4. "reply" must be a concise, empathetic, professional first response (2-4 sentences) tailored specifically to the customer's issue.

REQUIRED JSON SHAPE:
{
  "category": "Billing",
  "priority": "P2",
  "sentiment": "Frustrated",
  "team": "Billing Team",
  "reply": "We apologize for the inconvenience. Our billing team is investigating the charge and will follow up shortly."
}
""".strip()


class AIClassificationError(Exception):
    """Raised when Gemini fails to return valid, schema-compliant JSON after retries."""


def _get_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        raise AIClassificationError(
            "GEMINI_API_KEY is not configured in backend/.env. Set a valid Google Gemini API key."
        )
    return genai.Client(api_key=api_key)


def _extract_strict_json(raw_text: str) -> dict[str, Any]:
    cleaned = raw_text.strip()
    if cleaned.startswith("```") or "```" in cleaned:
        raise ValueError("Response contained Markdown code fences instead of raw JSON.")
    parsed = json.loads(cleaned)
    if not isinstance(parsed, dict):
        raise ValueError("JSON root must be an object.")
    return parsed


def classify_ticket(ticket_text: str, max_retries: int = 2) -> TicketClassification:
    """
    Calls Google Gemini to classify a single customer support ticket.
    Validates output with Pydantic and retries up to `max_retries` times
    (total 3 attempts) if JSON or schema validation fails.
    """
    client = _get_client()
    model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

    last_error: str = "Unknown classification failure"
    total_attempts = 1 + max_retries

    for attempt in range(1, total_attempts + 1):
        prompt_parts = [f"Customer Support Ticket:\n{ticket_text.strip()}"]
        if attempt > 1:
            prompt_parts.append(
                f"\nPrevious response was rejected ({last_error}). "
                "Return ONLY raw valid JSON matching the required keys and exact allowed values."
            )

        try:
            response = client.models.generate_content(
                model=model_name,
                contents="\n".join(prompt_parts),
                config=types.GenerateContentConfig(
                    system_instruction=CLASSIFICATION_SYSTEM_PROMPT,
                    response_mime_type="application/json",
                    temperature=0.1,
                ),
            )
            raw_text = (response.text or "").strip()
            if not raw_text:
                raise ValueError("Empty response from Gemini model.")

            parsed_json = _extract_strict_json(raw_text)
            return TicketClassification.model_validate(parsed_json)

        except (json.JSONDecodeError, ValidationError, ValueError) as exc:
            last_error = str(exc)
            continue
        except Exception as exc:
            raise AIClassificationError(f"Gemini API request failed: {exc}") from exc

    raise AIClassificationError(
        f"Malformed AI response after {total_attempts} attempts: {last_error}"
    )
