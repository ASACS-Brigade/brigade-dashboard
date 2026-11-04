import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hostinger packages a traced runtime bundle, so explicitly retain helpers
  // that Next.js loads from its server runtime.
  outputFileTracingIncludes: {
    "/*": ["./node_modules/@swc/helpers/**/*", "./node_modules/tslib/**/*"],
  },
};

export default nextConfig;
