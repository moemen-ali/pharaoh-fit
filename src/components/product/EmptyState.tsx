import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

interface EmptyStateProps {
  title?: string
  description?: string
  action?: { label: string; href: string }
  className?: string
}

export function EmptyState({
  title       = 'No Products Found',
  description = 'Try adjusting your filters or check back soon.',
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-20 text-center', className)}>
      <div className="text-6xl text-text-muted mb-4 select-none">𓂀</div>
      <h3 className="font-display text-text-primary text-[22px] mb-2">{title}</h3>
      <p className="text-text-secondary text-[13px] max-w-xs">{description}</p>
      {action && (
        <a href={action.href} className="mt-6">
          <Button variant="secondary" size="sm">{action.label}</Button>
        </a>
      )}
    </div>
  )
}
