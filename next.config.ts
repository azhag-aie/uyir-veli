import type { NextConfig } from 'next';
import { fileURLToPath } from 'node:url';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      '*.md': {
        loaders: ['./scripts/raw-md-loader.cjs'],
        as: '*.js',
      },
    },
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.md$/,
      use: [fileURLToPath(new URL('./scripts/raw-md-loader.cjs', import.meta.url))],
    });
    return config;
  },
};

export default nextConfig;
