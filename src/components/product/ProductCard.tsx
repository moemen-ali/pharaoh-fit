'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'
import { urlFor } from '@/sanity/client'
import { Badge } from '@/components/ui/Badge'
import { MacroBadge } from './MacroBadge'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
  locale: 'en' | 'ar'
  className?: string
}

export function ProductCard({ product, locale, className }: ProductCardProps) {
  const image = product.images?.[0]
  const imgUrl = image ? urlFor(image).width(600).height(600).url() : null
  const macros = product.nutrition

  return (
    <Link
      href={`/${locale}/shop/${product.slug}`}
      className={cn(
        'group flex flex-col bg-surface-1 border border-border rounded-sm overflow-hidden',
        'hover:border-gold/40 transition-colors duration-300',
        !product.available && 'opacity-60',
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-square bg-surface-2 overflow-hidden">
        {imgUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgUrl}
            alt={image?.alt ?? product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-text-muted text-4xl">
            𓆑
          </div>
        )}

        {product.featured && (
          <div className="absolute top-2 start-2">
            <Badge variant="gold">Featured</Badge>
          </div>
        )}
        {!product.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg/60">
            <span className="text-[11px] tracking-[0.2em] uppercase text-text-muted font-body">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {product.category && (
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold/70">
            {product.category.goalTag}
          </span>
        )}

        <div>
          <h3 className="font-display text-text-primary text-[16px] leading-snug group-hover:text-gold transition-colors">
            {product.name}
          </h3>
          {product.tagline && (
            <p className="text-[12px] text-text-secondary mt-1 line-clamp-2">{product.tagline}</p>
          )}
        </div>

        {macros && (
          <div className="flex gap-4 py-2 border-y border-border/40">
            <MacroBadge label="Protein" value={macros.protein} />
            <MacroBadge label="Carbs"   value={macros.carbs} />
            <MacroBadge label="Fat"     value={macros.fat} />
            <MacroBadge label="kcal"    value={macros.calories} unit="" />
          </div>
        )}

        <div className="flex items-center justify-between mt-auto">
          <span className="font-mono text-gold font-semibold text-[18px]">
            {product.price} EGP
          </span>
          <span className="text-[10px] tracking-[0.15em] uppercase text-gold/60 group-hover:text-gold transition-colors">
            View →
          </span>
        </div>
      </div>
    </Link>
  )
}
