import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { RoleRoute } from '@/components/layout/RoleRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { BookListPage } from '@/features/books/pages/BookListPage'
import { BookDetailPage } from '@/features/books/pages/BookDetailPage'
import { BookFormPage } from '@/features/books/pages/BookFormPage'
import { LoansPage } from '@/features/loans/pages/LoansPage'
import { ReservationsPage } from '@/features/reservations/pages/ReservationsPage'
import { UsersListPage } from '@/features/users/pages/UsersListPage'
import { UserDetailPage } from '@/features/users/pages/UserDetailPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="/books" replace /> },
          { path: 'books', element: <BookListPage /> },
          { path: 'books/:id', element: <BookDetailPage /> },
          { path: 'loans', element: <LoansPage /> },
          { path: 'reservations', element: <ReservationsPage /> },
          { path: 'profile', element: <UserDetailPage /> },
          {
            element: <RoleRoute allow={['LIBRARIAN']} />,
            children: [
              { path: 'books/new', element: <BookFormPage /> },
              { path: 'books/:id/edit', element: <BookFormPage /> },
              { path: 'users', element: <UsersListPage /> },
              { path: 'users/:id', element: <UserDetailPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
