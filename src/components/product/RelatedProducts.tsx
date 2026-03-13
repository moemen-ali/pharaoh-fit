import { ProductCard } from './ProductCard'
import type { Product } from '@/types'

interface RelatedProductsProps {
  products: Product[]
  locale: 'en' | 'ar'
  title?: string
}

export function RelatedProducts({ products, locale, title = 'You May Also Like' }: RelatedProductsProps) {
  if (!products.length) return null

  return (
    <section className="mt-16">
      <div className="flex items-center gap-4 mb-6">
        <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60">Related</span>
        <div className="flex-1 h-px bg-border" />
        <h2 className="font-display text-text-primary text-[22px]">{title}</h2>
        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-track-surface-1 scrollbar-thumb-border">
        {products.map((p) => (
          <ProductCard
            key={p._id}
            product={p}
            locale={locale}
            className="shrink-0 w-64 snap-start"
          />
        ))}
      </div>
    </section>
  )
}
