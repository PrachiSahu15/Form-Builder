/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['172.16.20.166', '172.16.20.96', 'localhost', '127.0.0.1'],
}

export default nextConfig
