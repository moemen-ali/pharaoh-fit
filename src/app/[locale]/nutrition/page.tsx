import { notFound } from 'next/navigation'
import { getNutritionComparison } from '@/sanity/queries'
import { NutritionTable } from '@/components/nutrition/NutritionTable'
import { MacroCalculator } from '@/components/nutrition/MacroCalculator'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Locale, NutritionRow } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'مركز التغذية | فرعون فيت' : 'Nutrition Hub | Pharaoh Fit',
    description: locale === 'ar'
      ? 'قارن المنتجات. اعرف ماكروزك. قُد بذكاء.'
      : 'Compare all products. Know your macros. Fuel smart.',
  }
}

export default async function NutritionPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const rows = (await getNutritionComparison()) as NutritionRow[]

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-xl mx-auto">
      <SectionHeader
        eyebrow={locale === 'ar' ? 'تغذية' : 'Nutrition'}
        title={locale === 'ar' ? 'مركز التغذية' : 'Nutrition Hub'}
        subtitle={
          locale === 'ar'
            ? 'قارن المنتجات. اعرف ماكروزك. قُد بذكاء.'
            : 'Compare all products. Know your macros. Fuel smart.'
        }
        className="mb-12"
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-16 items-start">
        {/* Comparison table */}
        <section>
          <h2 className="text-[11px] tracking-[0.25em] uppercase text-gold/60 mb-4">
            {locale === 'ar' ? 'مقارنة المنتجات' : 'Product Comparison'}
          </h2>
          <NutritionTable rows={rows} locale={locale} />
        </section>

        {/* Calculator */}
        <MacroCalculator locale={locale} />
      </div>
    </main>
  )
}
