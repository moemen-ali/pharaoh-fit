'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { ProductCard } from './ProductCard'
import { FilterBar } from './FilterBar'
import { SortDropdown } from './SortDropdown'
import { EmptyState } from './EmptyState'
import type { Product } from '@/types'

interface ShopGridProps {
  products: Product[]
  locale: 'en' | 'ar'
  categoryOptions: { value: string; label: string }[]
}

export function ShopGrid({ products, locale, categoryOptions }: ShopGridProps) {
  const searchParams = useSearchParams()
  const category     = searchParams.get('category') ?? 'all'
  const sort         = searchParams.get('sort')     ?? 'featured'

  const filtered = useMemo(() => {
    let list = category === 'all'
      ? products
      : products.filter((p) => p.category?.goalTag === category)

    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'price-asc':  return a.price - b.price
        case 'price-desc': return b.price - a.price
        case 'protein':    return (b.nutrition?.protein ?? 0) - (a.nutrition?.protein ?? 0)
        case 'calories':   return (a.nutrition?.calories ?? 0) - (b.nutrition?.calories ?? 0)
        default:           return (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
      }
    })

    return list
  }, [products, category, sort])

  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <FilterBar options={categoryOptions} className="flex-1" />
        <SortDropdown />
      </div>

      {/* Results count */}
      <p className="text-[11px] text-text-muted mb-4 tracking-wide">
        {filtered.length} product{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          description="No products match your current filters."
          action={{ label: 'Clear filters', href: `/${locale}/shop` }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((p) => (
            <ProductCard key={p._id} product={p} locale={locale} />
          ))}
        </div>
      )}
    </>
  )
}
