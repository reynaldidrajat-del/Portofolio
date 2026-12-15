import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Keep the workspace root inside this project. The parent directory
    // (C:\laragon\www) has its own package-lock.json, which otherwise makes
    // Next guess a wider root and emit a warning on every start.
    root: process.cwd(),
  },
};

export default nextConfig;
