# ADR-0001: Phase 1 Architecture & Stack Selection

**Status**: Approved
**Date**: 2026-08-08
**Source**: Derived from `Documentation/TECHNICAL_BLUEPRINT.md`; proposed as the Phase 1 Architecture
Proposal and approved with one modification (hosting).

## Context

Phase 0 audit (repository inspection) confirmed the repo has only a Sprint 1 landing page — no
backend, database, auth, or AI integration exists yet. A concrete Phase 1 stack was proposed against
each area the blueprint requires (database, auth, application architecture, API layer, AI provider
abstraction, file storage, background jobs, validation, testing, security baseline, free-tier
posture) and approved, with one change to the hosting recommendation.

## Decision

| Category | Choice |
|---|---|
| Database | PostgreSQL, hosted on Neon (free tier) |
| ORM | Prisma |
| Authentication | Better-Auth, self-hosted against our own Postgres |
| Application architecture | Next.js App Router route groups (`(marketing)`, `(auth)`, `(app)`) + `lib/{db,services,ai,jobs,validation}` layering |
| API layer | Next.js Route Handlers as thin controllers → service layer → data-access layer |
| AI provider abstraction | Vercel AI SDK, wrapped in a custom internal provider-abstraction/credit-tracking layer |
| File / object storage | Cloudflare R2 (S3-compatible) |
| Background jobs | Inngest |
| Validation | Zod |
| Testing | Vitest + React Testing Library (unit/component) + Playwright (E2E) |
| Rate limiting | Upstash Redis |
| Deployment / hosting | **Not decided** — see below |

## Hosting Decision (Modification)

Vercel Hobby was proposed as the default production host but is **not** approved for that role: its
current terms restrict Hobby-tier usage to personal, non-commercial projects, and CreatorOS AI is a
commercial SaaS product.

The deployment/hosting layer is deliberately kept **provider-agnostic** for Phase 1:

- No hosting-provider-specific APIs or config should be hard-baked into application code during
  Phase 1 (e.g., avoid Vercel-only primitives where a portable alternative exists).
- The production hosting provider (Vercel Pro/Team, or an equivalent) will be chosen explicitly
  during the Deployment phase, as its own decision with its own cost/tradeoff review.
- Neon, Cloudflare R2, Upstash, and Inngest were all chosen partly because they are not tied to any
  one hosting provider, so this decision doesn't block or get blocked by the others.

## Consequences

- Every approved component has a genuine $0-fixed-cost free tier except AI provider inference calls
  (OpenAI/Anthropic/Gemini), which are pay-per-use with only trial credits available — already flagged
  as the one exception to free-tier-first.
- Leaving hosting open means Phase 1 implementation must avoid host-specific lock-in where a portable
  choice is equally simple; this will be sanity-checked again at the Deployment phase.
- This ADR reflects an approved decision, not yet an implemented one — no packages installed, no
  database created, no branch created, nothing committed.

## Status of Implementation

Not started. Waiting for explicit approval before any installation, database creation, branching, or
commits proceed.
