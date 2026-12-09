import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: '/',
        destination: '/quantum-safe-overview/all',
        // Temporary (307) so browsers don't cache it and the homepage can change again later.
        permanent: false,
      },
      {
        source: '/overview/all',
        destination: '/erc4337-overview/all',
        permanent: true,
      },
      {
        source: '/overview/all/month',
        destination: '/erc4337-overview/all/month',
        permanent: true,
      },
    ]
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
