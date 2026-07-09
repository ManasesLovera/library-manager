import { type SelectHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'w-full rounded-sm border border-ink-faint bg-white px-3.5 py-2.5 text-base text-ink',
          'focus:border-teal focus:outline-none focus:ring-4 focus:ring-teal/15',
          'disabled:opacity-50 disabled:pointer-events-none',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    )
  },
)
Select.displayName = 'Select'
