# Library Manager — Backend Specification

Spec-driven development plan for the minimal viable API. This document defines **what** must be built before any code is written. Implementation should trace back to a requirement here; anything not listed is out of scope for this phase.

Stack: TypeScript, Express.js, Prisma, SQLite (better-sqlite3), Zod, JWT, bcrypt.

---

## 1. Roles & Permissions

| Capability                              | Reader | Librarian |
|------------------------------------------|:------:|:---------:|
| Register / Login                          | ✅     | ✅        |
| View own profile                            | ✅     | ✅        |
| Browse / search book catalog                 | ✅     | ✅        |
| View book availability (copies)                | ✅     | ✅        |
| Create a reservation (on a book)                 | ✅     | ❌        |
| Cancel own reservation                             | ✅     | ❌        |
| View own loan/reservation history                   | ✅     | ❌        |
| Create / update / delete books                        | ❌     | ✅        |
| Create / update / delete copies                         | ❌     | ✅        |
| Check out a copy to a reader (create loan)                | ❌     | ✅        |
| Check in / return a copy (close loan)                       | ❌     | ✅        |
| View / manage all users                                       | ❌     | ✅        |
| View / manage all loans & reservations                          | ❌     | ✅        |

A user has exactly one role: `READER` or `LIBRARIAN`, set at registration or by a librarian (role escalation itself is out of scope for MVP — assume seeded/admin-created librarians).

---

## 2. Domain Entities (data requirements)

### User
- id, name, email (unique), passwordHash, role (`READER` | `LIBRARIAN`), createdAt, updatedAt

### Book
- id, title, author, isbn (unique), description (optional), publishedYear (optional), createdAt, updatedAt
- A Book is the catalog record (metadata); it does not represent a physical item.

### Copy
- id, bookId (FK → Book), status (`AVAILABLE` | `LOANED` | `RESERVED` | `LOST` | `MAINTENANCE`), createdAt, updatedAt
- A Book has zero or more Copies. Loans/reservations attach to a specific Copy, not the Book directly.

### Loan
- id, copyId (FK → Copy), userId (FK → User, must be READER), loanedAt, dueAt, returnedAt (nullable), createdAt, updatedAt
- A loan is "active" when `returnedAt IS NULL`.

### Reservation
- id, bookId (FK → Book), userId (FK → User, must be READER), status (`PENDING` | `FULFILLED` | `CANCELLED` | `EXPIRED`), reservedAt, expiresAt, createdAt, updatedAt
- Reservation is against a Book (any available copy fulfills it), not a specific Copy.

### Relationships
- User 1—N Loan, User 1—N Reservation
- Book 1—N Copy, Book 1—N Reservation
- Copy 1—N Loan (over time; only one active loan per copy at a time)

---

## 3. Business Rules

1. A Copy can have **at most one active loan** at a time (enforced at service layer, not just DB).
2. A Copy cannot be checked out unless its status is `AVAILABLE`.
3. Checking out a copy sets its status to `LOANED`; returning it sets status back to `AVAILABLE` (or `MAINTENANCE`/`LOST` if librarian flags it during return — MVP: just `AVAILABLE`).
4. A reader cannot reserve a book if they already have a `PENDING` reservation for the same book.
5. A reader cannot check out (be loaned) a copy if they have unpaid/blocking conditions — **out of scope for MVP** (no fines system yet).
6. Due date defaults to a fixed loan period (e.g., 14 days) from `loanedAt`, configurable via server config, not hardcoded per request.
7. Only the owning reader or a librarian can view/cancel a specific reservation or loan.
8. Deleting a Book is only allowed if it has no Copies (or cascade rule must be explicitly decided — MVP default: block delete if copies exist).
9. Deleting a Copy is only allowed if it has no active loan.

---

## 4. API Requirements (minimal endpoint set)

Base path: `/api/v1`

### Auth
- `POST /auth/register` — public. Creates a `READER` account (librarian accounts seeded/created by another librarian, not self-registration).
- `POST /auth/login` — public. Returns JWT.
- `GET /auth/me` — authenticated. Returns current user profile.

### Users (librarian-only, except self)
- `GET /users` — librarian only. List users (paginated).
- `GET /users/:id` — librarian only, or self.
- `PATCH /users/:id/role` — librarian only. (stretch — may defer)

### Books (public read, librarian write)
- `GET /books` — any authenticated user. Supports search/filter (title, author, isbn) + pagination.
- `GET /books/:id` — any authenticated user. Includes copy availability summary.
- `POST /books` — librarian only.
- `PATCH /books/:id` — librarian only.
- `DELETE /books/:id` — librarian only.

### Copies (librarian-managed)
- `GET /books/:bookId/copies` — any authenticated user.
- `POST /books/:bookId/copies` — librarian only.
- `PATCH /copies/:id` — librarian only (status changes, e.g., mark lost/maintenance).
- `DELETE /copies/:id` — librarian only.

### Loans
- `GET /loans` — librarian: all loans (filterable by user/copy/status). Reader: own loans only (implicit filter).
- `POST /loans` — librarian only. Body: `{ copyId, userId }`. Creates active loan, marks copy `LOANED`.
- `PATCH /loans/:id/return` — librarian only. Sets `returnedAt`, marks copy `AVAILABLE`.

### Reservations
- `GET /reservations` — librarian: all. Reader: own only.
- `POST /reservations` — reader only. Body: `{ bookId }`.
- `DELETE /reservations/:id` — reader (own) or librarian.

### Health
- `GET /health` — public. Liveness check for the API.

---

## 5. Non-Functional Requirements

- **Auth**: JWT bearer token in `Authorization` header. Access token only for MVP (no refresh tokens yet).
- **Password storage**: bcrypt hashed, never returned in any response payload.
- **Validation**: every request body/params/query validated with Zod at the route boundary before reaching controllers.
- **Error format**: consistent JSON error shape (e.g., `{ error: { code, message, details? } }`) via central error-handling middleware.
- **Authorization**: role-check + ownership-check middleware, applied per-route, not duplicated in each controller.
- **Pagination**: list endpoints (`/books`, `/users`, `/loans`, `/reservations`) support `page`/`limit` query params with sane defaults and max limit.
- **Database**: SQLite file-based via Prisma + better-sqlite3; schema managed through Prisma migrations only (no manual SQL edits).
- **Environment config**: `.env` for `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `LOAN_PERIOD_DAYS`, `PORT`.
- **Logging**: request logging (method, path, status, latency) — minimal, e.g. morgan, not a full observability stack for MVP.
- **Testing**: at minimum, integration tests covering auth, one full loan lifecycle (create book → add copy → checkout → return), and role-enforcement (reader blocked from librarian routes).

---

## 6. Explicit MVP Exclusions (defer)

- Fines/late fees
- Email notifications (reservation ready, due date reminders)
- Refresh tokens / logout/blacklist
- Multi-copy reservation queueing (first-come-first-served ordering logic)
- Book cover images / file uploads
- Full-text search ranking (basic `LIKE`/`contains` filtering is sufficient)
- Rate limiting / advanced security hardening beyond bcrypt + JWT

---

## 7. Delivery Milestones

1. **Project init** — `package.json`, TS config, Express app skeleton, env config, health endpoint.
2. **Data layer** — Prisma schema for all 5 entities + relations, initial migration, seed script (1 librarian + sample books).
3. **Auth** — register/login/me, JWT middleware, bcrypt hashing, role middleware.
4. **Books & Copies** — full CRUD per rules above.
5. **Loans** — checkout/return flow with business rule enforcement.
6. **Reservations** — create/cancel flow with business rule enforcement.
7. **Cross-cutting** — centralized error handling, Zod validation on all routes, pagination on list endpoints.
8. **Tests** — integration test suite covering milestones 3–6.

Each milestone should be spec-reviewable and independently testable before moving to the next.
