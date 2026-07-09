import { type ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md bg-teal-tint px-6 py-16 text-center">
      <h3 className="text-h3 text-ink">{title}</h3>
      {description && <p className="max-w-md text-base text-ink-muted">{description}</p>}
      {action}
    </div>
  )
}
