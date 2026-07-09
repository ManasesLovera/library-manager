import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { Pagination } from '@/components/ui/Pagination'
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table'
import { useAuthStore } from '@/store/authStore'
import { useLoans, useReturnLoan } from '../api/loans'
import { LoanStatusBadge } from '../components/LoanStatusBadge'
import { CreateLoanModal } from '../components/CreateLoanModal'
import type { LoanWithCopy } from '@/types/api'

const LIMIT = 20

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString()
}

export function LoansPage() {
  const role = useAuthStore((s) => s.user?.role)
  const isLibrarian = role === 'LIBRARIAN'
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)

  const loansQuery = useLoans({ page, limit: LIMIT })
  const returnLoan = useReturnLoan()

  const items = loansQuery.data?.items ?? []
  const total = loansQuery.data?.total ?? 0

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 text-ink">{isLibrarian ? 'Loans' : 'My Loans'}</h1>
        {isLibrarian && <Button onClick={() => setCreateOpen(true)}>New Loan</Button>}
      </div>

      {loansQuery.isLoading ? (
        <PageSpinner />
      ) : items.length === 0 ? (
        <EmptyState
          title={isLibrarian ? 'No loans recorded yet.' : 'You have no loans yet.'}
        />
      ) : (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Book</Th>
                <Th>Copy</Th>
                <Th>Loaned</Th>
                <Th>Due</Th>
                <Th>Returned</Th>
                <Th>Status</Th>
                {isLibrarian && <Th>Actions</Th>}
              </Tr>
            </Thead>
            <Tbody>
              {items.map((loan: LoanWithCopy) => (
                <Tr key={loan.id}>
                  <Td>
                    <span className="font-bold text-ink">{loan.copy.book.title}</span>{' '}
                    <span className="text-ink-muted">by {loan.copy.book.author}</span>
                  </Td>
                  <Td>{loan.copy.id.slice(0, 8)}</Td>
                  <Td>{formatDate(loan.loanedAt)}</Td>
                  <Td>{formatDate(loan.dueAt)}</Td>
                  <Td>{formatDate(loan.returnedAt)}</Td>
                  <Td>
                    <LoanStatusBadge loan={loan} />
                  </Td>
                  {isLibrarian && (
                    <Td>
                      {!loan.returnedAt && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={returnLoan.isPending}
                          onClick={() => returnLoan.mutate(loan.id)}
                        >
                          Return
                        </Button>
                      )}
                    </Td>
                  )}
                </Tr>
              ))}
            </Tbody>
          </Table>

          <Pagination page={page} limit={LIMIT} total={total} onPageChange={setPage} />
        </>
      )}

      {isLibrarian && (
        <CreateLoanModal open={createOpen} onClose={() => setCreateOpen(false)} />
      )}
    </div>
  )
}
