import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Product photos uploaded through the admin are stored in Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    serverActions: {
      // Photos are resized in the browser before upload; this leaves headroom under Vercel's 4.5 MB limit.
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
