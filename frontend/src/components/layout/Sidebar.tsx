import { NavLink } from 'react-router-dom'
import { navItemsForRole } from '@/app/navConfig'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/cn'

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  if (!user) return null

  const items = navItemsForRole(user.role)

  return (
    <aside className="flex w-[260px] shrink-0 flex-col gap-6 border-r border-ink-faint bg-white px-4 py-6">
      <div className="px-2 font-wordmark text-2xl font-light text-ink">library manager</div>
      <nav className="flex flex-col gap-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'rounded-sm px-3 py-2 text-base font-medium text-ink transition-colors duration-150 ease-out',
                isActive ? 'bg-teal-tint text-teal-dark' : 'hover:bg-teal-tint/60',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
