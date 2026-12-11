# Library Management System

The API data layer uses Prisma with PostgreSQL.

## Getting started

1. Install the API dependencies:

   ```sh
   cd api
   npm install
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string from the Supabase project's database connection settings. Supabase project URL and API keys are not a PostgreSQL connection string.
3. Set `JWT_SECRET` to a long, random value, then generate the Prisma client and apply the checked-in migrations:

   ```sh
   npm run prisma:generate
   npm run db:deploy
   ```

4. Insert the catalog sample data:

   ```sh
   npm run db:seed
   ```

For local schema development, `npm run db:migrate -- --name <migration-name>` creates and applies a migration. The seed can be rerun safely: genres are keyed by slug and books by ISBN.

## API

The API listens on port `3000` by default. Genre and book routes are rooted at `/genres` and `/books`. Register and log in at `/auth/register` and `/auth/login`; use the returned bearer token for book creation, updates, and deletion. Those write routes require a user whose database role is `LIBRARIAN`. New registrations always receive the `PATRON` role; grant librarian access only through a trusted administrative database or account-management process.

## Client

The React/Vite catalog runs on port `5173` by default:

```sh
cd client
npm install
npm run dev
```

Set `VITE_API_URL` in `client/.env` to the NestJS API origin (by default, `http://localhost:3000`). The client provides title/author search, genre filtering, book detail pages, and a locally persisted reading list. Login and registration use the API. Borrow and space booking requests are currently saved only in the browser because the API does not yet expose those endpoints.

## Schema Decisions

`Book` references `Genre` through `genreId` instead of embedding genre details in each book. A genre is shared by many books, so a normalized relation avoids duplicated genre names, lets us update a genre consistently, and allows PostgreSQL to enforce that every book points to an existing genre. The foreign key also makes it straightforward to query a genre and its catalog.

The `Role` enum constrains user roles to `PATRON` or `LIBRARIAN`, while `User.email` and `Book.isbn` are unique identifiers suitable for lookups.

Prisma models relations and constraints explicitly in a schema and generates migrations for a relational database. In a document database, related data is often embedded in a document, which can make reads convenient but duplicates shared data and changes how updates are handled.
