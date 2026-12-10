# API

Base URL: `/api/v1`. All responses except 204 have `success`. Errors include `code`, `message`, optional `details`, and `requestId`. The `x-request-id` response header supports tracing.

| Method | Path | Auth | Meaning |
| --- | --- | --- | --- |
| GET | `/health` | No | Process liveness |
| GET | `/ready` | No | PostgreSQL readiness |
| GET | `/openapi.json` | No | OpenAPI document |
| GET | `/docs` | No | Swagger UI |
| GET | `/auth/me` | Bearer | Current profile |
| GET | `/users` | Admin bearer | List up to 100 profiles |
| PUT | `/users/:id/teacher-role` | Admin bearer | Grant/revoke teacher role; body `{ "enabled": boolean }`, audit logged |
| GET/POST | `/classrooms` | Bearer / teacher | List owned or joined classes; create class and return a one-time join code |
| POST | `/classrooms/join` | Student bearer | Join with `{ "joinCode": string }`; returns active or pending status |
| GET/PATCH | `/classrooms/:id` | Member or owner / owner | Read class details; edit or archive class |
| POST | `/classrooms/:id/rotate-code` | Owner bearer | Invalidate prior code and return a new one-time code |
| GET | `/classrooms/:id/members` | Owner bearer | List class members |
| PATCH | `/classrooms/:id/members/:memberId` | Owner bearer | Approve, reject or remove member; removal requires reason |
| GET/POST | `/problems` | Bearer / teacher | List accessible problems; create a draft with Markdown and test configuration |
| GET/PUT | `/problems/:id` | Bearer / owner | Read an accessible published revision (ID or slug); save a new draft revision by UUID and `expectedVersion` |
| POST | `/problems/:id/publish` | Owner bearer | Publish the latest revision after required configuration checks |
| POST | `/problems/:id/archive` | Owner bearer | Archive without deleting revision history |
| GET/POST | `/demo-items` | Bearer | List/create owned items |
| GET/PATCH/DELETE | `/demo-items/:id` | Bearer | Read/update/delete owned item |
| POST | `/storage/upload-url` | Bearer | Create a signed upload URL under the owner's prefix |

`GET /demo-items` accepts `page`, `pageSize` (up to 100), `search`, `status`, `sortBy` (`createdAt` or `title`), and `sortOrder` (`asc` or `desc`). Input schemas live in `@starter/shared`.

Authentication lifecycle is performed through Supabase Auth in the web app: administrator-provisioned password login, sign out, and session refresh in Next.js Proxy. There is no public registration or password-reset page. The API does not store passwords or duplicate those endpoints.

`GET /auth/me` includes `roles`: every `member` has `student`, a granted teacher also has `teacher`, and a legacy `admin` has `admin`. Role checks and classroom ownership checks are enforced by the API.
