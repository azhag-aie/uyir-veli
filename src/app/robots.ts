import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azhagu-swe.github.io/uyir-veli'
).replace(/\/+$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'OAI-SearchBot',
          'PerplexityBot',
          'Claude-SearchBot',
          'Applebot',
          '*',
        ],
        allow: '/',
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
