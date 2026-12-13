# CHANGELOG

All notable changes to this project will be documented here.

---

# v0.6.0 (AI, agent, DSA & system-design layer) — 2026-12-13

## Added

- **DSA / system-design primitives** (`lib/ds`): LRU cache with TTL, token-bucket rate limiter,
  bounded min-heap top-k + cosine similarity, cursor-pagination helper, idempotency (`runOnce`)
- **AI core** (`lib/ai`): token estimate + sliding-window context + compaction (extractive summary),
  overlap chunker, `Embedder` interface + hashing-trick fake, versioned prompt registry
  (untrusted data in delimited blocks), guardrails (injection heuristics, PII/secret redaction,
  output sanitising), timeout + capped retry, per-user semantic cache
- **RAG + long-term memory** (`features/rag`): `DocumentChunk` store (userId-filtered, `Float[]`
  embeddings, brute-force cosine over a bounded set), ingest/search/list/delete actions,
  ingest rate limit; memory items are indexed on create/update and de-indexed on delete
- **Retrieval evals** (`features/rag/eval*.ts`): hit-rate@k + MRR on a labelled synthetic set;
  measured hit@3 = 0.91, MRR = 0.89 on the mock embedder, with regression floors in the test
- **Agent framework** (`lib/agent`, `features/agent`): allow-listed tools with Zod schemas, bounded
  plan→act→observe loop (step cap, per-call timeout, credit metering), human approval before any
  risky tool (atomic claim, replay-safe), persisted `AgentRun`/`AgentStep` trace with PII redaction,
  mock planner. Tools: `search_knowledge` (safe), `save_memory` (needs approval)
- Schema (additive): `DocumentChunk`, `AgentRun`, `AgentStep`, `AgentRunStatus`
- CSP + security-header module, Dependabot, CodeQL workflow

## Changed

- Chat `sendMessageAction`: per-user rate limit, optional idempotency key, injection-flagged input
  gets no private context/cache, system prompt from the registry, retrieved excerpts marked
  untrusted, token-budgeted history with compaction, retry+timeout, semantic cache, output sanitised
- Cursor pagination (`{ items, nextCursor }`, deterministic order ending in `id`) on conversations,
  messages, folders, files, notifications, images, videos, agent runs

## Notes / not done (gated or out of scope)

- 205 tests pass; lint, typecheck, build green — all on mocks, **no live DB or real model run**
- Embeddings are lexical (hashing trick): no synonym/semantic understanding until a real embedder;
  eval numbers describe the mock, not production quality
- Agent planner is rule-based mock; no real LLM, streaming responses, or multi-agent orchestration
- Rate limiter, semantic cache and idempotency are per-instance memory — move to Redis/DB before
  multi-instance deployment
- CSP still allows `'unsafe-inline'` scripts (nonce-based CSP needs dynamic rendering)
- Not built: seed data, cursor pagination on remaining lists, background jobs/queues, PII/GDPR
  export-delete, email, error tracking/metrics, live-DB integration tests, pgvector

---

# v0.5.0 (Full backend, mock providers) — 2026-12-13

## Added

- Shared action plumbing `lib/action.ts` (`ActionResult`, `ok`/`fail`, `currentUserId`)
- Schema (additive): `deletedAt` on user-content models; new models `Profile`, `Folder`, `File`,
  `ImageAsset`, `VideoAsset`, `Template`, `Workflow`, `WorkflowRun`, `AnalyticsRecord`,
  `Notification` + enums. **No migration created/applied yet** (needs a real Neon `DATABASE_URL`).
- Backend vertical slices under `features/` (no UI; validated with Zod, ownership enforced in the
  query, deny-by-default, tested on fakes): projects, memory, content, scripts, thumbnails, chat,
  credits, files (folders + file metadata), templates (own + public system reads), notifications,
  image, video, automation (workflows + pending runs), settings (profile), analytics (append-only
  metrics + bounded summary), dashboard (read-only counts + credit snapshot)
- Provider layer with fakes and a single swap point each: `lib/ai` (text/image/video),
  `lib/storage`, `lib/payments` (idempotent checkout)
- Chat `sendMessageAction`, `createImageAction`, `createVideoAction` generate through the **MOCK**
  AI provider with server-side credit metering (spend first, refund on failure, https-only provider
  URLs, per-call output cap)
- `/api/health` liveness endpoint (public, no DB)

## Changed

- Soft delete (`deletedAt`) on all user content; every query filters `deletedAt: null`
- Credits: removed the client-callable `recordUsageAction` (a user could set their own usage).
  Spending is now server-only `consumeCredits` (optimistic lock on `used`) / `refundCredits`

## Notes / not done (gated)

- 131 tests pass; lint, typecheck, build green — all against mocks, **no live DB run**
- All AI output is placeholder (`[MOCK AI REPLY]`, placehold.co image); no real model, no RAG,
  no embeddings/retrieval, no memory-into-prompt logic
- No real file upload/storage, workflow executor, platform analytics sync, or billing (no Polar
  integration exists in the repo despite earlier mention)
- Template system seeds, rate limiting, and background jobs not built
- Credit check is optimistic-lock, not a DB transaction; revisit with billing

---

# v0.3.0 (Rules & Phase-1 start) — 2026-12-13

## Added

- Engineering & Security Rules in `CLAUDE.md` (Rule 0 data-safety, vertical slices,
  security/performance/quality/AI-phase rules; target OWASP ASVS L2 + OWASP LLM Top 10)
- `features/README.md` documenting the vertical-slice convention for the 16 modules
- `/api/health` liveness endpoint (public, no DB) + test
- **Projects** module (first vertical slice, backend only — no UI): `features/projects/`
  with Zod-validated inputs, ownership enforced in every query, archive-as-soft-delete,
  and tests on fakes (validation, ownership, deny-by-default, not-found) — 13 tests

## Changed

- `proxy.ts`: `/api/health` added to public paths

## Notes

- Still deferred/gated: authenticated UI design, live DB + migrations, deployment, AI, billing
- Phase-1 continues one slice at a time, verified before the next

---

# v0.2.0 (Foundation) — 2026-12-13

## Added

- Prisma domain model for V1: Project, MemoryItem, Conversation/Message, Script,
  Thumbnail, ContentItem, CreditUsage — each owned by `userId` (row-level ownership)
- Baseline security headers (HSTS, X-Content-Type-Options, X-Frame-Options,
  Referrer-Policy, Permissions-Policy) in `next.config.ts`
- CI workflow (`.github/workflows/ci.yml`): install → prisma generate → lint → test → build

## Changed

- Replaced default `create-next-app` metadata with CreatorOS AI title/description
- CLAUDE.md: corrected stale testing/commands notes; documented current state

## Notes

- Deferred to the UI phase: Content-Security-Policy (must match real asset sources),
  error boundaries / not-found pages, rate-limit storage wiring for serverless.

---

# v0.1.0 (Sprint 1)

## Added

- Initialized Next.js project
- Configured TypeScript
- Configured Tailwind CSS
- Configured Git
- Connected GitHub via SSH
- Created project architecture
- Added Navbar component
- Added Hero section
- Added Features section
- Added Pricing section
- Added CTA section
- Added Footer section
- Created documentation

---

## Status

✅ Sprint 1 Completed

---

# Phase 1B (Database + Authentication Foundation)

## Added

- Prisma schema: `User`, `Session`, `Account`, `Verification` (Better-Auth core tables), `AuditLog`
  (minimal, auth-events only)
- Prisma client configured with `@prisma/adapter-neon` (Prisma 7 requires a driver adapter)
- Better-Auth server instance (`lib/auth/auth.ts`) — email/password signup/login/logout, 7-day
  sessions, secure cookies in production, audit-log hooks
- Better-Auth React client (`lib/auth/client.ts`)
- `app/api/auth/[...all]/route.ts` — Better-Auth route handler
- `lib/auth/session.ts` — `requireSession()` protected-route authorization boundary
- `proxy.ts` — optimistic cookie-based route protection (Next.js 16 Proxy convention)
- `lib/audit/log.ts` — AuditLog write helper
- `lib/env.ts` — Zod-validated required environment configuration
- `.env.example` — documents `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (names only)
- Vitest + React Testing Library configured (`vitest.config.ts`, `vitest.setup.ts`)
- Playwright configured (`playwright.config.ts`), no specs yet
- Tests: env validation, audit log helper, session helper, protected-route (proxy) boundary — all
  passing against mocks, no live database required
- Auth integration test suite (signup/login/logout against real Postgres) — written, unverified,
  auto-skips without a real `DATABASE_URL`

## Fixed

- `.gitignore`'s `.env*` pattern was also hiding `.env.example` from git; added `!.env.example`
  exception so the example file can actually be committed

## Known gaps / not yet done

- No real Neon `DATABASE_URL` configured in this environment — initial migration not created or
  applied; auth integration tests unverified pending this
- No Dashboard or other product-module UI (out of scope for this phase)
- `npm audit`'s 3 pre-existing high-severity findings (in `next`'s bundled/optional deps, unrelated
  to this phase's work) remain unresolved, tracked separately

## Status

🚧 Phase 1B: database schema, Better-Auth wiring, route protection, and tests complete and verified
(lint/typecheck/build/unit tests all pass); migration + DB-backed integration verification pending a
real Neon connection string.