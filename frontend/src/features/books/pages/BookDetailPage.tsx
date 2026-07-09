import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useBook, useDeleteBook } from '@/features/books/api/books'
import { useAddCopy } from '@/features/books/api/copies'
import { useReserveBook } from '@/features/books/api/reservations'
import { CopyRow } from '@/features/books/components/CopyRow'
import { CopyStatusBadge } from '@/features/books/components/CopyStatusBadge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAuthStore } from '@/store/authStore'
import { ApiError } from '@/types/api'

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { data: book, isPending, isError } = useBook(id)

  const addCopy = useAddCopy(id ?? '')
  const deleteBook = useDeleteBook()
  const reserveBook = useReserveBook()

  const [confirmDeleteBook, setConfirmDeleteBook] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [reserveMessage, setReserveMessage] = useState<string | null>(null)
  const [reserveError, setReserveError] = useState<string | null>(null)

  if (isPending) return <PageSpinner />
  if (isError || !book) {
    return <EmptyState title="Book not found" description="This book could not be loaded." />
  }

  const isLibrarian = user?.role === 'LIBRARIAN'

  function handleDeleteBook() {
    if (!id) return
    setDeleteError(null)
    deleteBook.mutate(id, {
      onSuccess: () => navigate('/books'),
      onError: (err) => {
        setDeleteError(err instanceof ApiError ? err.message : 'Failed to delete book.')
        setConfirmDeleteBook(false)
      },
    })
  }

  function handleReserve() {
    if (!id) return
    setReserveMessage(null)
    setReserveError(null)
    reserveBook.mutate(id, {
      onSuccess: () => setReserveMessage('Reservation placed successfully.'),
      onError: (err) => {
        setReserveError(err instanceof ApiError ? err.message : 'Failed to place reservation.')
      },
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-h1 text-ink">{book.title}</h1>
          <p className="text-body text-ink-muted">{book.author}</p>
        </div>
        {isLibrarian && (
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={() => navigate(`/books/${book.id}/edit`)}>
              Edit
            </Button>
            <Button type="button" variant="destructive" onClick={() => setConfirmDeleteBook(true)}>
              Delete Book
            </Button>
          </div>
        )}
      </div>

      <Card className="flex flex-col gap-3 p-6">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-small text-ink-muted">ISBN</dt>
            <dd className="text-body text-ink">{book.isbn}</dd>
          </div>
          <div>
            <dt className="text-small text-ink-muted">Published Year</dt>
            <dd className="text-body text-ink">{book.publishedYear ?? 'Unknown'}</dd>
          </div>
          <div>
            <dt className="text-small text-ink-muted">Availability</dt>
            <dd className="text-body text-ink">
              {book.availableCopies} of {book.totalCopies} available
            </dd>
          </div>
        </dl>
        {book.description && (
          <div>
            <dt className="text-small text-ink-muted">Description</dt>
            <dd className="text-body text-ink">{book.description}</dd>
          </div>
        )}
      </Card>

      {deleteError && <p className="text-sm text-danger">{deleteError}</p>}

      {!isLibrarian && (
        <div className="flex flex-col items-start gap-2">
          <Button type="button" onClick={handleReserve} disabled={reserveBook.isPending}>
            Reserve
          </Button>
          {reserveMessage && <p className="text-sm text-success">{reserveMessage}</p>}
          {reserveError && <p className="text-sm text-danger">{reserveError}</p>}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-h2 text-ink">Copies</h2>
          {isLibrarian && (
            <Button type="button" size="sm" onClick={() => addCopy.mutate()} disabled={addCopy.isPending}>
              Add Copy
            </Button>
          )}
        </div>

        {book.copies.length === 0 ? (
          <EmptyState title="No copies yet" description="This book has no copies in the catalog." />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>ID</Th>
                <Th>Status</Th>
                {isLibrarian && <Th>Actions</Th>}
              </Tr>
            </Thead>
            <Tbody>
              {book.copies.map((copy) =>
                isLibrarian ? (
                  <CopyRow key={copy.id} copy={copy} bookId={book.id} />
                ) : (
                  <Tr key={copy.id}>
                    <Td className="font-mono text-xs">{copy.id.slice(0, 8)}</Td>
                    <Td>
                      <CopyStatusBadge status={copy.status} />
                    </Td>
                  </Tr>
                ),
              )}
            </Tbody>
          </Table>
        )}
      </div>

      <ConfirmDialog
        open={confirmDeleteBook}
        title="Delete book"
        description="Are you sure you want to delete this book? This cannot be undone."
        confirmLabel="Delete"
        destructive
        loading={deleteBook.isPending}
        onConfirm={handleDeleteBook}
        onCancel={() => setConfirmDeleteBook(false)}
      />
    </div>
  )
}
