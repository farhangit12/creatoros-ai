# features/ — vertical slices

The authenticated CreatorOS app is organized **by feature, not by layer** (CLAUDE.md →
Engineering & Security Rules → Architecture). Each of the 16 modules lives in its own folder that
owns everything it needs:

```
features/<module>/
  components/     React components for this module (client/server)
  actions.ts      server actions / mutations (validated, ownership-checked)
  data.ts         data access for this module (Prisma, or the mock provider until a DB is live)
  types.ts        types/schemas (Zod) for this module
  index.ts        the ONLY public entry other features may import
  <module>.test.ts
```

Rules that apply here:

1. A feature imports another feature **only through its `index.ts`** — never its internal files.
2. External services that will swap (AI provider, file storage, payments) are reached through a
   small interface with a **fake** for tests — not imported directly in feature code.
3. Shared code moves to `shared/` or `lib/` only when **2+ features** need it. No speculative
   shared code.
4. Removing a feature = deleting its folder + the one line that mounts its route/page.

Shared plumbing stays where it is: `lib/` (auth, db, env, audit), `app/` (thin routes that compose
features), and the preserved landing page (`sections/`, `components/`).

No module is built here yet — this folder documents the convention for the build phase.
