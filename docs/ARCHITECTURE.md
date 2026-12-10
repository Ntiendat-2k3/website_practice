# Architecture decisions

## Runtime boundaries

The API is a modular monolith: one Express process, isolated business modules. A module's domain and application code cannot import HTTP, Sequelize, or Supabase SDK objects. Presentation validates requests and maps responses. Infrastructure owns persistence and third-party calls. Constructor injection is used only at this boundary.

Next.js owns rendering and browser session UX. Supabase Auth owns passwords and sessions. The API verifies a Supabase access token with project JWKS, then requires an administrator-provisioned row in its own `profiles` table and reads the role from there. Never trust role data from browser input or editable user metadata.

The browser does not query the application tables through Supabase Data API. Sequelize accesses PostgreSQL as a privileged backend connection, so Supabase RLS policies do not automatically protect its queries. Every demo item repository method scopes by `ownerId`.

## Shared code

`@starter/shared` compiles to ESM declarations and JavaScript before API execution. The web transpiles `@starter/shared` and `@starter/ui`. Shared packages contain no database connection, Express request, or server secret. `@starter/ui` is source-transpiled by Next; it is not a runtime dependency of the API.

## Design system

UI UX Pro Max recommended a minimal, grid-based enterprise dashboard, restrained motion, trust-blue primary color, clear focus, and 4.5:1 text contrast. The required Be Vietnam Pro font replaces the skill's generic font suggestion. Ant Design `ConfigProvider` is the theme source; light/dark algorithms share component tokens. The `/design-system` page exercises actions, feedback, forms, loading states, modal, and Monaco Editor.

## Tradeoffs

Asymmetric JWTs are verified locally against JWKS. Legacy HS256 JWTs are sent to the Supabase Auth server for verification using the project's publishable key; this adds network latency until signing keys are rotated. Migration execution is manual and separate from service startup. This prevents unreviewed schema changes during deployment.
