# Customer Support Ticket Triage System

An AI-powered Customer Support Ticket Triage System designed for fast food, e-commerce, and fintech support teams. Built with a React + Chart.js frontend and an independent Python FastAPI + Pydantic + SQLite (`sqlite3`) backend powered by the Google Gemini API.

---

## 1. Problem Statement

Support operations teams at fast food chains, e-commerce storefronts, and fintech platforms lose hours daily manually reading, categorizing, prioritizing, and routing incoming customer tickets. Slow triage delays urgent incident response and reduces customer satisfaction.

This system automates end-to-end ticket triage by classifying each ticket into a structured schema, assigning `P1–P4` urgency, detecting customer sentiment, routing to the appropriate specialist team, and drafting an empathetic first reply.

---

## 2. Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Chart.js (`chart.js`, `react-chartjs-2`), Lucide Icons
- **Backend:** Python 3.11+, FastAPI, Uvicorn, Pydantic v2
- **AI Engine:** Google Gemini API (`google-genai` Python SDK)
- **Database:** SQLite using Python's built-in `sqlite3` library (`backend/tickets.db`)

---

## 3. Features

- **Single Ticket Triage:** Paste a customer support ticket, classify it via Gemini AI, validate with Pydantic, store in SQLite, and copy the drafted first reply.
- **Bulk CSV Upload:** Drag-and-drop or browse `.csv` files with client-side validation, row counting, sample CSV export, and batch triage processing.
- **Load Sample Tickets:** Process 36 realistic pre-built tickets (double payments, failed payments, refund delays, missing deliveries, incorrect orders, login issues, account problems, technical errors, damaged products) through the live Gemini pipeline.
- **All Tickets Directory:** Search and filter persisted SQLite records by Category, Priority (`P1–P4`), Sentiment (`Positive`, `Neutral`, `Frustrated`), and Assigned Team, with one-click `Copy Reply`.
- **Live Chart.js Analytics:** Category volume Bar chart, Urgency/Priority Doughnut chart, Sentiment Doughnut chart, and Team routing Bar chart backed by real SQLite aggregation queries.
- **Model Accuracy Evaluation:** Measure real Category, Priority, Sentiment, and Team accuracy (`(Correct / Total) × 100`) against a 20-ticket manually labeled ground-truth dataset.
- **Strict JSON & Retry Handling:** Enforces raw JSON responses validated by Pydantic with up to 2 automatic retries on malformed output; invalid responses are never saved to SQLite.

---

## 4. Project Structure

```text
├── src/                        # React + TypeScript frontend source
│   ├── components/             # Dashboard, NewTicket, BulkUpload, AllTickets, Analytics, Evaluation
│   ├── data/                   # 36 sample tickets & 20-ticket labeled evaluation dataset
│   ├── services/api.ts         # HTTP REST client targeting http://localhost:8000
│   ├── types/ticket.ts         # TypeScript interfaces matching Pydantic schemas
│   └── utils/csv.ts            # CSV parser, validator, and sample CSV downloader
├── backend/                    # Independent Python FastAPI backend (runnable in VS Code)
│   ├── main.py                 # FastAPI app & REST endpoints + CORS
│   ├── schemas.py              # Pydantic validation models & literal enums
│   ├── database.py             # sqlite3 initialization, inserts, filters, and analytics
│   ├── ai_service.py           # Google Gemini classification prompt & 2-retry loop
│   ├── requirements.txt        # Python package dependencies
│   └── .env.example            # Backend environment template
├── index.html
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 5. Setup & Installation (VS Code)

### Prerequisites

- **Python 3.10+**
- **Node.js 18+** and `npm`
- **Google Gemini API Key** from Google AI Studio

### Step 1: Python Backend Setup

Open a terminal in VS Code and navigate to the `backend/` folder:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

Install dependencies:

```bash
pip install -r requirements.txt
```

### Step 2: Gemini API Configuration

Create `backend/.env` from `backend/.env.example`:

```bash
cp .env.example .env
```

Edit `backend/.env` and set your real API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
DATABASE_PATH=tickets.db
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173
```

### Step 3: SQLite Database Setup

No manual database installation is required. When FastAPI starts (`startup` event), `backend/database.py` automatically creates `backend/tickets.db` using Python's built-in `sqlite3` module with the `tickets` table:

- `id`, `ticket_text`, `category`, `priority`, `sentiment`, `team`, `reply`, `created_at`

Records persist across backend restarts.

### Step 4: Run the Python Backend

From `backend/` (with virtual environment active):

```bash
uvicorn main:app --reload --port 8000
```

Verify the API is running:
- Health check: `http://localhost:8000/api/health`
- Interactive Swagger docs: `http://localhost:8000/docs`

### Step 5: Frontend Setup & Running

Open a **second terminal** in VS Code at the project root:

```bash
npm install
npm run dev
```

The React frontend launches at `http://localhost:3000` and connects to `http://localhost:8000` by default (configurable via `VITE_API_BASE_URL` in `.env`).

---

## 6. REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend, SQLite, and Gemini API key status |
| `POST` | `/api/triage` | Classify one ticket via Gemini, validate with Pydantic, save to SQLite |
| `POST` | `/api/triage/bulk` | Classify a list of tickets in batch and save valid results to SQLite |
| `POST` | `/api/triage/csv` | Accept multipart `.csv` upload, parse, classify, and store |
| `GET` | `/api/tickets` | Query stored tickets with optional `category`, `priority`, `sentiment`, `team`, `search` |
| `GET` | `/api/analytics` | Return SQLite-aggregated counts by category, priority, sentiment, and team |
| `POST` | `/api/evaluate` | Run live Gemini predictions on a labeled dataset and return exact accuracy metrics |

---

## 7. Deployment Instructions

1. **Backend Deployment (Render / Railway / Fly.io / Cloud Run):**
   - Deploy the `backend/` directory with start command:
     ```bash
     uvicorn main:app --host 0.0.0.0 --port 8000
     ```
   - Set environment variables `GEMINI_API_KEY`, `GEMINI_MODEL`, and `ALLOWED_ORIGINS` (to your deployed frontend origin).
   - Mount a persistent volume for `tickets.db` so SQLite records survive container restarts.

2. **Frontend Deployment (Vercel / Netlify / Static Hosting):**
   - Set `VITE_API_BASE_URL` to your deployed FastAPI backend URL.
   - Build the static bundle:
     ```bash
     npm run build
     ```
   - Serve the generated `dist/` directory.
