import { Badge, type BadgeTone } from '@/components/ui/Badge'
import type { CopyStatus } from '@/types/api'

const toneByStatus: Record<CopyStatus, BadgeTone> = {
  AVAILABLE: 'success',
  LOANED: 'neutral',
  RESERVED: 'teal',
  LOST: 'danger',
  MAINTENANCE: 'danger',
}

const labelByStatus: Record<CopyStatus, string> = {
  AVAILABLE: 'Available',
  LOANED: 'Loaned',
  RESERVED: 'Reserved',
  LOST: 'Lost',
  MAINTENANCE: 'Maintenance',
}

export function CopyStatusBadge({ status }: { status: CopyStatus }) {
  return <Badge tone={toneByStatus[status]}>{labelByStatus[status]}</Badge>
}
