# DukaanSathi

AI-powered back-office MVP for India's small retail businesses.

## Structure

```text
frontend/        Next.js + TypeScript user interface
backend/         FastAPI service and API contracts
```

## Run locally

Frontend:

```powershell
cd frontend
npm run dev
```

Backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API health check is available at `http://localhost:8000/health`, and its interactive documentation is at `http://localhost:8000/docs`.

For the local seeded demo, sign in at `http://localhost:3000/login` with `owner@dukaansathi.in` and password `welcome123`. The backend uses SQLite by default; copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to use MySQL.

## API capabilities

- Product and customer creation/listing, with product update and delete
- Invoice creation with inventory validation and atomic stock reduction
- Dashboard summaries and AI-assistant business queries
- Downloadable PDF invoices
- JWT login endpoint
