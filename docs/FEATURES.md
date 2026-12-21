# BriefReady — Completed Features (Phase 1 & Phase 2)

## Analysis Engine (`backend/src/engine/`)
- Pure TypeScript rule-based engine with no React or I/O dependencies.
- Evaluates 11 checklist topics: deliverable, main features, pages/screens, platform, design style, content owner, deadline, budget, definition of done, number of revisions, and technical constraints.
- Strict three-step labelling rule: Missing if unmentioned, Unclear if vague or relative, Confirmed only for concrete values.
- Date extraction powered by `chrono-node`, restricted so relative phrases stay Unclear and only explicit calendar dates become Confirmed.
- Mandatory quote verifier (`verifyFindings`) checking `originalText.slice(start, end) === quote`; invalid findings are removed instead of corrected.
- Generates prioritised clarification questions with display-only suggested options (never inserted into the brief).
- Generates a plain-text draft brief and checkbox deliverables checklist from Confirmed findings only; unresolved items read `"To be confirmed"`.

## Backend API (`backend/`)
- Express + TypeScript service compiled to `dist/` and bound to `0.0.0.0:${PORT}` (default `4000`).
- Security middleware: `helmet`, bounded `express.json({ limit: "100kb" })`, strict CORS allowing only `FRONTEND_ORIGIN` (plus `http://localhost:3000` in non-production), global rate limit (`60/min`), tighter save rate limit (`15/min`), and generic error handler.
- `GET /health` returns `{ status: "ok" }` without touching the database.
- `POST /analyze` validates `{ text }` (15–5000 chars) with Zod and returns validated `AnalysisResult`.
- `POST /briefs` re-runs `analyze()` and `verifyFindings()` server-side, generates a `crypto.randomBytes(24).toString("base64url")` share token, and saves brief + version 1 + findings + questions to Supabase.
- `GET /briefs/:token` fetches the saved brief and latest version and re-runs `verifyFindings()` before returning.
- `DELETE /briefs/:token` deletes the brief (cascading to versions, findings, and questions) and returns `204`.
- Graceful fallback when `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is missing (`/health` and `/analyze` keep working; `/briefs` returns `503 { error: "Saving is not configured" }`).

## Database (`backend/supabase/001_init.sql`)
- PostgreSQL schema for `briefs`, `brief_versions`, `findings`, and `questions` with UUID primary keys, foreign key cascades, and unique `(brief_id, version_no)`.
- Row Level Security enabled on all four tables with zero policies, preventing anon-key access.

## Frontend (`frontend/`)
- Next.js App Router UI with zero engine code, Supabase client, or secrets.
- Typed API layer (`src/lib/api.ts`) with Zod response validation, 15s request timeout, up to 3 automatic retries with backoff, wake-up notice after 3 seconds, and silent `GET /health` warm-up on page load.
- Interactive review workspace: click/Enter/Space on any Confirmed or Unclear finding to highlight its exact span (with underline/border styling and text labels).
- Editable Brief, Checklist, and Questions tabs with Copy / Copied feedback and `aria-live="polite"` announcements.
- Pure Markdown exporter (`src/lib/export/markdown.ts`) with `Copy Markdown` and `Download .md` (`briefready-brief.md`) on both home and saved pages.
- Private shareable route `/brief/[token]` with `robots: noindex, nofollow`, delete confirmation dialog, and `"Brief not found"` state.
- Security headers configured in `frontend/next.config.ts`.

## Testing
- Backend Vitest suite: 11 engine tests + 9 Supertest API tests (health, analyze validation, CORS, 503 unconfigured, mocked save/get/delete, Zod limits, token format).
- Frontend Vitest suite: Markdown export inline snapshot and retry helper unit tests.
- Playwright E2E spec in `frontend/e2e/briefready.spec.ts`.
