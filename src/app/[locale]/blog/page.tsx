import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAllBlogPosts } from '@/sanity/queries'
import { urlFor } from '@/sanity/client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Badge } from '@/components/ui/Badge'
import type { Locale } from '@/types'

interface Props {
  params: Promise<{ locale: string }>
}

const supported: Locale[] = ['en', 'ar']

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return {
    title: locale === 'ar' ? 'المدونة | فرعون فيت' : 'Blog | Pharaoh Fit',
  }
}

export default async function BlogPage({ params }: Props) {
  const { locale: rawLocale } = await params
  if (!supported.includes(rawLocale as Locale)) notFound()
  const locale = rawLocale as Locale

  const posts = (await getAllBlogPosts(locale)) ?? []

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 md:px-6 max-w-screen-xl mx-auto">
      <SectionHeader
        eyebrow={locale === 'ar' ? 'المحتوى' : 'Content'}
        title={locale === 'ar' ? 'ملفات الفرعون' : 'The Pharaoh Files'}
        className="mb-10"
      />

      {posts.length === 0 ? (
        <p className="text-text-muted text-center py-20">
          {locale === 'ar' ? 'قريباً...' : 'Coming soon...'}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post: any) => {
            const imgUrl = post.coverImage
              ? urlFor(post.coverImage).width(600).height(400).url()
              : null

            return (
              <Link
                key={post._id}
                href={`/${locale}/blog/${post.slug}`}
                className="group flex flex-col bg-surface-1 border border-border rounded-sm overflow-hidden hover:border-gold/30 transition-colors"
              >
                {/* Cover */}
                <div className="aspect-[3/2] bg-surface-2 overflow-hidden">
                  {imgUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgUrl}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted text-4xl">𓂀</div>
                  )}
                </div>

                <div className="flex flex-col flex-1 p-5 gap-3">
                  {post.publishedAt && (
                    <span className="text-[10px] tracking-wide text-text-muted">
                      {new Date(post.publishedAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', {
                        year: 'numeric', month: 'long', day: 'numeric',
                      })}
                    </span>
                  )}

                  <h2 className="font-display text-text-primary text-[18px] leading-snug group-hover:text-gold transition-colors line-clamp-2">
                    {post.title}
                  </h2>

                  {post.author?.name && (
                    <div className="mt-auto flex items-center gap-2">
                      <Badge variant="dark">{post.author.name}</Badge>
                    </div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </main>
  )
}
