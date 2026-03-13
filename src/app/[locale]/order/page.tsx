import { notFound } from 'next/navigation'
import { getAllProducts } from '@/sanity/queries'
import { OrderPageClient } from '@/components/order/OrderPageClient'
import { SectionHeader } from '@/components/ui/SectionHeader'
import type { Locale } from '@/types'

interface Props {
  params:      Promise<{ locale: string }>
  searchParams: Promise<{ product?: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'اطلب الآن | فرعون فيت' : 'Order Now | Pharaoh Fit',
  }
}

export default async function OrderPage({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const { product: initialSlug } = await searchParams
  const products = (await getAllProducts(locale)) ?? []

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-xl mx-auto">
      <SectionHeader
        eyebrow={locale === 'ar' ? 'الطلبات' : 'Orders'}
        title={locale === 'ar' ? 'اطلب الآن' : 'Place Your Order'}
        subtitle={
          locale === 'ar'
            ? 'سنتواصل معك عبر واتساب خلال 24 ساعة'
            : "We'll confirm via WhatsApp within 24 hours"
        }
        className="mb-12"
      />

      <OrderPageClient products={products} locale={locale} initialSlug={initialSlug} />
    </main>
  )
}
