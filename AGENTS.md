# Enterprise Monorepo Starter instructions

## Architecture and stack

Maintain npm Workspaces, Node 24, strict TypeScript, Next.js App Router + Ant Design + Be Vietnam Pro, Express 5, Sequelize 6, PostgreSQL, Supabase Auth/Storage, and Zod. The API is a modular monolith with domain → application → infrastructure/presentation dependencies. Keep `apps/web`, `apps/api`, `packages/shared`, `packages/ui`, and `packages/config` separate.

## Coding rules

- Follow `docs/ADDING_MODULE.md` for a new module and `docs/CONVENTIONS.md` for naming.
- Put cross-app DTO/Zod schemas in `packages/shared`; never import API internals into web.
- Validate API input with Zod, return standard success/error envelopes, and use correct HTTP status.
- Keep controllers free of business logic and map Sequelize instances to DTOs.
- Write new code comments and documentation comments in Vietnamese.
- Add migrations for schema changes; include UUIDs, constraints, indexes, and timestamps as appropriate. Review target `DATABASE_URL` before `npm run db:migrate`.
- Use Supabase Auth for passwords/session and API JWT verification for protected routes. Roles are stored in `profiles`. Backend Sequelize queries must enforce ownership because RLS does not protect privileged backend access.
- Use Ant Design components directly. Shared UI wrappers need a real shared behavior or convention. Theme tokens belong in `packages/ui`; do not scatter CSS color overrides.
- Never commit `.env`, secrets, production fixtures, or user credentials. Never run tests against production or auto-run destructive migrations.

## Validation

Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:integration` with local `TEST_DATABASE_URL`, and `npm run build` for relevant changes. `npm run test:e2e` covers the login page. CI repeats lint, typecheck, tests, builds, and Docker builds.

## Guardrails

Do not replace npm, Sequelize, Ant Design, or Supabase with another stack. Do not add microservices, Redis, Kafka, Kubernetes, generic repositories, or a DI container without a demonstrated requirement. Do not put product-specific business rules into the base.
