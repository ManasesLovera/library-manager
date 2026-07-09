import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'

export function Topbar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const onLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-end gap-4 border-b border-ink-faint bg-white px-6">
      {user && (
        <>
          <span className="text-sm text-ink-muted">
            {user.name} &middot; <span className="text-ink">{user.role}</span>
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={onLogout}>
            Log out
          </Button>
        </>
      )}
    </header>
  )
}
