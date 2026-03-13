import { withNextIntl } from 'next-intl/plugin'

const nextConfig = withNextIntl('./src/i18n.ts')({
  images: {
    remotePatterns: [{ hostname: 'cdn.sanity.io' }],
  },
})

export default nextConfig
