import { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
      allowedOrigins: ["tavaruseere.com", "www.tavaruseere.com", "localhost:3000"],
    },
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "tavaruseere.com" },
      { protocol: "https", hostname: "www.tavaruseere.com" },
    ],
    localPatterns: [{ pathname: "/**" }],
  },
};

export default nextConfig;
