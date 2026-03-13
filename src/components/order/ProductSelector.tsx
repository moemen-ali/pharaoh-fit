'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { urlFor } from '@/sanity/client'
import type { Product, Locale } from '@/types'

interface LineItem {
  productId: string
  name:      string
  qty:       number
}

interface ProductSelectorProps {
  products:     Product[]
  locale:       Locale
  initialSlug?: string
  onChange:     (items: LineItem[]) => void
}

export function ProductSelector({ products, locale, initialSlug, onChange }: ProductSelectorProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {}
    if (initialSlug) {
      const match = products.find((p) => p.slug === initialSlug)
      if (match) init[match._id] = 1
    }
    return init
  })

  useEffect(() => {
    const items: LineItem[] = products
      .filter((p) => (quantities[p._id] ?? 0) > 0)
      .map((p) => ({ productId: p._id, name: p.name, qty: quantities[p._id] }))
    onChange(items)
  }, [quantities, products, onChange])

  function setQty(id: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta)
      const updated = { ...prev }
      if (next === 0) delete updated[id]
      else updated[id] = next
      return updated
    })
  }

  const available = products.filter((p) => p.available)

  return (
    <div className="flex flex-col gap-3">
      {available.map((product) => {
        const qty    = quantities[product._id] ?? 0
        const imgUrl = product.images?.[0]
          ? urlFor(product.images[0]).width(80).height(80).url()
          : null

        return (
          <div
            key={product._id}
            className={cn(
              'flex items-center gap-4 p-3 rounded-sm border transition-colors',
              qty > 0 ? 'border-gold/40 bg-gold/5' : 'border-border bg-surface-1',
            )}
          >
            {/* Thumbnail */}
            <div className="w-14 h-14 shrink-0 rounded-sm overflow-hidden bg-surface-2">
              {imgUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-text-muted text-xl">𓆑</div>
              )}
            </div>

            {/* Name & price */}
            <div className="flex-1 min-w-0">
              <p className="font-body text-text-primary text-[14px] truncate">{product.name}</p>
              <p className="text-gold font-mono text-[13px]">{product.price} EGP</p>
            </div>

            {/* Qty stepper */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setQty(product._id, -1)}
                disabled={qty === 0}
                className="w-7 h-7 rounded-full border border-border text-text-secondary hover:border-gold/40 disabled:opacity-30 transition-colors text-sm"
              >
                −
              </button>
              <span className="w-6 text-center font-mono text-[14px] text-text-primary tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(product._id, 1)}
                className="w-7 h-7 rounded-full border border-border text-text-secondary hover:border-gold/40 transition-colors text-sm"
              >
                +
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
