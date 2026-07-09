# Library Manager

A library management system with two user roles — **Reader** and **Librarian** — supporting book catalog browsing, loans, and reservations.

## Roles

- **Reader**: browse the catalog, reserve/borrow books, view their own loan history.
- **Librarian**: manage the book catalog (CRUD), manage copies/inventory, approve/manage loans and reservations, manage users.

## Tech Stack

### Backend (API)

| Concern            | Technology     |
|---------------------|---------------|
| Language             | TypeScript    |
| HTTP framework        | Express.js    |
| Database              | SQLite        |
| ORM                     | Prisma        |
| DB driver               | better-sqlite3|
| Validation               | Zod           |
| Authentication            | JWT (jsonwebtoken) |
| Password hashing            | bcrypt        |

### Frontend (Web)

Not started yet — technology decision pending.

## Project Structure

```
backend/
├── prisma/
│   └── migrations/
├── src/
│   ├── config/            # env & app configuration
│   ├── routes/             # Express route definitions
│   ├── controllers/         # HTTP layer (req/res handling)
│   ├── services/              # business logic
│   ├── infrastructure/
│   │   ├── database/           # Prisma client / SQLite connection
│   │   └── auth/                 # JWT + bcrypt helpers
│   ├── middlewares/                # auth guard, role guard, error handler
│   ├── validators/                  # Zod request schemas
│   ├── types/                        # shared TS types/interfaces
│   ├── errors/                        # custom error classes
│   └── utils/                          # generic helpers
└── tests/
    ├── unit/
    └── integration/
```

## Development Status

**Current phase: Minimal backend API implemented and tested**

- [x] Technology stack decided (TypeScript, Express, Prisma, better-sqlite3, Zod, JWT, bcrypt)
- [x] Backend layered folder structure created (`controllers`, `services`, `infrastructure`, `middlewares`, `validators`, etc.)
- [x] `package.json` and dependencies installed
- [x] Prisma schema defined (User, Book, Copy, Loan, Reservation models)
- [x] Database migrations (`prisma/migrations/20260709000227_init`)
- [x] Seed data: 200 books imported from the [Open Library API](https://openlibrary.org/developers/api), 2–5 copies per book (704 total), 2 librarian + 5 reader accounts
- [x] Auth (register/login/me, JWT, bcrypt, role-based middleware)
- [x] Core API endpoints (books, copies, loans, reservations, users, health)
- [x] Swagger / OpenAPI docs served at `/api-docs`
- [x] Integration tests (Vitest + Supertest) covering auth, books, loans, reservations — 22 tests passing
- [ ] Frontend project not started

## Seeded Users (development only)

Created by `backend/prisma/seed.ts`. **Do not use these in any deployed environment** — credentials are plaintext here for local dev convenience only.

All seeded users share the same password: `Passw0rd!`

| Role      | Name           | Email                       |
|-----------|----------------|------------------------------|
| Librarian | Librarian One  | librarian1@library.test       |
| Librarian | Librarian Two  | librarian2@library.test       |
| Reader    | Reader One     | reader1@library.test           |
| Reader    | Reader Two     | reader2@library.test           |
| Reader    | Reader Three   | reader3@library.test           |
| Reader    | Reader Four    | reader4@library.test           |
| Reader    | Reader Five    | reader5@library.test           |

## Getting Started

```bash
cd backend
npm install
npx prisma migrate dev   # applies migrations and re-runs the seed
```

The seed script fetches books live from Open Library, so re-running `prisma migrate dev` (or `npm run seed`) requires network access and may pull a different sample of works.

### Run the API

```bash
cd backend
npm run dev
```

The API listens on `http://localhost:4000` (configurable via `PORT` in `.env`). On startup it prints the Swagger UI URL. Health check: `GET http://localhost:4000/api/v1/health`.

### Try it via Swagger UI

1. With the server running, open **http://localhost:4000/api-docs** in a browser.
2. Get a token: expand `POST /auth/login`, click **Try it out**, and send one of the [seeded users](#seeded-users-development-only), e.g.:
   ```json
   { "email": "librarian1@library.test", "password": "Passw0rd!" }
   ```
3. Copy the `token` from the response.
4. Click the **Authorize** button (top right, padlock icon), paste the token, and confirm.
5. All other endpoints in the UI will now send `Authorization: Bearer <token>` automatically — try `GET /books`, `POST /books` (librarian only), `POST /loans`, etc.
6. Log in as a reader (e.g. `reader1@library.test`) instead to see role-restricted endpoints (like `POST /books`) return `403 Forbidden`.

The raw OpenAPI document is also available at `http://localhost:4000/openapi.json`.

### Run the tests

```bash
cd backend
npm test
```

This runs the Vitest + Supertest integration suite against an isolated SQLite database (`prisma/test.db`), created and migrated automatically before the run and deleted afterward — it never touches your dev database (`prisma/dev.db`). Covers: registration/login/auth guard, role enforcement (reader vs. librarian), book CRUD and ISBN/copy constraints, the full loan checkout/return lifecycle, and reservation create/cancel rules.
