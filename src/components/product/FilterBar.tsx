'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

interface FilterOption {
  value: string
  label: string
}

interface FilterBarProps {
  options: FilterOption[]
  paramKey?: string
  className?: string
}

export function FilterBar({ options, paramKey = 'category', className }: FilterBarProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()
  const active       = searchParams.get(paramKey) ?? 'all'

  function select(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'all') {
      params.delete(paramKey)
    } else {
      params.set(paramKey, value)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  const allOptions: FilterOption[] = [{ value: 'all', label: 'All' }, ...options]

  return (
    <div className={cn('flex flex-wrap gap-2', className)} role="group" aria-label="Filter products">
      {allOptions.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => select(value)}
          className={cn(
            'px-4 py-2 text-[11px] font-body font-semibold tracking-[0.12em] uppercase rounded-full border transition-all duration-200',
            active === value
              ? 'bg-gold text-bg border-gold shadow-[0_0_12px_rgba(201,168,76,0.35)]'
              : 'bg-transparent text-text-secondary border-border hover:border-gold/40 hover:text-text-primary',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
