import Link from 'next/link'
import { cn } from '@/lib/utils'

interface Crumb {
  label: string
  href?: string
}

interface BreadcrumbProps {
  crumbs: Crumb[]
  className?: string
}

export function Breadcrumb({ crumbs, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center gap-2 text-[11px] text-text-muted', className)}>
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <span className="text-border" aria-hidden>›</span>}
          {crumb.href ? (
            <Link href={crumb.href} className="hover:text-gold transition-colors uppercase tracking-wide">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-text-secondary uppercase tracking-wide">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
