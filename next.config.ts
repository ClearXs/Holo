import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */

  output: 'standalone',

  rewrites: async () => {
    return [
      {
        source: '/backend/:path*',
        destination: 'http://localhost:4000/:path*', // Proxy to Backend
      },
    ];
  }
};

export default nextConfig;
