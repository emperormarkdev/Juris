import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Document uploads are capped at 25 MB in the action itself.
      bodySizeLimit: "30mb",
    },
  },
};

export default nextConfig;
