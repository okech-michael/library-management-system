# Client

React 19 and Vite 7 patron-facing application. See the [root README](../README.md) for setup and [DEPLOYMENT.md](../DEPLOYMENT.md) for Vercel deployment.

## Local development

```sh
npm ci
npm run dev
```

Set `VITE_API_URL` in `.env` to the NestJS API origin. The default local API is `http://localhost:3000`.

## Vercel

The repository root [`vercel.json`](../vercel.json) configures the client and API as services in one Vercel project. The client is built from `client/`; the top-level `/api/*` rewrite sends API requests to the NestJS service. Production requests default to the same-origin `/api` path, so `VITE_API_URL` does not need to be set in Vercel. Local development defaults to `http://localhost:3000` and can still be overridden with `VITE_API_URL`.

Run `npm run build` to verify the production bundle locally.
