/** @type {import('next').NextConfig} */
const nextConfig = {
  // 2026: standalone output — produces self-contained server bundle for Docker
  // Eliminates 200MB+ of build tooling from production image (~140MB final)
  output: 'standalone',

  // Share-card fonts are read from disk at request time. File tracing finds
  // them for /api/og but missed the product opengraph-image route, so list
  // them for every route that renders a card.
  outputFileTracingIncludes: {
    '/api/og': ['./assets/fonts/**'],
    // A wildcard, not [slug]: brackets would be read as a glob character class.
    '/shop/*/opengraph-image*': ['./assets/fonts/**'],
  },

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'hyperfocus-mode.teemill.com' },
      { protocol: 'https', hostname: 'teemill.com' },
      { protocol: 'https', hostname: 'images.podos.io' }, // Teemill product image CDN
    ],
  },
  experimental: {
    // Product image uploads run through a Server Action; the default 1MB
    // body cap would reject real photos, so allow up to a few MB.
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
}

module.exports = nextConfig
