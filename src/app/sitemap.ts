import type { MetadataRoute } from 'next';
import { BOOK_CHAPTERS } from '../lib/chapters.ts';

export const dynamic = 'force-static';

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azhagu-swe.github.io/uyir-veli'
).replace(/\/+$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-13');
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
    {
      url: `${siteUrl}/wizard/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/blueprint/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/book/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...BOOK_CHAPTERS.map((ch) => ({
      url: `${siteUrl}/book/${ch.slug}/`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
  ];
}
