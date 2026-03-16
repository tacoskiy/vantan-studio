import type { NextConfig } from "next";
import path from "node:path";

const allowedDevOrigins = ["http://localhost:3000"];

if (process.env.AUTH_URL) {
  allowedDevOrigins.push(process.env.AUTH_URL);
}

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd()),
  allowedDevOrigins,
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
