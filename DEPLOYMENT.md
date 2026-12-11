# Deployment guide

## Deployment status

No public deployment URLs have been provisioned yet. Add the actual Vercel client URL and API service URL here and in the root README after deployment; do not use localhost URLs as production links.

## Architecture

- Deploy `client/` as a Vite static site on Vercel.
- Deploy `api/` as a Node/NestJS web service on a host that runs a persistent HTTP process (for example Render). The current API starts with `app.listen()` and is not packaged as a Vercel serverless function.
- Use Supabase PostgreSQL for persistent data.

## 1. Prepare Supabase PostgreSQL

1. In Supabase, open **Connect** and choose a connection URI that is reachable from the API host. The direct `db.<project-ref>.supabase.co` endpoint may resolve only to IPv6; use the **Session Pooler** URI when the deployment environment requires IPv4.
2. Set `DATABASE_URL` in the API host's secret environment configuration. Never commit the URI or database password.
3. Generate a strong `JWT_SECRET`; set it only in the API host's environment.
4. Do not use the Supabase publishable or secret API key as the PostgreSQL password.

Apply migrations from the API project:

```sh
npm ci
npm run prisma:generate
npm run db:deploy
npm run db:seed
```

The seed inserts the sample catalog and bookable spaces. It is idempotent.

## 2. Deploy the API

For a Render Web Service:

1. Connect the GitHub repository and set the service root directory to `api`.
2. Set the build command to:

   ```sh
   npm ci && npm run prisma:generate && npm run build
   ```

3. Set the start command to:

   ```sh
   npm run start
   ```

4. Configure `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` in the host's environment variables. Set `CORS_ORIGINS` to the exact Vercel origin (for example `https://your-project.vercel.app`); comma-separate additional trusted origins if needed.
5. Run `npm run db:deploy` as the host's pre-deploy command if available, or once from a secure environment connected to the same database. Run `npm run db:seed` once after the first migration.
6. Verify `GET /genres`, `GET /books`, and `GET /bookings/spaces` on the deployed API URL.

The current source defaults to permissive CORS for local development when `CORS_ORIGINS` is unset. Set the production allowlist before launch.

## 3. Deploy the client to Vercel

1. Import the repository into Vercel.
2. Set **Root Directory** to `client`; Vercel detects the Vite framework.
3. Use `npm ci` as the install command, `npm run build` as the build command, and `dist` as the output directory.
4. Add the build-time environment variable `VITE_API_URL` with the deployed API origin, with no trailing slash.
5. Deploy and verify direct navigation to `/`, `/books/<id>`, `/login`, and `/spaces/book`. `client/vercel.json` rewrites client-side routes to the Vite entry point.
6. Copy the real deployment URL into the root README and the status section above.

## Troubleshooting notes

- A failed database connection such as Prisma `P1001` means the API host cannot reach the configured PostgreSQL endpoint. Check the Supabase Session Pooler URI, port, password, and SSL mode.
- A browser CORS error usually means the deployed client origin is missing from `CORS_ORIGINS`.
- A Vercel build with requests going to `localhost` means `VITE_API_URL` was not set for the selected Vercel environment before building.
- An unknown route returning a Vercel 404 means the SPA rewrite configuration is missing or the Vercel project root is not `client`.
- Keep live URLs, real screenshots, and deployment issue resolutions truthful; do not publish placeholder values as if they were live.
