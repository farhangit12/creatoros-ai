# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CreatorOS AI is being built from scratch at the product and application-architecture level, per the
CreatorOS AI Technical Blueprint (`Documentation/TECHNICAL_BLUEPRINT.md`). The repo currently contains
a Sprint 1 static marketing landing page (see "Landing Page (Preserved Marketing Surface)" below) that
predates this rebuild. It is preserved as working functionality and may be refined or reused where
appropriate, but it must not dictate the architecture, module boundaries, data model, backend,
authentication, or infrastructure of the authenticated SaaS application.

**Current state** (what exists today, beyond the landing page): a backend foundation —
Better-Auth email/password (`lib/auth/`), Prisma + Neon (`lib/db/`), env validation (`lib/env.ts`),
audit logging (`lib/audit/`), route-protection middleware (`proxy.ts`) — plus the full V1 Prisma
domain model (`prisma/schema.prisma`: Project, MemoryItem, Conversation/Message, Script, Thumbnail,
ContentItem, CreditUsage, each owned by a `userId`), baseline security headers (`next.config.ts`),
and CI (`.github/workflows/ci.yml`). The authenticated UI (design system, app shell, module screens)
is not yet built — that is the next phase.

## Product Scope (Authoritative)

The authenticated CreatorOS AI application consists of 16 core modules:

1. Dashboard
2. AI Chat
3. Projects
4. Script Studio
5. Thumbnail Studio
6. Video Studio
7. Image Studio
8. Content Planner
9. Automation
10. Analytics
11. Files
12. Templates
13. Notifications
14. Billing
15. Settings
16. Help Center

Full feature requirements for each module, the global application shell, authentication, database
entities, security, API/AI architecture, background jobs, observability, and deployment stack are
defined in `Documentation/TECHNICAL_BLUEPRINT.md` — the authoritative source for all of this.
`Documentation/TODO.md` reflects only the old Sprint 1 landing-page plan and is **not** a source of
module scope.

## Development Rules

**Scratch build vs. preserve-and-evolve**:

> The CreatorOS AI SaaS application is being built from scratch at the product and
> application-architecture level. The existing landing page must be preserved as working
> functionality and may be refined or reused where appropriate. However, the existing landing-page
> implementation must not dictate the architecture, module boundaries, data model, backend,
> authentication, or infrastructure of the authenticated SaaS application.
>
> Do not delete or unnecessarily rewrite the existing landing page. Treat it as the public marketing
> surface and visual reference while building the authenticated product architecture cleanly.

See "Landing Page (Preserved Marketing Surface)" below for what currently exists (commit `fa9a914`).

**Priority order when tradeoffs conflict**: Security > Correctness > Maintainability > Performance >
Aesthetics. Do not sacrifice a higher item for a lower one without flagging it explicitly.

**Workflow — every unit of work**: Inspect → Plan → Implement → Test → Verify → Document → Commit.
No step is skipped; do not commit code that hasn't been tested and verified.

**Phase-by-phase, module-by-module.** Implement one module (from the 16 above) at a time, in phases,
rather than attempting the entire product at once. Do not start the next module/phase until the
current one is implemented, tested, verified, and documented.

**Git/branching**:
- `main` = release/production. No direct development commits to `main`.
- `develop` = integration/development branch.
- `feature/<name>` = feature branches, created from `develop`.
- Feature branches merge into `develop` via PR. `main` is updated only from `develop` for releases.

**Secrets/environment**: Never commit secrets or API keys. All secrets go through environment
variables; `.env*` is already gitignored — keep it that way and maintain an `.env.example` with
placeholder values as env vars are introduced.

**Testing**: Vitest + React Testing Library for unit/component tests. Playwright for E2E tests. Per
`Documentation/TECHNICAL_BLUEPRINT.md`, the testing strategy also covers integration, API,
authentication, and authorization tests, and critical flows (sign up, login, logout, create project,
send AI message, upload file, generate content, save content, billing) must have E2E coverage. Vitest
and Playwright are installed and configured (see Commands below). New functionality must ship with
tests before being marked complete.

**Documentation**: Update `Documentation/ARCHITECTURE.md` and `Documentation/CHANGELOG.md` as part of
completing each phase/module, not after the fact. `Documentation/TECHNICAL_BLUEPRINT.md` is the
source of truth for scope, architecture, and requirements — `Documentation/TODO.md` is legacy
(Sprint 1 only) and should be updated or replaced to reflect the rebuild plan rather than relied on.

**Free-tier-first**: Default to free-tier services/tools (hosting, DB, auth, AI APIs) during
development. Introducing a paid dependency requires explicit justification.

**No fake completion**: Do not mark a module or feature done, or present mocked/stubbed behavior as
working, in code, commit messages, or `Documentation/`. Placeholder UI must be visibly marked
incomplete.

**Dependency/MCP discipline**: Only add a package or MCP server for a concrete, immediate need in
the current module/phase — no speculative additions.

## Engineering & Security Rules

These extend the Development Rules above. Target bar: **OWASP ASVS L2** for app code and the
**OWASP Top 10 for LLM Applications** once the AI phase begins. (Adapted for this stack from the
Disha Advisory AI repo's rule set; Disha-specific items — Oracle, Clerk, Groq, DPDP, Python
toolchain — were intentionally not carried over.)

### RULE 0 — Never delete or damage data without explicit confirmation
Overrides every other instruction, including a direct request, in **every** environment (dev/test
included). Destructive = `DROP`/`TRUNCATE`/`DELETE`/`UPDATE` without a narrow `WHERE`, Prisma
migrations that drop/rename, `prisma migrate reset`, deleting storage/uploads, `rm -rf`,
`git reset --hard`, `git clean`, `git push --force`, deleting branches, or any code path that does
these. Before acting: **stop and re-confirm** (even if asked), state exactly what is lost (table/env
+ row count from a read-only count first), show backup status, and wait for a clear yes **to that
specific action**. Never chain a destructive step into a larger command. In app code: prefer **soft
delete** (`deletedAt`); every `delete`/`update` filters by `userId` (or narrower); migrations are
**additive by default** — a destructive one needs its own commit + explicit approval. Tests never
run against real data.

### Architecture — vertical slices
1. Organize the authenticated app **by feature, not by layer**: `features/<module>/` owns its
   components, server actions / route handlers, data access, types, and tests in one folder. The
   preserved landing page (`sections/`, `components/`) and shared plumbing (`lib/`) stay as they are.
2. A feature calls another feature only through its **public entry** (`index.ts` / a service), never
   by reaching into its internals.
3. Abstract only what will actually swap — **AI provider, file storage, payments** — behind a small
   interface with a **fake** for tests. No heavy DI container.
4. Code moves to `shared/` / `lib/` only when **2+ features** need it. No speculative shared code.
5. Removing a feature = deleting its folder + one mount line.

### Security
6. **Row-level ownership, enforced in the query** — every read/write on user data filters by
   `userId`; checked in code + query, never in a prompt. Return **404, not 403** for another user's
   object.
7. **Validate every input at the boundary** with Zod — reject unknown fields, limits on every field;
   bad input → 400, never silently fixed.
8. **Deny by default** — every route/action requires a signed-in user unless explicitly public.
9. **Responses leak nothing** — no stack traces, SQL, paths, or submitted values; errors carry a
   message + request id only.
10. **No raw SQL string-building** — use Prisma's query builder; `$queryRaw` only with parameters.
11. **Money is Decimal, never float** — amounts come from server records, never browser totals;
    payment actions need an **idempotency key + audit record**.
12. **Secrets** only from env → validated settings (`lib/env.ts`); never in code, logs, or URLs.
    Random IDs/tokens via Node `crypto`, never `Math.random`; compare tokens timing-safe.
13. **Outbound calls** HTTPS only, with a **timeout + capped retries**; treat every response as
    untrusted; no fetching user/model-supplied URLs without an allow-list (SSRF).
14. **Model output is untrusted** (AI phase) — never becomes SQL/shell/path/URL/HTML without
    validation; tool calls checked against an allow-list; user/document text can't override system
    rules (prompt injection).
15. **Logs hold no PII** — log security events with a request id; structured; never bodies, tokens,
    or personal data.

### Performance
16. **Pick the structure for how it's read** — key lookups via `Map`/`Set`/object, not list scans;
    build lookup tables once at module load, not per request.
17. **Do work once** — no repeated queries/calcs per request; cache pure results, shared data with a
    TTL (cache key includes `userId` for per-user data).
18. **Database** — one round trip where possible; **no N+1** (Prisma `include`/`select`); select only
    needed columns; index every `WHERE`/`JOIN` column; a **row limit on every list query**.
19. **Small payloads** — return only needed fields, paginate lists, **stream** long responses, never
    log large objects.
20. **Measure before optimizing** — don't trade readability for speed without a measurement.

### Quality
21. **Simplest code that works** — plain functions, clear names, explicit types; no clever one-liners
    or premature abstraction.
22. **"Done" means** lint + tests pass **and** the report lists: inputs & limits, who may call it,
    what it logs, and a test for each security check (esp. ownership).
23. **Never invent content/numbers/outcomes** — mock data is clearly marked mock.

### AI phase (gated — not until unlocked)
24. **Provider behind an interface + a fake** so tests need no keys/network.
25. **Evals from day one** — a retrieval/answer test set (hit-rate@k, MRR for RAG) before shipping.
26. **Token budget per call** + usage metering recorded per request; never add model calls casually.
27. **Retrieval is access-filtered** — private/user content filtered by `userId` in the store query.

## Commands

```bash
npm run dev        # start dev server (localhost:3000)
npm run build      # production build
npm start          # run production build
npm run lint       # eslint (flat config, eslint-config-next core-web-vitals + typescript)
npm test           # vitest run (unit / component / integration)
npm run test:watch # vitest watch mode
npm run test:e2e   # playwright e2e
npx prisma generate  # emit the Prisma client to app/generated/prisma (after schema changes)
```

Vitest + React Testing Library (unit/component/integration) and Playwright (E2E) are installed and
configured. Commands that load `lib/env.ts` (build, prisma, server) require `.env.local` — copy
`.env.example` and fill in placeholders for local work.

## Landing Page (Preserved Marketing Surface)

The following describes the current Sprint 1 landing page implementation, preserved as of commit
`fa9a914`. Per the Development Rules above, it is kept as working functionality — the public
marketing surface — and may be refined or reused, but it does not dictate the architecture, module
boundaries, data model, backend, authentication, or infrastructure of the authenticated SaaS
application defined in `Documentation/TECHNICAL_BLUEPRINT.md`.

- **App Router, single page**: `app/page.tsx` composes the whole page by stacking section components:
  `Navbar` → `Hero` → `Features` → `Pricing` → `CTA` → `Footer`. There is only one route.
- **`sections/` vs `components/`**: `sections/` holds large, page-specific composition blocks
  (`Hero.tsx`, `Features.tsx`, `Pricing.tsx`, `CTA.tsx`, `Footer.tsx`) each owning its own copy
  inline. `components/` holds small reusable UI (`Button.tsx` with `primary`/`secondary` variants,
  `Navbar.tsx`).
- **Path alias**: `@/*` maps to the project root (see `tsconfig.json`), e.g. `@/components/Navbar`.
- **Styling**: Tailwind CSS v4 via `@tailwindcss/postcss` (no `tailwind.config` file — v4 is
  CSS-first, configured in `app/globals.css`). The UI is a hardcoded dark theme (`bg-black
  text-white` etc.) rather than driven by the light/dark CSS custom properties defined in
  `app/globals.css`, which are currently unused by the actual components.
- **Animation**: `framer-motion` is used directly in section components (e.g. `Features.tsx` uses
  `motion.div` with inline `initial`/`whileInView`/`transition` props). `library/animations.ts`
  exports shared `Variants` (`fadeUp`, `fadeIn`, `scaleIn`) but they aren't wired up anywhere.
- **Known stub files**: `components/Logo.tsx` and `constants/navigation.ts` exist but are empty.
- **`app/layout.tsx`** still has the default `create-next-app` metadata (`title: "Create Next App"`).
- **`01-html-basics/`** at the repo root is an empty directory unrelated to the app (leftover
  learning scaffold).

## Project Docs

`Documentation/TECHNICAL_BLUEPRINT.md` is the authoritative CreatorOS AI Technical Blueprint / Master
Product Context — the source of truth for product scope, architecture, requirements, testing, and
development phases. Read it in full before making architectural decisions.

The rest of `Documentation/` contains historical Sprint 1 planning/status notes: `ARCHITECTURE.md`,
`TODO.md`, `CHANGELOG.md`, `README.md`, `Day_01.md`. These describe the legacy landing page only and
are not authoritative for the rebuilt product — `Documentation/TODO.md` in particular should not be
used as the scope or status source going forward.
