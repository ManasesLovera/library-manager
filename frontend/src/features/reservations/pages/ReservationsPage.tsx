import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCancelReservation, useReservations } from '@/features/reservations/api/reservations'
import { ReservationStatusBadge } from '@/features/reservations/components/ReservationStatusBadge'
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAuthStore } from '@/store/authStore'
import type { ReservationWithBook } from '@/types/api'

const LIMIT = 20

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function ReservationsPage() {
  const user = useAuthStore((s) => s.user)
  const isLibrarian = user?.role === 'LIBRARIAN'
  const [page, setPage] = useState(1)
  const [cancelTarget, setCancelTarget] = useState<ReservationWithBook | null>(null)

  const { data, isPending, isError } = useReservations({ page, limit: LIMIT })
  const cancelReservation = useCancelReservation()

  const canCancel = (reservation: ReservationWithBook) =>
    reservation.status === 'PENDING' && (isLibrarian || reservation.userId === user?.id)

  const handleConfirmCancel = () => {
    if (!cancelTarget) return
    cancelReservation.mutate(cancelTarget.id, {
      onSettled: () => setCancelTarget(null),
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">{isLibrarian ? 'Reservations' : 'My Reservations'}</h1>

      {isPending && <PageSpinner />}

      {isError && (
        <EmptyState
          title="Something went wrong"
          description="Could not load reservations. Please try again."
        />
      )}

      {data && data.items.length === 0 && (
        <EmptyState
          title={isLibrarian ? 'No reservations yet.' : 'You have no reservations yet.'}
          description={isLibrarian ? undefined : 'Browse the catalog to reserve a book.'}
          action={
            !isLibrarian && (
              <Link to="/books">
                <Button type="button">Browse books</Button>
              </Link>
            )
          }
        />
      )}

      {data && data.items.length > 0 && (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Book</Th>
                <Th>Reserved</Th>
                <Th>Expires</Th>
                <Th>Status</Th>
                <Th />
              </Tr>
            </Thead>
            <Tbody>
              {data.items.map((reservation) => (
                <Tr key={reservation.id}>
                  <Td>
                    <div className="font-bold text-ink">{reservation.book.title}</div>
                    <div className="text-ink-muted">{reservation.book.author}</div>
                  </Td>
                  <Td>{formatDate(reservation.reservedAt)}</Td>
                  <Td>{formatDate(reservation.expiresAt)}</Td>
                  <Td>
                    <ReservationStatusBadge status={reservation.status} />
                  </Td>
                  <Td>
                    {canCancel(reservation) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setCancelTarget(reservation)}
                      >
                        Cancel
                      </Button>
                    )}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={data.page} limit={data.limit} total={data.total} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel reservation?"
        description={
          cancelTarget
            ? `This will cancel the reservation for "${cancelTarget.book.title}".`
            : undefined
        }
        confirmLabel="Cancel reservation"
        destructive
        loading={cancelReservation.isPending}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  )
}
