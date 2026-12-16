import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Serve /public images directly — Next optimizer returns 400 behind this
    // nginx reverse proxy ("received null" for local JPEGs).
    unoptimized: true,
    remotePatterns: [],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
