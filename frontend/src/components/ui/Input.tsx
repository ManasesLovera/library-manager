import { type InputHTMLAttributes, type LabelHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full rounded-sm border border-ink-faint bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted',
          'focus:border-teal focus:outline-none focus:ring-4 focus:ring-teal/15',
          'disabled:opacity-50 disabled:pointer-events-none',
          className,
        )}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('mb-1.5 block text-sm font-bold text-ink', className)} {...props} />
}

export function FieldError({ children }: { children?: string }) {
  if (!children) return null
  return <p className="mt-1.5 text-sm text-danger">{children}</p>
}
