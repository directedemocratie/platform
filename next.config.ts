import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/:code/:article.md",
        destination: "/api/markdown/:code/:article",
      },
    ];
  },
};

export default nextConfig;
