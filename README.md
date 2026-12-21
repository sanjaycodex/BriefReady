# BriefReady

**BriefReady finds gaps in client requests. It does not guess.**

Freelancers paste an informal client request and receive an evidence-backed breakdown:
- Original text with click-to-highlight spans linked to exact character offsets.
- Findings grouped as **Confirmed**, **Unclear**, or **Missing**.
- An editable **Brief**, **Checklist**, and prioritised **Questions** list (generated strictly from Confirmed findings; unresolved fields read `"To be confirmed"`).
- Optional **Save** to get a private share link (`/brief/[token]`) with **no sign-in required**, **Markdown export** (`Copy Markdown` / `Download .md`), and one-click **Delete**.

See [docs/FEATURES.md](docs/FEATURES.md) for the complete factual feature list.

## Architecture

```
Browser
  -> Next.js Frontend (Vercel, frontend/)
       -> Express API + Zod Validation (Render, backend/)
            -> Pure Rule-Based Analysis Engine (backend/src/engine/)
                 -> Supabase PostgreSQL (RLS enabled, service role key only)
```

## Monorepo Structure

- `frontend/` — Next.js App Router UI, API client with cold-start retry handling, Markdown exporter, Playwright E2E spec.
- `backend/` — Express + TypeScript API, unchanged Phase 1 analysis engine, Supabase repository, SQL migration, Supertest tests.
- `render.yaml` — Render Blueprint for deploying `briefready-api`.
- `docs/FEATURES.md` — Factual list of completed features.

## Environment Variables

### Backend (`backend/.env`)
| Variable | Purpose |
| --- | --- |
| `PORT` | Port to bind (default `4000`) |
| `NODE_ENV` | `development` or `production` |
| `FRONTEND_ORIGIN` | Exact allowed frontend origin (e.g. `https://your-app.vercel.app`, no trailing slash) |
| `SUPABASE_URL` | Supabase project URL (optional for local dev; if omitted, `/briefs` returns `503`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (keep secret, backend only) |

### Frontend (`frontend/.env.local`)
| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Render backend base URL with no trailing slash (e.g. `http://localhost:4000`) |

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:4000`. Health check: `GET http://localhost:4000/health`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Runs at `http://localhost:3000`.

## Running Tests

### Backend (Vitest + Supertest)
```bash
cd backend
npm test
npm run build
```

### Frontend (Vitest + Build)
```bash
cd frontend
npm test
npm run build
```

### Playwright E2E
With both backend (`localhost:4000`) and frontend (`localhost:3000`) running:
```bash
cd frontend
npx playwright install chromium
npm run test:e2e
```
*(The save/reload/delete assertions automatically skip if Supabase is not configured on the local backend.)*

## Supabase Setup
1. Create a Supabase project.
2. Open **SQL Editor** and run `backend/supabase/001_init.sql`.
3. Copy the Project URL and **service_role** key into `backend/.env` (locally) and Render environment variables (production).
4. RLS is enabled on all tables with zero policies, so the anon key cannot read or write any data.

## Deployment

### Backend on Render
1. Push this repo to GitHub.
2. Create a new **Blueprint** on Render pointing to `render.yaml` (or manually create a Web Service with Root Directory `backend`, Build Command `npm ci && npm run build`, Start Command `npm start`, Health Check Path `/health`).
3. Set `FRONTEND_ORIGIN`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Render environment settings.

### Frontend on Vercel
1. Import the repo in Vercel and set **Root Directory** to `frontend`.
2. Set `NEXT_PUBLIC_API_URL` to your deployed Render URL (no trailing slash).
3. Deploy, then copy the final Vercel URL back into Render's `FRONTEND_ORIGIN` and redeploy the backend if needed.

## Known Limitations
- **Render free-tier cold starts**: Inactive backend instances sleep and may take up to ~60 seconds on the first request. The frontend warms up `/health` silently on load, retries up to 3 times with backoff, and displays a wake-up notice after 3 seconds.
- **Single saved version in Phase 2**: Edits made on `/brief/[token]` are not persisted automatically (only apply to Copy/Export). The database schema already supports future versions.
- **Rule-based engine**: Phrasing outside `backend/src/engine/lexicons.ts` falls back to `Missing` or `Unclear` rather than guessing.
- **No accounts/auth**: Anyone with a saved brief's random share token can view or delete that brief.
