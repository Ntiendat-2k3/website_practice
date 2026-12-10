import type { NextConfig } from 'next';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const localEnv = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(localEnv)) process.loadEnvFile(localEnv);

const config: NextConfig = {
  transpilePackages: ['@starter/ui', '@starter/shared'],
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../../', import.meta.url)),
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizePackageImports: ['antd', 'lucide-react', '@starter/ui'],
  },
};

export default config;
