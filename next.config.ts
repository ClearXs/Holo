import type { NextConfig } from 'next';
import { i18n } from './next-i18next.config';

const nextConfig: NextConfig = {
  /* config options here */
  i18n,
  output: 'standalone',
  experimental: {
    turbo: {
      resolveAlias: {
        canvas: './empty-module.ts',
      },
    },
  },
  rewrites: async () => {
    return [
      {
        source: '/backend/:path*',
        destination: 'http://localhost:4000/:path*', // Proxy to Backend
      },
      {
        source: '/services/:path*',
        destination: 'http://localhost:8800/:path*', // Proxy to Backend
      },
    ];
  },
};

export default nextConfig;
