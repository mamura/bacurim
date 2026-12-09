import type { NextConfig } from "next";

if (
  process.env.NODE_ENV === "production" &&
  process.env.API_MOCKS_ENABLED === "true"
) {
  throw new Error("API mocks cannot be enabled in production.");
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  allowedDevOrigins: ["bacurim.mamura.test"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
