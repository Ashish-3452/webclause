/** @type {import('next').NextConfig} */
const nextConfig = {
  // Turbopack को डिसेबल करें — Webpack का उपयोग करें
  experimental: {
    turbo: false,
  },
};

export default nextConfig;