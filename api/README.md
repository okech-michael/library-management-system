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

The API can run on Vercel as a NestJS Function. Create a Vercel project for this repository with **Root Directory** set to `api`; Vercel detects `src/main.ts` automatically. Set the install command to `npm ci && npm run prisma:generate`, then configure `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` in the Vercel project's environment variables. Apply migrations and seed the database from a trusted environment before relying on the deployed API. See the [deployment guide](../DEPLOYMENT.md) for complete steps.
