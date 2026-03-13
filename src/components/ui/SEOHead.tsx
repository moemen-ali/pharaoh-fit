import type { Metadata } from 'next'

export function buildMetadata({
  title,
  description,
  ogImage,
  locale,
  slug,
  type = 'website',
}: {
  title: string
  description: string
  ogImage?: string
  locale: string
  slug?: string
  type?: string
}): Metadata {
  const baseUrl = 'https://pharaohfit.com'
  const url = slug ? `${baseUrl}/${locale}/${slug}` : `${baseUrl}/${locale}`
  const altLocale = locale === 'en' ? 'ar' : 'en'
  const altUrl = slug ? `${baseUrl}/${altLocale}/${slug}` : `${baseUrl}/${altLocale}`

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        [locale]: url,
        [altLocale]: altUrl,
        'x-default': `${baseUrl}/en${slug ? `/${slug}` : ''}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      type: type as any,
      images: ogImage ? [ogImage] : [],
    },
  }
}
