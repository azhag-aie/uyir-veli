import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? `${rawBasePath.replace(/\/+$/, '')}/` : '/';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: basePath,
    name: 'இட்டேரி — உயிர் வேலிகள் (Uyir Veli)',
    short_name: 'இட்டேரி · உயிர் வேலி',
    description:
      'Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine for Tamil Nadu Agroecology.',
    theme_color: '#1B5E20',
    background_color: '#FAF9F6',
    display: 'standalone',
    start_url: basePath,
    scope: basePath,
    icons: [
      {
        src: `${basePath}pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}pwa-maskable-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
