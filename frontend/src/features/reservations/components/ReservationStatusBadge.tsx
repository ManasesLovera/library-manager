import { Badge, type BadgeTone } from '@/components/ui/Badge'
import type { ReservationStatus } from '@/types/api'

const toneByStatus: Record<ReservationStatus, BadgeTone> = {
  PENDING: 'teal',
  FULFILLED: 'success',
  CANCELLED: 'neutral',
  EXPIRED: 'neutral',
}

const labelByStatus: Record<ReservationStatus, string> = {
  PENDING: 'Pending',
  FULFILLED: 'Fulfilled',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return <Badge tone={toneByStatus[status]}>{labelByStatus[status]}</Badge>
}
