# Deployment

## API on Render

Build the API image with `infra/docker/api.Dockerfile`, repository root as the Docker context, and no Render Root Directory override (the Dockerfile needs workspace packages). Set `NODE_ENV=production`, `API_PORT=4000`, `DATABASE_URL`, `DATABASE_SSL=true`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` only if Storage is used, `SUPABASE_STORAGE_BUCKET`, `CORS_ORIGINS` to the exact frontend origin, `TRUST_PROXY=true` behind Render's trusted proxy, and optionally `JWT_ISSUER`/`JWT_AUDIENCE`. Run the reviewed migration as a separate release action; never enable automatic destructive migration on container start. Use `/api/v1/health` for liveness and `/api/v1/ready` for readiness.

## Web on Vercel

Set the Vercel project Root Directory to `apps/web` and enable **Include source files outside of the Root Directory** so npm workspaces and `packages/shared` are available. Use the Next.js framework preset and build command `npm run build -w @starter/shared && npm run build -w @starter/web`. Set `NEXT_PUBLIC_API_URL` to the public Render URL ending in `/api/v1`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` at build time. Do not expose the Supabase secret key or `DATABASE_URL` to Vercel's web project. Add the production domain to the allowed URLs in Supabase Auth settings.

## Cookies, origins, and security

Use HTTPS on both domains. Supabase SSR stores its session in cookies for the frontend's domain; the browser sends the access token as a bearer header to the API. The API must verify JWT signature, issuer, audience, and expiration, and enforce ownership/roles. Configure `CORS_ORIGINS` as a comma-separated allowlist. Create a private Supabase Storage bucket named by `SUPABASE_STORAGE_BUCKET` and review file size/type limits. Review Supabase Auth email templates, asymmetric signing keys, redirect allowlist, storage bucket policies, backup/restore, database pool limit, log retention, and migration rollback before production traffic.

## Docker locally

`docker compose up --build -d` starts PostgreSQL, API and web. Apply migrations manually with `docker compose exec api node apps/api/dist/database/migrate.js` before using CRUD. The Docker images are multi-stage and run as the non-root Node user. Public Next.js variables are build arguments, so changing them requires a rebuild.
