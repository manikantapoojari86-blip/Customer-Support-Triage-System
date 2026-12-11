import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

from schemas import TicketClassification, TicketRecord

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = BASE_DIR / "tickets.db"

ALL_CATEGORIES = [
    "Billing",
    "Technical Support",
    "Account",
    "Order / Delivery",
    "Refund",
    "General Inquiry",
]
ALL_PRIORITIES = ["P1", "P2", "P3", "P4"]
ALL_SENTIMENTS = ["Positive", "Neutral", "Frustrated"]
ALL_TEAMS = [
    "Billing Team",
    "Technical Support Team",
    "Account Team",
    "Order & Delivery Team",
    "Refunds Team",
    "General Support Team",
]


def get_db_path() -> Path:
    configured = os.getenv("DATABASE_PATH", "").strip()
    if not configured:
        return DEFAULT_DB_PATH
    path = Path(configured)
    if not path.is_absolute():
        return BASE_DIR / path
    return path


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_text TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL,
                sentiment TEXT NOT NULL,
                team TEXT NOT NULL,
                reply TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


def _row_to_ticket(row: sqlite3.Row) -> TicketRecord:
    return TicketRecord(
        id=row["id"],
        ticket_text=row["ticket_text"],
        category=row["category"],
        priority=row["priority"],
        sentiment=row["sentiment"],
        team=row["team"],
        reply=row["reply"],
        created_at=str(row["created_at"]),
    )


def insert_ticket(ticket_text: str, classification: TicketClassification) -> TicketRecord:
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO tickets (ticket_text, category, priority, sentiment, team, reply)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                ticket_text.strip(),
                classification.category,
                classification.priority,
                classification.sentiment,
                classification.team,
                classification.reply,
            ),
        )
        ticket_id = cursor.lastrowid
        row = conn.execute(
            "SELECT id, ticket_text, category, priority, sentiment, team, reply, created_at FROM tickets WHERE id = ?",
            (ticket_id,),
        ).fetchone()
        if row is None:
            raise RuntimeError("Failed to retrieve inserted ticket record from SQLite.")
        return _row_to_ticket(row)


def get_tickets(
    category: str | None = None,
    priority: str | None = None,
    sentiment: str | None = None,
    team: str | None = None,
    search: str | None = None,
) -> list[TicketRecord]:
    query = (
        "SELECT id, ticket_text, category, priority, sentiment, team, reply, created_at "
        "FROM tickets WHERE 1=1"
    )
    params: list[str] = []

    if category and category != "All":
        query += " AND category = ?"
        params.append(category)
    if priority and priority != "All":
        query += " AND priority = ?"
        params.append(priority)
    if sentiment and sentiment != "All":
        query += " AND sentiment = ?"
        params.append(sentiment)
    if team and team != "All":
        query += " AND team = ?"
        params.append(team)
    if search and search.strip():
        query += " AND (ticket_text LIKE ? OR reply LIKE ?)"
        like_term = f"%{search.strip()}%"
        params.extend([like_term, like_term])

    query += " ORDER BY id DESC"

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        return [_row_to_ticket(row) for row in rows]


def get_analytics() -> dict:
    by_category = {item: 0 for item in ALL_CATEGORIES}
    by_priority = {item: 0 for item in ALL_PRIORITIES}
    by_sentiment = {item: 0 for item in ALL_SENTIMENTS}
    by_team = {item: 0 for item in ALL_TEAMS}

    with get_connection() as conn:
        total_row = conn.execute("SELECT COUNT(*) AS total FROM tickets").fetchone()
        total_tickets = int(total_row["total"]) if total_row else 0

        for row in conn.execute("SELECT category, COUNT(*) AS cnt FROM tickets GROUP BY category"):
            by_category[row["category"]] = int(row["cnt"])

        for row in conn.execute("SELECT priority, COUNT(*) AS cnt FROM tickets GROUP BY priority"):
            by_priority[row["priority"]] = int(row["cnt"])

        for row in conn.execute("SELECT sentiment, COUNT(*) AS cnt FROM tickets GROUP BY sentiment"):
            by_sentiment[row["sentiment"]] = int(row["cnt"])

        for row in conn.execute("SELECT team, COUNT(*) AS cnt FROM tickets GROUP BY team"):
            by_team[row["team"]] = int(row["cnt"])

    return {
        "total_tickets": total_tickets,
        "by_category": by_category,
        "by_priority": by_priority,
        "by_sentiment": by_sentiment,
        "by_team": by_team,
    }
