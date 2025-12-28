import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  redirects: () => [{
    source: "/",
    destination: '/add',
    statusCode: 308
  }]
};

export default nextConfig;
