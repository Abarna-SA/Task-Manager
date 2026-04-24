/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', process.env.RENDER_EXTERNAL_URL ?? '']
    }
  }
}

module.exports = nextConfig
