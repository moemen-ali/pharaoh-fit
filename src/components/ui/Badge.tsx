import { cn } from '@/lib/utils'

type Variant = 'gold' | 'dark' | 'success' | 'error'

const variants: Record<Variant, string> = {
  gold:    'bg-gold/12 text-gold border border-gold/25',
  dark:    'bg-surface-3 text-text-secondary',
  success: 'bg-success/15 text-success',
  error:   'bg-error/15 text-error',
}

export function Badge({
  variant = 'gold',
  className,
  children,
}: {
  variant?: Variant
  className?: string
  children: React.ReactNode
}) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wide uppercase',
      variants[variant], className
    )}>
      {children}
    </span>
  )
}
