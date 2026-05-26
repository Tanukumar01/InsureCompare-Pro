# AI-Powered Slip Checker

This repo now contains:

- A `Next.js` frontend at the project root
- A `Node.js + Express + TypeScript` backend in [`Backend`](./Backend)
- `Drizzle ORM + PostgreSQL` persistence for users, documents, comparison jobs, and per-document mismatch JSON
- `JWT` auth with a seeded test user
- Async comparison jobs with `Server-Sent Events` progress streaming

## Frontend

Environment:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
```

Run:

```bash
npm install
npm run dev:frontend
```

## Backend

Copy [`Backend/.env.example`](./Backend/.env.example) to `Backend/.env` and fill in:

- `DATABASE_URL`
- `JWT_SECRET`
- `GEMINI_API_KEY`

Run:

```bash
cd Backend
npm install
cmd /c npm run dev
```

Useful backend scripts:

```bash
cmd /c npm run build
cmd /c npm run db:generate
cmd /c npm run db:push
```

## Seeded Login

- Email: `admin@insureai.demo`
- Password: `demo-pass-2024!`

The backend reseeds this user on startup.

## Implemented Flow

1. Log in from `/`
2. Upload one reference document and one or more policy documents
3. Trigger an async comparison job
4. Watch live SSE progress in the dashboard
5. Review stored results per policy document, including failed items

## Verification

- Frontend lint: `npm run lint`
- Frontend production build: `npm run build`
- Backend TypeScript build: `cmd /c npm run build --prefix Backend`
