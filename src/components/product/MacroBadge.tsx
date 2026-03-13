import { cn } from '@/lib/utils'

interface MacroBadgeProps {
  label: string
  value: number
  unit?: string
  className?: string
}

export function MacroBadge({ label, value, unit = 'g', className }: MacroBadgeProps) {
  return (
    <div className={cn('flex flex-col items-center gap-0.5', className)}>
      <span className="text-[15px] font-bold font-mono text-gold tabular-nums">
        {value}{unit}
      </span>
      <span className="text-[10px] uppercase tracking-widest text-text-muted font-body">{label}</span>
    </div>
  )
}
