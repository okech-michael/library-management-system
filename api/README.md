# API

NestJS 11 API backed by Prisma and PostgreSQL. See the [root README](../README.md) for project features and [DEPLOYMENT.md](../DEPLOYMENT.md) for hosted deployment steps.

## Local development

```sh
npm ci
```

Copy `.env.example` to `.env`, then set `DATABASE_URL` to a reachable PostgreSQL URI, `JWT_SECRET` to a strong random value, and `CORS_ORIGINS` to the client origin. Never commit `.env`.

```sh
npm run prisma:generate
npm run db:deploy
npm run db:seed
npm run start:dev
```

## Commands

- `npm run build` — compile the API.
- `npm test` — run unit and e2e suites.
- `npm run test:e2e` — run HTTP e2e tests.
- `npm run db:migrate -- --name <name>` — create/apply a development migration.
- `npm run db:deploy` — apply committed migrations in a deployment environment.
- `npm run db:seed` — insert or update sample genres, books, and spaces.

## Vercel deployment

The repository root [`vercel.json`](../vercel.json) defines the API and client as services in one Vercel project. Vercel builds the API from `api/` and routes public `/api/*` requests to it. Set `API_GLOBAL_PREFIX=api` in the Vercel project so NestJS routes match that prefix; leave it unset locally. Configure `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` as Vercel environment variables. Apply migrations and seed the database from a trusted environment before relying on the deployed API. See the [deployment guide](../DEPLOYMENT.md) for complete steps.
