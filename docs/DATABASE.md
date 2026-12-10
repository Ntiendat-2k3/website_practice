# Database

The local database is PostgreSQL 17 in Compose. CI uses a separate `starter_test` PostgreSQL service. Supabase development and production use different projects and credentials. Never point `TEST_DATABASE_URL` at a remote database.

Run `npm run db:migrate` only after reviewing migrations and confirming the target `DATABASE_URL`. The API never calls `sequelize.sync({ alter: true })` and does not migrate at startup. `npm run db:seed` intentionally inserts no default users or fake production data.

For a persistent Render backend, use Supabase's direct connection when IPv6 is available, or the **session pooler** on port 5432 when the host is IPv4-only. Transaction pooler port 6543 has session and prepared-statement limitations and is not the default for this Sequelize service. Copy the exact URI from Supabase Connect; do not construct a pooler hostname. Set `DATABASE_SSL=true` for remote connections. For stronger certificate verification, provide a trusted CA to Node/PostgreSQL in your deployment environment.

Tables: `profiles` maps the Supabase Auth UUID to a database role; `demo_items` references `profiles.id`, has UUID keys and owner/status/created indexes. The migration enables RLS without browser policies on both tables and the migration metadata table, so direct Data API calls are denied. Backend service keys and database credentials belong only in API environment variables. The API's privileged Sequelize queries bypass normal browser RLS enforcement, so owner checks remain mandatory in repository code. Only users with an administrator-provisioned profile can access the API. Provision new profiles with `member`; grant `admin` only through a trusted database operation after verifying the identity.

The S1 migration adds `user_roles` for teacher grants, `classrooms` with owner and hashed join code, `class_members` with unique classroom/user membership, and `audit_logs` for teacher role and membership changes. These tables have RLS enabled without browser policies. Do not run this migration against the connected Supabase project until its target and backup are reviewed. A separate local `TEST_DATABASE_URL` is required for integration tests.
