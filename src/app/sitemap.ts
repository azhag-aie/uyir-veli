import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azhagu-swe.github.io/uyir-veli'
).replace(/\/+$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-12');
  return [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates: {
        languages: {
          ta: `${siteUrl}/`,
          en: `${siteUrl}/?lang=en`,
        },
      },
    },
  ];
}
