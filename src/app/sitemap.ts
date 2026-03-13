import type { MetadataRoute } from 'next'
import { getAllProducts, getAllBlogPosts } from '@/sanity/queries'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pharaohfit.com'
const locales  = ['en', 'ar'] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ['', '/shop', '/nutrition', '/blog', '/contact', '/where-to-find', '/about', '/order']

  const staticEntries = locales.flatMap((locale) =>
    staticRoutes.map((route) => ({
      url: `${BASE_URL}/${locale}${route}`,
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.8,
    }))
  )

  let productEntries: MetadataRoute.Sitemap = []
  let blogEntries: MetadataRoute.Sitemap = []

  try {
    const [enProducts, enPosts] = await Promise.all([
      getAllProducts('en'),
      getAllBlogPosts('en'),
    ])
    productEntries = locales.flatMap((locale) =>
      (enProducts as any[]).map((p) => ({
        url: `${BASE_URL}/${locale}/shop/${p.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }))
    )
    blogEntries = locales.flatMap((locale) =>
      (enPosts as any[]).map((p) => ({
        url: `${BASE_URL}/${locale}/blog/${p.slug}`,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }))
    )
  } catch {
    // Sanity not configured — return static routes only
  }

  return [...staticEntries, ...productEntries, ...blogEntries]
}
