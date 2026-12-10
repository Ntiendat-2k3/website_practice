# CodeLab Classroom

CodeLab Classroom uses Next.js for the UI, Express for business APIs, Sequelize with PostgreSQL for persistence, and Supabase for authentication and storage. The repository keeps a reusable monorepo base alongside the classroom and problem-authoring modules.

## Requirements

- Node.js 24 LTS and npm 11
- Docker with Compose or an initialized local PostgreSQL data directory
- A Supabase project for real authentication and storage

## Local start

```sh
cp .env.example .env
npm ci
docker compose up -d postgres
npm run db:migrate
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if preferred. Change `LOCAL_DB_PASSWORD` and the matching local URLs in `.env` before starting PostgreSQL. If a local PostgreSQL data directory is already initialized, set `LOCAL_POSTGRES_DIR` in `.env` to its path; `npm run dev` starts that database when needed. Web: `http://localhost:3000`; API: `http://localhost:4000/api/v1/health`; OpenAPI UI: `http://localhost:4000/api/v1/docs`.

With no Supabase credentials, the design system, login form, liveness, and OpenAPI render. Authentication and CRUD require a configured Supabase project. Configure `.env` from the project dashboard; never commit it. Set the Supabase project's Site URL to `http://localhost:3000`. Accounts are provisioned by an administrator using [the provisioning command](docs/ACCOUNT_PROVISIONING.md); public sign-up must be disabled in Supabase Auth.

## Current CodeLab features

- Teachers can create classrooms, manage membership, and author Python problems with Markdown, sample/hidden tests, and versioned drafts.
- Students can browse published problems they are allowed to see and view sample tests without receiving hidden tests or reference code.
- The Markdown Studio supports `.md` import/export, source/preview/split views, and safe GFM rendering. Autosave starts after the first explicit save and detects version conflicts.
- The Python judge, submissions, exams, assignments, grading, and reports are not available yet. Code typed in the problem workspace is not saved or executed; the UI labels this state explicitly.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Build shared contracts, start configured local PostgreSQL if needed, then run web and API |
| `npm run build` | Build shared, API, and web |
| `npm run lint` | ESLint |
| `npm run typecheck` | Strict TypeScript checks |
| `npm run test` | Unit and API tests |
| `npm run test:integration` | PostgreSQL test integration |
| `npm run test:e2e` | Playwright login smoke test |
| `npm run db:migrate` | Apply reviewed migrations |
| `npm run db:seed` | Check DB connectivity; no fake data is inserted |

Run `docker compose --profile test up -d postgres-test` before local integration tests. `TEST_DATABASE_URL` in `.env` must point to a PostgreSQL database on `localhost` or `127.0.0.1`; the test suite refuses remote hosts.

## Architecture

- `apps/web`: App Router pages, Supabase cookie session, Ant Design dashboard and API client.
- `apps/api`: Express modular monolith. Domain/application stay independent of Express and Sequelize; adapters and routes live at the edges.
- `packages/shared`: Zod schemas, DTOs, API conventions.
- `packages/ui`: shared Ant Design theme and components with real reuse.
- `packages/config`: strict TypeScript base.

See [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [database](docs/DATABASE.md), [API](docs/API.md), [deployment](docs/DEPLOYMENT.md), and [adding a module](docs/ADDING_MODULE.md).

## Reuse

Copy this repository into a new Git repository, change package/product names and UI branding, create a new Supabase development project, then add modules following `docs/ADDING_MODULE.md`. Keep the shared contracts and backend ownership boundaries. Remove the demo items module after your first real feature replaces its example flow.
# website_practice
