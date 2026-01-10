import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'example.com',
      },
      {
        protocol: 'https',
        hostname: '*.example.com',
      },
      // Add more domains as needed
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
