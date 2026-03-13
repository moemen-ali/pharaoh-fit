'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

interface SortOption {
  value: string
  label: string
}

const DEFAULT_OPTIONS: SortOption[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'protein', label: 'Most Protein' },
  { value: 'calories', label: 'Fewest Calories' },
]

interface SortDropdownProps {
  options?: SortOption[]
  className?: string
}

export function SortDropdown({ options = DEFAULT_OPTIONS, className }: SortDropdownProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()
  const active       = searchParams.get('sort') ?? 'featured'

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString())
    if (e.target.value === 'featured') {
      params.delete('sort')
    } else {
      params.set('sort', e.target.value)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className={cn('relative', className)}>
      <select
        value={active}
        onChange={onChange}
        className="appearance-none bg-surface-2 border border-border text-text-secondary text-[11px] font-body tracking-wide uppercase px-4 py-2 pe-8 rounded-sm focus:outline-none focus:border-gold/40 cursor-pointer"
        aria-label="Sort products"
      >
        {options.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-text-muted text-[10px]">
        ▾
      </span>
    </div>
  )
}
