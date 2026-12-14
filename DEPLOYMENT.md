# Deployment guide

## Deployment status

No public deployment URL has been provisioned yet. Add the actual Vercel URL here and in the root README after deployment; do not use localhost URLs as production links.

## Architecture

The root [`vercel.json`](vercel.json) deploys two services as **one Vercel project**:

- `client` builds the Vite app from `client/` and receives all public paths other than `/api/*`.
- `api` builds the NestJS app from `api/` and receives public `/api/*` requests.
- The browser calls the API at the same origin under `/api`; no server-side service binding is needed.
- Supabase PostgreSQL stores persistent data.

## 1. Prepare Supabase PostgreSQL

1. In Supabase, open **Connect** and choose a PostgreSQL connection URI reachable from Vercel. Use the Supabase pooler URI if the direct endpoint is not reachable or suitable for serverless connections.
2. Keep the connection string private. Configure `DATABASE_URL` only in Vercel environment variables.
3. Generate a strong `JWT_SECRET` and configure it only in Vercel environment variables.
4. Do not use the Supabase publishable or secret API key as the PostgreSQL password.

Apply migrations and seed from a trusted environment connected to the same database. From `api/`:

```sh
npm ci
npm run prisma:generate
npm run db:deploy
npm run db:seed
```

The seed inserts the sample catalog and bookable spaces. It is idempotent.

## 2. Configure and deploy the Vercel project

1. Import the GitHub repository into Vercel and leave the **Root Directory** at the repository root so Vercel reads the root `vercel.json`.
2. Set the following project environment variables for the deployments you intend to use:
   - `DATABASE_URL`: the Supabase PostgreSQL pooler connection string.
   - `JWT_SECRET`: a long, randomly generated secret.
   - `API_GLOBAL_PREFIX`: `api`. This makes NestJS routes match the public `/api/*` prefix; leave this unset for local development.
   - `CORS_ORIGINS`: the exact Vercel origin if you want to restrict browser origins. For local development, use `http://localhost:5173`. The client and API are same-origin on Vercel.
3. `vercel.json` configures the `api` service to install dependencies and generate Prisma Client, and the `client` service to build to `dist`. Do not set a project-level framework, build command, install command, or output directory that overrides these per-service settings.
4. Deploy. The same Vercel domain serves the client at `/` and the API under `/api` (for example, `/api/books` and `/api/auth/login`).
5. Verify the client at `/` and API endpoints such as `/api/genres`, `/api/books`, and `/api/bookings/spaces`.
6. Add the actual Vercel URL to the root README and the status section above.

The API is public only through the `/api/*` rewrite. The client is public for all other paths. Neither service is internal-only in this configuration.

## 3. Local multi-service development

Install the Vercel CLI version required by the current [Vercel Services documentation](https://vercel.com/docs/services), then run `vercel dev` from the repository root to exercise the configured services and routing locally. For the existing independent local workflow, run the API on port `3000` and the Vite client on port `5173`; the client defaults to `http://localhost:3000`.

## Troubleshooting

- Prisma `P1001` means the API service cannot reach the configured PostgreSQL endpoint. Check the Supabase pooler URI, port, password, and SSL mode.
- A `401` or `403` from auth-protected routes may mean `JWT_SECRET` differs between deployments or the request lacks a valid token.
- A browser CORS error may mean `CORS_ORIGINS` does not include the browser's exact origin. The production client and API share an origin.
- Requests going to `localhost` after deployment may mean `VITE_API_URL` was explicitly set to a local URL in Vercel; remove it so the production bundle uses `/api`.
- API `404`s may mean `API_GLOBAL_PREFIX` is not set to `api`, or the request path does not start with `/api/`.
- Client routes such as `/books/<id>` should load through the `client` service's SPA rewrite.
- Vercel Services are in Beta; see the [Services documentation](https://vercel.com/docs/services) for current availability and limits.
- Keep live URLs, real screenshots, and deployment issue resolutions truthful; do not publish placeholders as if they were live.
