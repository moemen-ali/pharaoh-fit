import { getRequestConfig } from 'next-intl/server'

const supported = ['en', 'ar'] as const
type Locale = typeof supported[number]

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale: Locale = supported.includes(requested as Locale)
    ? (requested as Locale)
    : 'en'

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  }
})
