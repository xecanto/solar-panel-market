# Solar Panel Marketplace

Repo structure:
- `frontend/` Next.js (App Router) + Tailwind
- `backend/` Flask REST API
- `.env` (root) is the single source of truth for all environment variables

## Prereqs
- Node.js + npm
- Python 3.11+ recommended
- Postgres (recommended) or update `DATABASE_URL` accordingly

## 1) Configure env
- Copy `.env.example` → `.env` and edit values.

## 2) Run backend
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

cd backend

# Run the API on :5000
flask --app app run --port 5000
```

Health check:
- `GET http://localhost:5000/health`

Auth smoke test:
- `POST http://localhost:5000/auth/login` with JSON `{ "email": "you@example.com", "password": "anything" }`

## 3) Run frontend
```bash
cd frontend
npm install
npm run dev
```

- Frontend runs on `http://localhost:3000`
