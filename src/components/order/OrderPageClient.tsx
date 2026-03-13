'use client'

import { useState, useCallback } from 'react'
import { ProductSelector } from './ProductSelector'
import { OrderForm } from './OrderForm'
import type { Product, Locale } from '@/types'

interface LineItem {
  productId: string
  name:      string
  qty:       number
}

interface OrderPageClientProps {
  products:     Product[]
  locale:       Locale
  initialSlug?: string
}

export function OrderPageClient({ products, locale, initialSlug }: OrderPageClientProps) {
  const [items, setItems] = useState<LineItem[]>([])

  const totalQty   = items.reduce((s, i) => s + i.qty, 0)
  const totalPrice = items.reduce((s, i) => {
    const p = products.find((x) => x._id === i.productId)
    return s + (p?.price ?? 0) * i.qty
  }, 0)

  const handleChange = useCallback((updated: LineItem[]) => setItems(updated), [])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Product selector */}
      <div>
        <h2 className="text-[11px] tracking-[0.25em] uppercase text-gold/60 mb-4">
          {locale === 'ar' ? 'اختر المنتجات' : 'Select Products'}
        </h2>
        <ProductSelector
          products={products}
          locale={locale}
          initialSlug={initialSlug}
          onChange={handleChange}
        />

        {totalQty > 0 && (
          <div className="mt-4 p-4 border border-gold/20 bg-gold/5 rounded-sm flex justify-between items-center">
            <span className="text-text-secondary text-[13px]">
              {totalQty} item{totalQty !== 1 ? 's' : ''}
            </span>
            <span className="font-mono text-gold text-[18px] font-semibold">
              {totalPrice} EGP
            </span>
          </div>
        )}
      </div>

      {/* Order form */}
      <div>
        <h2 className="text-[11px] tracking-[0.25em] uppercase text-gold/60 mb-4">
          {locale === 'ar' ? 'تفاصيل الطلب' : 'Your Details'}
        </h2>
        <OrderForm items={items} locale={locale} />
      </div>
    </div>
  )
}
