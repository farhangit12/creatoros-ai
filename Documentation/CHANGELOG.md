# CHANGELOG

All notable changes to this project will be documented here.

---

# v0.4.0 (Backend slices) — 2026-12-13

## Added

- Shared action plumbing `lib/action.ts` (`ActionResult`, `ok`/`fail`, `currentUserId`)
- Backend vertical slices (no UI, tested on fakes — validation, ownership, deny-by-default):
  - `features/memory` — MemoryItem CRUD (no delete yet)
  - `features/content` — ContentItem (Content Planner): platform/status/schedule
  - `features/credits` — CreditUsage metering (getCreditUsage, recordUsage)
  - `features/scripts` — Script Studio, with cross-feature project-ownership check
  - `features/thumbnails` — Thumbnail Studio, same project-ownership check
  - `features/chat` — Conversation + Message storage, message ownership via conversation

## Changed

- `features/projects`: use shared `lib/action.ts`; export `userOwnsProject` for cross-feature checks

## Notes

- 62 tests pass; lint + build green. Still on fakes — live DB (Neon) and all keys deferred to the end
- No hard-delete paths yet (soft-delete policy + `deletedAt` is a later decision — Rule 0)
- AI generation and real billing (Polar) remain gated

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