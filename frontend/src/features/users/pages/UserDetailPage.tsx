import { useParams } from 'react-router-dom'
import { useMe } from '@/features/auth/api/useAuth'
import { useUser } from '@/features/users/api/users'
import { RoleBadge } from '@/features/users/components/RoleBadge'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { useAuthStore } from '@/store/authStore'
import { ApiError } from '@/types/api'

/** /profile has no :id param, so it falls back to useMe() rather than re-deriving the current user's own id. */
export function UserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const currentUser = useAuthStore((s) => s.user)

  const byId = useUser(id ?? '')
  const me = useMe()

  const { data: user, isPending, error } = id ? byId : me

  if (isPending) return <PageSpinner />

  if (error instanceof ApiError && error.status === 403) {
    return (
      <EmptyState
        title="Access denied"
        description="You don't have permission to view this profile."
      />
    )
  }

  if (error || !user) {
    return <EmptyState title="User not found" description="This user could not be loaded." />
  }

  const isViewingOtherUser = id !== undefined && currentUser?.role === 'LIBRARIAN' && id !== currentUser.id

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">{id ? 'User Detail' : 'Profile'}</h1>

      <Card className="flex flex-col gap-4 p-6">
        <div>
          <p className="text-small text-ink-muted">Name</p>
          <p className="text-body text-ink">{user.name}</p>
        </div>
        <div>
          <p className="text-small text-ink-muted">Email</p>
          <p className="text-body text-ink">{user.email}</p>
        </div>
        <div>
          <p className="text-small text-ink-muted">Role</p>
          <RoleBadge role={user.role} />
        </div>
        <div>
          <p className="text-small text-ink-muted">Member since</p>
          <p className="text-body text-ink">{new Date(user.createdAt).toLocaleDateString()}</p>
        </div>
      </Card>

      {isViewingOtherUser && (
        <p className="text-small text-ink-muted">
          View this user's loans and reservations from the Loans / Reservations pages.
        </p>
      )}
    </div>
  )
}
