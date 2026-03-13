import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getAllProducts } from '@/sanity/queries'
import { ShopGrid } from '@/components/product/ShopGrid'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ProductCardSkeleton } from '@/components/ui/LoadingSkeleton'
import type { Locale } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'المتجر | فرعون فيت' : 'Shop | Pharaoh Fit',
  }
}

export default async function ShopPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const products = (await getAllProducts(locale)) ?? []

  // Derive unique goal tags for FilterBar options
  const goalTags = Array.from(new Set(
    products.flatMap((p: any) => p.category?.goalTag ? [p.category.goalTag] : [])
  )) as string[]

  const categoryOptions = goalTags.map((tag) => ({
    value: tag,
    label: tag.replace(/-/g, ' '),
  }))

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-xl mx-auto">
      <SectionHeader
        eyebrow={locale === 'ar' ? 'مجموعتنا' : 'Our Range'}
        title={locale === 'ar' ? 'المتجر' : 'The Shop'}
        subtitle={
          locale === 'ar'
            ? 'مكملات غذائية عالية البروتين بلمسة فرعونية'
            : 'High-protein supplements with a pharaonic touch'
        }
        className="mb-10"
      />

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        }
      >
        <ShopGrid products={products} locale={locale} categoryOptions={categoryOptions} />
      </Suspense>
    </main>
  )
}
