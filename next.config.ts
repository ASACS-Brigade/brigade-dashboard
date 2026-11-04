import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hostinger packages a traced runtime bundle, so explicitly retain the
  // framework's server dependencies instead of following pnpm symlinks.
  outputFileTracingIncludes: {
    "/*": [
      "./node_modules/@swc/helpers/**/*",
      "./node_modules/react/**/*",
      "./node_modules/react-dom/**/*",
      "./node_modules/scheduler/**/*",
      "./node_modules/tslib/**/*",
    ],
  },
};

export default nextConfig;
