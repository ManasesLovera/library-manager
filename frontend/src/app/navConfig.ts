import type { Role } from '@/types/api'

export interface NavItem {
  label: string
  to: string
  roles: Role[]
}

/** Final nav list — Reader and Librarian share one shell; items are filtered by the current user's role. */
export const navItems: NavItem[] = [
  { label: 'Browse', to: '/books', roles: ['READER'] },
  { label: 'Books', to: '/books', roles: ['LIBRARIAN'] },
  { label: 'My Loans', to: '/loans', roles: ['READER'] },
  { label: 'Loans', to: '/loans', roles: ['LIBRARIAN'] },
  { label: 'My Reservations', to: '/reservations', roles: ['READER'] },
  { label: 'Reservations', to: '/reservations', roles: ['LIBRARIAN'] },
  { label: 'Users', to: '/users', roles: ['LIBRARIAN'] },
  { label: 'Profile', to: '/profile', roles: ['READER'] },
]

export function navItemsForRole(role: Role): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role))
}
