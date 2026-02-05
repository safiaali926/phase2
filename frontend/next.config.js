/** @type {import('next').NextConfig} */
const nextConfig = {
  // App Router is enabled by default in Next.js 13+
  // Allow external images if needed
  images: {
    unoptimized: true, // For development
  },
  // Turbopack configuration for Next.js 16
  turbopack: {},
};

module.exports = nextConfig;