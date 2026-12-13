import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { I18nProvider } from '../i18n/I18nContext.tsx';
import { ThemeProvider } from '../theme/ThemeContext.tsx';
import { SwRegister } from '../ui/components/SwRegister.tsx';
import './globals.css';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';
const scriptSrc =
  process.env.NODE_ENV === 'production'
    ? "'self' 'unsafe-inline'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azhagu-swe.github.io/uyir-veli'
).replace(/\/+$/, '');

const jsonLdGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: 'உயிர் வேலி (Uyir Veli)',
      inLanguage: ['ta', 'en'],
      description:
        'Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine for Tamil Nadu Agroecology.',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/?thinai={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Book',
      '@id': `${siteUrl}/#book`,
      name: 'உயிர் வேலி (Uyir Veli): Ainthinai Bio-Fencing Field Manual',
      inLanguage: ['ta', 'en'],
      dateModified: '2026-12-12',
      author: {
        '@type': 'Organization',
        name: 'Uyir Veli Contributors',
        url: 'https://github.com/azhagu-swe/uyir-veli',
      },
      about: [
        {
          '@type': 'Thing',
          name: 'Agroecology',
          sameAs: 'https://www.wikidata.org/wiki/Q396338',
        },
        {
          '@type': 'Thing',
          name: 'Hedgerow / Bio-Fencing',
          sameAs: 'https://www.wikidata.org/wiki/Q235779',
        },
        {
          '@type': 'Thing',
          name: 'Permaculture',
          sameAs: 'https://www.wikidata.org/wiki/Q189715',
        },
        {
          '@type': 'Thing',
          name: 'Sangam landscape (Ainthinai)',
          sameAs: 'https://www.wikidata.org/wiki/Q7417896',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Uyir Veli (உயிர் வேலி) 3-tier bio-fencing?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Uyir Veli is a 3-tier living fence system rooted in Tamil Ainthinai agroecology: an Outer thorny defense layer (4-8 ft), a Core windbreak/timber layer (15-30 ft), and an Inner pest-repellent, fodder, and medicinal shrub layer.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does the engine handle waterlogged, drought, and saline soils?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Strict agronomic guardrails exclude root-rot-prone species on High_Waterlogged soils, restrict Zero_Rainfed farms to Zero_to_Low water species, and filter out salt-intolerant plants on Sandy_Saline coastal soils.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does Uyir Veli mitigate elephant and wild boar conflict?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'When Elephants are selected, the engine prioritizes thorny/agave/bamboo outer barriers and injects a critical Bee-Fencing + Trench advisory.',
          },
        },
      ],
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${siteUrl}/#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home (முகப்பு)',
          item: `${siteUrl}/`,
        },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(`${siteUrl}/`),
  title: 'உயிர் வேலி (Uyir Veli) — ஐந்திணை உயிர் வேலி பரிந்துரை செயலி',
  description:
    'Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine for Tamil Nadu Agroecology. ஐந்திணை உயிர் வேலி வடிவமைப்பு & நடவுப் பட்டியல்.',
  alternates: {
    canonical: `${siteUrl}/`,
    languages: {
      ta: `${siteUrl}/`,
      en: `${siteUrl}/?lang=en`,
      'x-default': `${siteUrl}/`,
    },
  },
  referrer: 'strict-origin-when-cross-origin',
  openGraph: {
    title: 'உயிர் வேலி (Uyir Veli)',
    description:
      'Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine for Tamil Nadu Agroecology.',
    type: 'website',
    locale: 'ta_IN',
    alternateLocale: ['en_IN'],
    images: [
      {
        url: `${basePath}/pwa-512x512.png`,
        width: 512,
        height: 512,
        alt: 'உயிர் வேலி (Uyir Veli)',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'உயிர் வேலி',
  },
  icons: {
    icon: [{ url: `${basePath}/icon.svg`, type: 'image/svg+xml' }],
    apple: [{ url: `${basePath}/apple-touch-icon.png` }],
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1B5E20',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ta" suppressHydrationWarning>
      <head>
        <meta
          httpEquiv="Content-Security-Policy"
          content={`default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          id="uyir-google-fonts"
          href={GOOGLE_FONTS_URL}
          rel="stylesheet"
          media="print"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var l=document.getElementById('uyir-google-fonts');if(l){if(l.sheet){l.media='all';}else{l.addEventListener('load',function(){l.media='all';});}}})();",
          }}
        />
        <noscript>
          <link href={GOOGLE_FONTS_URL} rel="stylesheet" />
        </noscript>
        <link
          rel="alternate"
          type="text/markdown"
          href={`${basePath}/llms.txt`}
          title="LLMs.txt AI Index"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
        />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src={`${basePath}/theme-init.js`} />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <I18nProvider>
            <SwRegister />
            {children}
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
