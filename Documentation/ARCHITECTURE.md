# ARCHITECTURE

## Folder Structure

```text
creatoros/
│
├── app/
├── components/
├── sections/
├── assets/
├── constants/
├── hooks/
├── lib/
├── public/
├── types/
├── docs/
```

---

## Architecture Style

Component-Based Architecture

---

## Components

- Navbar
- Hero
- Features
- Pricing
- CTA
- Footer

---

## Workflow

Idea
↓
Planning
↓
Documentation
↓
Development
↓
Testing
↓
Git Commit
↓
Deployment

---

## Phase 1B — Database & Authentication Foundation

Per `Documentation/TECHNICAL_BLUEPRINT.md` and `Documentation/ADR-0001-phase1-architecture.md`.
No product module UI (Dashboard, etc.) yet — this phase is database + auth plumbing only.

### Database (Prisma + Neon Postgres)

- `prisma/schema.prisma` — `User`, `Session`, `Account`, `Verification` (Better-Auth's required
  core tables, fields sourced directly from the installed `better-auth` package, not invented) plus
  `AuditLog` (justified by the blueprint's explicit "Audit logs" security requirement, scoped to
  auth events only). Workspace/Membership deliberately deferred — not required by pure
  authentication, would pull in Better-Auth's organization plugin (Team/Invitation/Role tables not
  named in the blueprint) if enabled prematurely.
- `prisma.config.ts` — Prisma 7's config-driven datasource (`DATABASE_URL` from env, not embedded
  in `schema.prisma`).
- `lib/db/client.ts` — Prisma singleton. Prisma 7 requires a driver adapter (no more bare
  connection-string construction); uses `@prisma/adapter-neon` (Neon's own adapter, WebSocket-based,
  matches the serverless rationale for choosing Neon in ADR-0001).
- Migration not yet created/applied — requires a real Neon `DATABASE_URL`, not yet available in this
  environment.

### Auth (Better-Auth)

- `lib/auth/auth.ts` — server instance: Prisma adapter, email/password provider, 7-day sessions,
  secure cookies in production, `databaseHooks` writing `AuditLog` rows on signup/login/logout.
- `lib/auth/client.ts` — React client (`better-auth/react`).
- `lib/auth/session.ts` — `requireSession()` server-side authorization boundary (redirects to
  `/login` when no valid session), for use by future protected pages/layouts.
- `app/api/auth/[...all]/route.ts` — mounts Better-Auth's handler.
- `lib/audit/log.ts` — `AuditLog` write helper, used by the auth hooks.
- `lib/env.ts` — Zod-validated required environment configuration (`DATABASE_URL`,
  `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`); throws immediately on misconfiguration.

### Route protection

- `proxy.ts` (root) — Next.js 16's Proxy convention (renamed from Middleware). Edge/optimistic
  cookie-presence check only, default-protect/explicit-allow (`/`, `/login`, `/signup`,
  `/api/auth/*` are public); real enforcement is `requireSession()` at the page/layout level.

### Testing

- `vitest.config.ts` / `vitest.setup.ts` — jsdom environment, React plugin, `@testing-library/jest-dom`.
- `playwright.config.ts` — E2E skeleton, no specs yet (no UI to test against).
- Unit tests (mocked, no live DB): `lib/env.test.ts`, `lib/audit/log.test.ts`,
  `lib/auth/session.test.ts`, `proxy.test.ts` (protected-route boundary).
- `lib/auth/auth.integration.test.ts` — real signup/login/logout flow against Prisma + Postgres.
  Written against Better-Auth's documented server API, but **unverified** — auto-skips until
  `DATABASE_URL` points at a real, migrated database.


---

## Phase 2 — Backend vertical slices (no UI)

- **Layout:** `features/<module>/{types,data,actions,index}.ts + test`. `index.ts` is the only
  import surface between features (e.g. image/video/scripts/thumbnails call
  `userOwnsProject` from `@/features/projects`; chat/image/video call
  `consumeCredits`/`refundCredits` from `@/features/credits`).
  Documented exception: `features/dashboard/data.ts` reads other tables directly (counts only).
- **Server actions** return `ActionResult<T>` (`lib/action.ts`); errors are a short message only.
  Unknown/other-user objects return "Not found" (never a 403).
- **Ownership:** every query filters `userId` (+ `deletedAt: null`); child rows without a `userId`
  (messages, workflow runs) are checked through their parent. Templates are the one public-read
  exception (system rows); mutations stay own-only.
- **Deletes:** soft delete everywhere except `Notification` (narrow `id + userId` hard delete).
- **Providers** (`lib/ai`, `lib/storage`, `lib/payments`): interface + fake + one swap function.
  Fakes are flagged `isMock`. Provider output is untrusted (https-URL check, length cap).
- **Metering:** credit costs are server constants (`CREDIT_COST`); clients can read usage but never
  write it.
- **Not yet built:** UI, migrations/live DB, real providers, RAG/memory retrieval, background jobs,
  rate limiting.


---

## Phase 3 — AI, agents & system-design layer

- **Shared building blocks** (used by 2+ features): `lib/ds` (LRU/TTL, token bucket, top-k heap,
  cursor pagination, idempotency), `lib/ai` (provider, embedder, tokens, chunker, prompts,
  guardrails, resilience, semantic cache), `lib/agent` (loop + approval; pure, store injected).
- **Chat request path:** rate limit → ownership check → injection check → (cache) → credit charge →
  system prompt + retrieved excerpts (`<untrusted>`) + compacted history → provider with
  timeout/retry → sanitise → store → cache. Failure refunds credits.
- **Retrieval:** `features/rag` owns `DocumentChunk`. Every query filters `userId` in the store
  query (Rule 27); ranking is a pure function shared with the eval harness. Scale limit: bounded
  to the newest 2000 chunks per user; upgrade to pgvector + ANN when a real DB/embedder exist.
- **Agents:** the planner is untrusted. Its output is schema-checked, tools come from an allow-list
  (`features/agent/tools.ts`), tool input is re-validated, and side-effecting tools pause for human
  approval. Approval is an atomic status transition so a replay cannot run the tool twice. Every
  step is persisted (redacted) for tracing. Tools reach other features only via their public entry.
- **Pagination:** cursor-based, `limit+1` fetch, order must end in `id`. Applied to the
  high-volume lists; small bounded lists keep a plain `limit`.
- **Known scale limits:** in-memory limiter/cache/idempotency are per instance (documented
  `shortcut:` comments in code).
