import type { Product, BlogPost } from '@/types'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pharaohfit.com'

export function productJsonLd(product: Product, locale: 'en' | 'ar') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.tagline,
    url: `${BASE_URL}/${locale}/shop/${product.slug}`,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EGP',
      price: product.price,
      availability: product.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    ...(product.nutrition && {
      nutrition: {
        '@type': 'NutritionInformation',
        calories: `${product.nutrition.calories} calories`,
        proteinContent: `${product.nutrition.protein}g`,
        carbohydrateContent: `${product.nutrition.carbs}g`,
        fatContent: `${product.nutrition.fat}g`,
        fiberContent: `${product.nutrition.fiber}g`,
      },
    }),
  }
}

export function blogJsonLd(post: BlogPost, locale: 'en' | 'ar') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    datePublished: post.publishedAt,
    url: `${BASE_URL}/${locale}/blog/${post.slug}`,
    author: post.author?.name
      ? { '@type': 'Person', name: post.author.name }
      : undefined,
    publisher: {
      '@type': 'Organization',
      name: 'Pharaoh Fit',
      url: BASE_URL,
    },
  }
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Pharaoh Fit',
    url: BASE_URL,
    logo: `${BASE_URL}/logo.png`,
    sameAs: [
      'https://instagram.com/pharaohfit',
      'https://facebook.com/pharaohfit',
    ],
  }
}
