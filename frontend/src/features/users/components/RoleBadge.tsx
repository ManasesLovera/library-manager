import { Badge } from '@/components/ui/Badge'
import type { Role } from '@/types/api'

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={role === 'LIBRARIAN' ? 'teal' : 'neutral'}>{role}</Badge>
}
