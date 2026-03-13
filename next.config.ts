import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n.ts')

const nextConfig = withNextIntl({
  images: {
    remotePatterns: [{ hostname: 'cdn.sanity.io' }],
  },
})

export default nextConfig
