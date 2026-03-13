import { notFound } from 'next/navigation'
import { productJsonLd } from '@/lib/jsonld'
import { getAllProducts, getProductBySlug } from '@/sanity/queries'
import { ProductGallery } from '@/components/product/ProductGallery'
import { NutritionLabel } from '@/components/product/NutritionLabel'
import { PharaohLoreBlock } from '@/components/product/PharaohLoreBlock'
import { MacroBadge } from '@/components/product/MacroBadge'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { RichText } from '@/components/ui/RichText'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import type { Locale, Product } from '@/types'

interface Props {
  params: Promise<{ locale: string; slug: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateStaticParams() {
  try {
    const [en, ar] = await Promise.all([
      getAllProducts('en') as Promise<Product[]>,
      getAllProducts('ar') as Promise<Product[]>,
    ])
    return [
      ...en.map((p) => ({ locale: 'en', slug: p.slug })),
      ...ar.map((p) => ({ locale: 'ar', slug: p.slug })),
    ]
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props) {
  const { locale: rawLocale, slug } = await params
  const locale = supported.includes(rawLocale as Locale) ? (rawLocale as Locale) : 'en'
  const product = await getProductBySlug(slug, locale) as Product | null
  if (!product) return {}
  return {
    title: product.seo?.metaTitle ?? `${product.name} | Pharaoh Fit`,
    description: product.seo?.metaDescription,
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const product = await getProductBySlug(slug, locale) as Product | null
  if (!product) notFound()

  // Fetch related products (same category, excluding self)
  const allProducts = (await getAllProducts(locale)) as Product[]
  const related = allProducts
    .filter((p) => p._id !== product._id && p.category?.goalTag === product.category?.goalTag)
    .slice(0, 6)

  const macros = product.nutrition

  const ld = productJsonLd(product, locale)

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <Breadcrumb
        crumbs={[
          { label: locale === 'ar' ? 'الرئيسية' : 'Home', href: `/${locale}` },
          { label: locale === 'ar' ? 'المتجر' : 'Shop', href: `/${locale}/shop` },
          { label: product.name },
        ]}
        className="mb-8"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <ProductGallery images={product.images ?? []} productName={product.name} />

        {/* Info */}
        <div className="flex flex-col gap-6">
          {product.category && (
            <Badge variant="dark">{product.category.goalTag}</Badge>
          )}

          <div>
            <h1 className="font-display text-text-primary text-[36px] md:text-[46px] leading-tight">
              {product.name}
            </h1>
            {product.tagline && (
              <p className="text-text-secondary text-[15px] mt-2 italic">{product.tagline}</p>
            )}
          </div>

          {/* Macros strip */}
          {macros && (
            <div className="flex gap-6 py-4 border-y border-border">
              <MacroBadge label={locale === 'ar' ? 'بروتين' : 'Protein'}  value={macros.protein} />
              <MacroBadge label={locale === 'ar' ? 'كربوهيدرات' : 'Carbs'} value={macros.carbs} />
              <MacroBadge label={locale === 'ar' ? 'دهون' : 'Fat'}         value={macros.fat} />
              <MacroBadge label={locale === 'ar' ? 'سعرة' : 'kcal'}        value={macros.calories} unit="" />
            </div>
          )}

          {/* Price + CTA */}
          <div className="flex items-center gap-6">
            <span className="font-mono text-gold text-[32px] font-semibold">
              {product.price} EGP
            </span>
            {product.available ? (
              <a href={`/${locale}/order?product=${product.slug}`}>
                <Button size="lg">
                  {locale === 'ar' ? 'اطلب الآن' : 'Order Now'}
                </Button>
              </a>
            ) : (
              <Button size="lg" disabled>
                {locale === 'ar' ? 'غير متوفر' : 'Out of Stock'}
              </Button>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <h2 className="text-[11px] tracking-[0.25em] uppercase text-gold/60 mb-3">
                {locale === 'ar' ? 'الوصف' : 'About this product'}
              </h2>
              <RichText value={product.description} />
            </div>
          )}
        </div>
      </div>

      {/* Pharaoh Lore */}
      {product.pharaohLore && (
        <PharaohLoreBlock content={product.pharaohLore} className="mt-12" />
      )}

      {/* Full Nutrition */}
      {macros && (
        <section className="mt-12">
          <h2 className="text-[11px] tracking-[0.3em] uppercase text-gold/60 mb-4">
            {locale === 'ar' ? 'القيمة الغذائية' : 'Full Nutrition Facts'}
          </h2>
          <NutritionLabel nutrition={macros} locale={locale} />
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <RelatedProducts
          products={related}
          locale={locale}
          title={locale === 'ar' ? 'قد يعجبك أيضاً' : 'You May Also Like'}
        />
      )}
    </main>
  )
}
