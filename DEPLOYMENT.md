# Deployment guide

## Deployment status

No public deployment URLs have been provisioned yet. Add the actual Vercel client and API URLs here and in the root README after deployment; do not use localhost URLs as production links.

## Architecture

- Deploy `client/` and `api/` as **two separate Vercel projects** from this repository. Set each project's Root Directory to its respective folder.
- Vercel detects the NestJS entry point at `api/src/main.ts` and runs the API as a Vercel Function. No separate persistent Node host or custom serverless adapter is required.
- Use Supabase PostgreSQL for persistent data.

## 1. Prepare Supabase PostgreSQL

1. In Supabase, open **Connect** and choose a PostgreSQL connection URI reachable from Vercel. The direct `db.<project-ref>.supabase.co` endpoint may resolve only to IPv6; use a Supabase pooler URI when required.
2. Set `DATABASE_URL` in the API Vercel project's environment variables. Never commit the URI or database password.
3. Generate a strong `JWT_SECRET`; set it only in the API Vercel project's environment variables.
4. Do not use the Supabase publishable or secret API key as the PostgreSQL password.

Apply migrations from a trusted local environment connected to the same database. From `api/`:

```sh
npm ci
npm run prisma:generate
npm run db:deploy
npm run db:seed
```

The seed inserts the sample catalog and bookable spaces. It is idempotent.

## 2. Deploy the NestJS API to Vercel

Create a separate Vercel project for the API:

1. Import the GitHub repository into Vercel.
2. Set **Root Directory** to `api`. Vercel recognizes the NestJS app from `src/main.ts`.
3. Leave the framework/build/output settings at their detected defaults. For a reliable Prisma Client generation, set the **Install Command** to:

   ```sh
   npm ci && npm run prisma:generate
   ```

4. Add these environment variables to the API Vercel project:
   - `DATABASE_URL`: the Supabase PostgreSQL pooler connection string.
   - `JWT_SECRET`: a long, randomly generated secret.
   - `CORS_ORIGINS`: the exact production client origin, such as `https://your-client.vercel.app`.
5. Deploy the API. Its NestJS controllers are served at the project root (for example, `/books`, `/genres`, and `/auth/login`).
6. Verify `GET /genres`, `GET /books`, and `GET /bookings/spaces` on the deployed API origin.

For Preview deployments, allow the specific preview client origins you intend to use in `CORS_ORIGINS`. The API allows all origins when this variable is unset, which is convenient for local development but should not be used in production.

## 3. Deploy the React client to Vercel

1. Create a second Vercel project from the same GitHub repository.
2. Set **Root Directory** to `client`; Vercel detects the Vite framework.
3. Use `npm ci` as the install command, `npm run build` as the build command, and `dist` as the output directory.
4. Add the build-time environment variable `VITE_API_URL` with the deployed API origin (for example `https://your-api.vercel.app`), with no trailing slash.
5. Deploy and verify direct navigation to `/`, `/books/<id>`, `/login`, and `/spaces/book`. `client/vercel.json` rewrites client-side routes to the Vite entry point.
6. Copy both real deployment URLs into the root README and the status section above.

## Troubleshooting notes

- A failed database connection such as Prisma `P1001` means the function cannot reach the configured PostgreSQL endpoint. Check the Supabase pooler URI, port, password, and SSL mode.
- A browser CORS error usually means the deployed client origin is missing from `CORS_ORIGINS`.
- A Vercel build with requests going to `localhost` means `VITE_API_URL` was not set for the selected Vercel environment before building.
- An unknown client route returning a Vercel 404 means the SPA rewrite configuration is missing or the client project root is not `client`. For API routes, confirm the API project root is `api` and NestJS was detected from `src/main.ts`.
- Keep live URLs, real screenshots, and deployment issue resolutions truthful; do not publish placeholder values as if they were live.

Vercel's [NestJS deployment guide](https://vercel.com/docs/frameworks/backend/nestjs) documents the entrypoint detection and function model used here. Vercel function limits apply, and functions should not rely on in-memory state persisting between invocations.
