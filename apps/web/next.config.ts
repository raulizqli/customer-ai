import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@customer-ai/ui', '@customer-ai/types'],
};

export default nextConfig;
