import { Badge } from '@/components/ui/Badge'
import type { Loan } from '@/types/api'

export function loanStatus(loan: Pick<Loan, 'returnedAt' | 'dueAt'>): 'Returned' | 'Overdue' | 'Active' {
  if (loan.returnedAt) return 'Returned'
  if (new Date(loan.dueAt).getTime() < Date.now()) return 'Overdue'
  return 'Active'
}

export function LoanStatusBadge({ loan }: { loan: Pick<Loan, 'returnedAt' | 'dueAt'> }) {
  const status = loanStatus(loan)
  const tone = status === 'Returned' ? 'success' : status === 'Overdue' ? 'danger' : 'teal'
  return <Badge tone={tone}>{status}</Badge>
}
