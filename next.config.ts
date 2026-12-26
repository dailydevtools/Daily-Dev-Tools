import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Production is plain files in out/: no functions, so nothing to exceed a usage quota.
  // Redirects live in public/_redirects. Dev keeps middleware.ts for unprefixed URLs.
  output: process.env.NODE_ENV === "production" ? "export" : undefined,
  transpilePackages: ["@dailydevtools/core-utils"],
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
  webpack: (config, { isServer }) => {
    // Fix for curlconverter/web-tree-sitter trying to use fs in browser
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
      };
    }
    return config;
  },
};

export default withNextIntl(nextConfig);

