# Add a business module

1. Add a shared Zod request/response contract only when both API and web need it.
2. Place plain domain types and rules in `apps/api/src/modules/<name>/domain`.
3. Add application use cases. Introduce a narrow repository port only when persistence or an external effect needs it.
4. Add Sequelize model, mapper/repository adapter, then a versioned migration with constraints and indexes.
5. Add presentation routes with Zod validation, proper status codes, auth/role middleware, and DTO mapping.
6. Register the module once in `createApp`, update OpenAPI, and add unit/API/integration tests.
7. Add Next.js routes and feature components. Use the shared API client and TanStack Query for server state.

Do not expose Sequelize models to web packages or query protected application tables directly from browser code.
