import { notFound } from 'next/navigation'
import { blogJsonLd } from '@/lib/jsonld'
import { getAllBlogPosts, getBlogPostBySlug } from '@/sanity/queries'
import { urlFor } from '@/sanity/client'
import { RichText } from '@/components/ui/RichText'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ProductCard } from '@/components/product/ProductCard'
import type { Locale, BlogPost } from '@/types'

interface Props {
  params: Promise<{ locale: string; slug: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateStaticParams() {
  try {
    const [en, ar] = await Promise.all([
      getAllBlogPosts('en') as Promise<BlogPost[]>,
      getAllBlogPosts('ar') as Promise<BlogPost[]>,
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
  const post = await getBlogPostBySlug(slug, locale) as BlogPost | null
  if (!post) return {}
  return {
    title: post.seo?.metaTitle ?? `${post.title} | Pharaoh Fit`,
    description: post.seo?.metaDescription,
  }
}

export default async function BlogArticlePage({ params }: Props) {
  const { locale: rawLocale, slug } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const post = await getBlogPostBySlug(slug, locale) as BlogPost | null
  if (!post) notFound()

  const coverUrl = post.coverImage
    ? urlFor(post.coverImage).width(1200).height(630).url()
    : null

  const ld = blogJsonLd(post, locale)

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-lg mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <Breadcrumb
        crumbs={[
          { label: locale === 'ar' ? 'الرئيسية' : 'Home', href: `/${locale}` },
          { label: locale === 'ar' ? 'المدونة' : 'Blog', href: `/${locale}/blog` },
          { label: post.title },
        ]}
        className="mb-8"
      />

      {/* Cover */}
      {coverUrl && (
        <div className="aspect-[2/1] rounded-sm overflow-hidden mb-10 bg-surface-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverUrl} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        {post.publishedAt && (
          <time className="text-[11px] text-text-muted tracking-wide">
            {new Date(post.publishedAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </time>
        )}
        {post.author?.name && (
          <span className="text-[11px] tracking-wide text-gold/70">by {post.author.name}</span>
        )}
      </div>

      <h1 className="font-display text-text-primary leading-tight mb-8"
          style={{ fontSize: 'clamp(28px, 5vw, 56px)' }}>
        {post.title}
      </h1>

      {/* Body */}
      {post.body && <RichText value={post.body} />}

      {/* Related products */}
      {post.relatedProducts && post.relatedProducts.length > 0 && (
        <section className="mt-16 pt-8 border-t border-border">
          <p className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-6">
            {locale === 'ar' ? 'منتجات ذكرت في المقال' : 'Products Mentioned'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {post.relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
