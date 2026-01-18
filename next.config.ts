import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Suppress middleware deprecation warning until Clerk updates their SDK
  experimental: {
    suppressMiddlewareDeprecation: true,
  },
};

export default nextConfig;
