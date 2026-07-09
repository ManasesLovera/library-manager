// Central type reference for the backend API (backend/src). Feature modules
// import from here — do not redefine these shapes locally.

export type Role = 'READER' | 'LIBRARIAN'

export type CopyStatus = 'AVAILABLE' | 'LOANED' | 'RESERVED' | 'LOST' | 'MAINTENANCE'

export type ReservationStatus = 'PENDING' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}

export interface Book {
  id: string
  title: string
  author: string
  isbn: string
  description: string | null
  publishedYear: number | null
  createdAt: string
  updatedAt: string
}

/** Shape returned by GET /books (list) — includes a copy count, not the copies themselves. */
export interface BookListItem extends Book {
  _count: { copies: number }
}

/** Shape returned by GET /books/:id — includes full copies and derived availability. */
export interface BookDetail extends Book {
  copies: Copy[]
  availableCopies: number
  totalCopies: number
}

export interface Copy {
  id: string
  bookId: string
  status: CopyStatus
  createdAt: string
  updatedAt: string
}

export interface Loan {
  id: string
  copyId: string
  userId: string
  loanedAt: string
  dueAt: string
  returnedAt: string | null
  createdAt: string
  updatedAt: string
}

/** GET /loans includes the copy and its book; POST /loans response does NOT — refetch the list after creating. */
export interface LoanWithCopy extends Loan {
  copy: Copy & { book: Book }
}

export interface Reservation {
  id: string
  bookId: string
  userId: string
  status: ReservationStatus
  reservedAt: string
  expiresAt: string
  createdAt: string
  updatedAt: string
}

/** GET /reservations includes the book. */
export interface ReservationWithBook extends Reservation {
  book: Book
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export class ApiError extends Error {
  code: string
  status: number
  details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}
