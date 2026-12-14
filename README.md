# Library Management System

A library catalog and community-space booking app aligned with **UN Sustainable Development Goal 4: Quality Education**. It supports discovery of books, borrowing workflows, and access to study spaces.

## Features

- Browse and search books by title or author, filter by genre, and open book details.
- Save a personal reading list in browser local storage.
- Register and sign in with bcrypt-hashed passwords and JWT authentication.
- Manage book and genre records through the API; librarian-only book mutations.
- Submit borrow requests; librarians can update request statuses and record late-return fines.
- Submit study-space bookings with a server-side overlap check; librarian-only booking overview.
- Responsive Vite/React interface with loading, error, and empty states.

## Technology

- **Client:** React 19, React Router, Vite 7
- **API:** NestJS 11, Node.js, class-validator, Passport/JWT, bcrypt
- **Data:** PostgreSQL, Prisma ORM
- **Tests:** Jest, ts-jest, Supertest (unit and HTTP-level e2e tests)
- **Deployment target:** one Vercel project with separate React and NestJS services; Supabase PostgreSQL

## Local setup

Use Node.js 22 LTS (or a supported newer LTS release).

### API

```sh
cd api
npm ci
```

Copy `api/.env.example` to `api/.env` and set:

- `DATABASE_URL` to the Supabase **Session Pooler** PostgreSQL URI (or another reachable PostgreSQL URI).
- `JWT_SECRET` to a long random value.
- Leave `API_GLOBAL_PREFIX` empty for local development.
- `CORS_ORIGINS` to `http://localhost:5173` for local development.

Then run:

```sh
npm run prisma:generate
npm run db:deploy
npm run db:seed
npm run start:dev
```

The API listens on port `3000` by default. `npm run db:seed` is safe to rerun.

### Client

```sh
cd client
npm ci
npm run dev
```

Set `VITE_API_URL=http://localhost:3000` in `client/.env`. The client runs on port `5173`.

### Verification

From `api/`:

```sh
npm run build
npm test
npm run test:e2e
```

From `client/`:

```sh
npm run build
```

The database-backed e2e suite replaces Prisma with a test double; the fine-calculator and booking-conflict unit tests run without a database.

## API overview

| Area | Routes |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login` |
| Catalog | CRUD `/genres`; `GET /books` supports `genreId`, `search`, `page`, and `limit`; book writes are librarian-only |
| Borrowing | `POST /borrow-requests`; librarian-only `GET /borrow-requests` and `PATCH /borrow-requests/:id` |
| Spaces | `GET /bookings/spaces`; authenticated `POST /bookings`; librarian-only `GET /bookings` |

On Vercel, the API routes are served under the `/api` prefix (for example, `/api/books`). Locally they remain at the root paths shown above.

New users are patrons. Grant librarian access only through a trusted administrative process.

## Screenshots

These are local UI previews rendered against mocked catalog data; they are not screenshots of a live deployment.

### Catalog

![Catalog browsing with search, genre filtering, and book cards](docs/screenshots/catalog.png)

### Book details

![Book detail page with catalog metadata and reading-list action](docs/screenshots/book-detail.png)

## Live deployment URLs

- **Vercel project (client and API):** Pending deployment.
- **API path on the Vercel domain:** `/api/*`

Do not treat the localhost development URLs as public deployment links. See [DEPLOYMENT.md](DEPLOYMENT.md) for the Vercel multi-service setup.

## Schema decisions

`Book` references `Genre` through `genreId` instead of embedding genre details in each book. A genre is shared by many books, so a normalized relation avoids duplicated genre names, lets us update a genre consistently, and allows PostgreSQL to enforce that every book points to an existing genre.

Borrow requests use `BorrowRequestItem` to relate one request to multiple books. Spaces and bookings are separate records so time conflicts can be checked against a specific space. The `Role`, `BorrowStatus`, and `BookingStatus` enums constrain important workflow states.

Prisma models relations and constraints explicitly in a schema and generates migrations for a relational database. In a document database, related data is often embedded in a document, which can make reads convenient but duplicates shared data and changes how updates are handled.

## Contributions

This is an individual project. See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the solo contribution record.
