import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { NutritionRow, Locale } from '@/types'

interface NutritionTableProps {
  rows:   NutritionRow[]
  locale: Locale
}

const headers = {
  en: { product: 'Product', price: 'Price', protein: 'Protein', carbs: 'Carbs', fat: 'Fat', fiber: 'Fiber', kcal: 'kcal' },
  ar: { product: 'المنتج', price: 'السعر', protein: 'بروتين', carbs: 'كربوهيدرات', fat: 'دهون', fiber: 'ألياف', kcal: 'سعرة' },
}

export function NutritionTable({ rows, locale }: NutritionTableProps) {
  const h = headers[locale]

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px] border-collapse">
        <thead>
          <tr className="border-b border-border">
            {[h.product, h.protein, h.carbs, h.fat, h.fiber, h.kcal, h.price].map((col) => (
              <th key={col} className="text-start text-[10px] uppercase tracking-widest text-text-muted font-body py-3 pe-6 whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.slug} className="border-b border-border/40 hover:bg-surface-1 transition-colors">
              <td className="py-3 pe-6">
                <Link href={`/${locale}/shop/${row.slug}`} className="text-text-primary hover:text-gold transition-colors font-body">
                  {row.name[locale]}
                </Link>
              </td>
              <MacroCell value={row.nutrition.protein} highlight />
              <MacroCell value={row.nutrition.carbs} />
              <MacroCell value={row.nutrition.fat} />
              <MacroCell value={row.nutrition.fiber} />
              <td className="py-3 pe-6 font-mono text-text-secondary tabular-nums">{row.nutrition.calories}</td>
              <td className="py-3 pe-6 font-mono text-gold tabular-nums">{row.price} EGP</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MacroCell({ value, highlight }: { value: number; highlight?: boolean }) {
  return (
    <td className={cn(
      'py-3 pe-6 font-mono tabular-nums',
      highlight ? 'text-gold font-semibold' : 'text-text-secondary',
    )}>
      {value}g
    </td>
  )
}
