# Client

React 19 and Vite 7 patron-facing application. See the [root README](../README.md) for setup and [DEPLOYMENT.md](../DEPLOYMENT.md) for Vercel deployment.

## Local development

```sh
npm ci
npm run dev
```

Set `VITE_API_URL` in `.env` to the NestJS API origin. The default local API is `http://localhost:3000`.

## Vercel

Create a Vercel project with the repository root directory set to `client`. Set `VITE_API_URL` in the Vercel project environment variables to the deployed API origin. Vercel uses `vercel.json` for client-side route fallback.

Run `npm run build` to verify the production bundle locally.
