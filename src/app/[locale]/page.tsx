import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getFeaturedProducts } from '@/sanity/queries'
import { ProductCard } from '@/components/product/ProductCard'
import { PharaohPattern } from '@/components/ui/PharaohPattern'
import { Button } from '@/components/ui/Button'
import type { Locale, Product } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar'
      ? 'فرعون فيت | مكملات غذائية عالية البروتين'
      : 'Pharaoh Fit | High-Protein Egyptian Snacks',
    description: locale === 'ar'
      ? 'مكملات غذائية مصرية بلمسة فرعونية — بروتين عالٍ، طعم أصيل'
      : 'Egyptian high-protein supplements with a pharaonic touch',
  }
}

export default async function HomePage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const featured = (await getFeaturedProducts(locale)) as Product[]

  const copy = {
    en: {
      heroEyebrow: 'Born in Egypt',
      heroTitle:   'Fuel Like a Pharaoh',
      heroBody:    'High-protein snacks rooted in Egyptian heritage. No compromises on taste or gains.',
      heroCtaShop: 'Shop Now',
      heroCtaNutr: 'See Nutrition',
      featuredEyebrow: 'Top Picks',
      featuredTitle:   'Featured Products',
      missionEyebrow:  'Our Mission',
      missionTitle:    'Protein That Tells a Story',
      missionBody:     'Every product carries the spirit of the pharaohs — strength, discipline, and heritage. We source only the finest ingredients to help you build the body of a king.',
      ctaLabel:        'Explore the Full Range',
    },
    ar: {
      heroEyebrow: 'صُنع في مصر',
      heroTitle:   'تغذَّ كالفرعون',
      heroBody:    'وجبات عالية البروتين جذورها من الحضارة المصرية. لا تنازل عن الطعم أو النتائج.',
      heroCtaShop: 'تسوق الآن',
      heroCtaNutr: 'اعرف ماكروزك',
      featuredEyebrow: 'الأبرز',
      featuredTitle:   'منتجات مختارة',
      missionEyebrow:  'رسالتنا',
      missionTitle:    'بروتين يحكي قصة',
      missionBody:     'كل منتج يحمل روح الفراعنة — القوة والانضباط والهوية. نختار أجود المكونات لتبني جسد الملوك.',
      ctaLabel:        'استعرض كل المنتجات',
    },
  }[locale]

  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 pt-20 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-radial from-gold/5 via-transparent to-transparent pointer-events-none" aria-hidden />

        <p className="text-[10px] tracking-[0.4em] uppercase text-gold font-body mb-6">
          {copy.heroEyebrow}
        </p>

        <h1 className="font-display font-bold text-text-primary leading-tight mb-6"
            style={{ fontSize: 'clamp(40px, 8vw, 96px)' }}>
          {copy.heroTitle}
        </h1>

        <p className="text-text-secondary text-[16px] max-w-lg mb-10 leading-relaxed">
          {copy.heroBody}
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <Link href={`/${locale}/shop`}>
            <Button size="lg">{copy.heroCtaShop}</Button>
          </Link>
          <Link href={`/${locale}/nutrition`}>
            <Button variant="secondary" size="lg">{copy.heroCtaNutr}</Button>
          </Link>
        </div>

        <PharaohPattern className="mt-16 w-48" />
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="px-4 md:px-6 py-20 max-w-screen-xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-gold font-semibold mb-2">
                {copy.featuredEyebrow}
              </p>
              <h2 className="font-display text-text-primary" style={{ fontSize: 'clamp(22px, 3vw, 36px)' }}>
                {copy.featuredTitle}
              </h2>
            </div>
            <Link href={`/${locale}/shop`} className="text-[11px] tracking-wide uppercase text-gold/60 hover:text-gold transition-colors hidden sm:block">
              {copy.ctaLabel} →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} locale={locale} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link href={`/${locale}/shop`}>
              <Button variant="ghost">{copy.ctaLabel} →</Button>
            </Link>
          </div>
        </section>
      )}

      {/* Mission block */}
      <section className="px-4 md:px-6 py-20 bg-surface-1">
        <div className="max-w-screen-lg mx-auto">
          <PharaohPattern className="mb-10" />
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[10px] tracking-[0.3em] uppercase text-gold font-semibold mb-4">
              {copy.missionEyebrow}
            </p>
            <h2 className="font-display text-text-primary mb-6" style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>
              {copy.missionTitle}
            </h2>
            <p className="text-text-secondary text-[16px] leading-relaxed">{copy.missionBody}</p>
          </div>
          <PharaohPattern className="mt-10" />
        </div>
      </section>
    </main>
  )
}
