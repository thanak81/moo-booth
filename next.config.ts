import type { NextConfig } from "next";

const nextConfig: NextConfig = {
typescript: {
    ignoreBuildErrors: true, // Ignores TS errors during build
  },
};

export default nextConfig;
