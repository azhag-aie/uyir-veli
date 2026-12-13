export interface SearchDocumentItem {
  id: string;
  kind: 'chapter' | 'heading' | 'species' | 'thinai';
  titleTa: string;
  titleEn: string;
  subtitle: string;
  href: string;
  keywords: string;
}

export interface BookChapterMeta {
  id: string;
  slug: string;
  file: string;
  title: { ta: string; en: string };
}

export const BOOK_CHAPTERS: BookChapterMeta[] = [
  {
    id: '00',
    slug: '00-index-and-preface',
    file: '00-INDEX-AND-PREFACE.md',
    title: { ta: 'முன்னுரை & பொருளடக்கம்', en: 'Preface & Contents' },
  },
  {
    id: '01',
    slug: '01-the-problem',
    file: '01-THE-PROBLEM.md',
    title: { ta: 'வேலியற்ற நிலத்தின் துயரம்', en: 'The Problem' },
  },
  {
    id: '02',
    slug: '02-sangam-and-itteri',
    file: '02-SANGAM-AND-ITTERI.md',
    title: { ta: 'சங்க மரபும் இட்டேரியும்', en: 'Sangam & Itteri' },
  },
  {
    id: '03',
    slug: '03-ainthinai-ecology',
    file: '03-AINTHINAI-ECOLOGY.md',
    title: { ta: 'ஐந்திணை நிலவியல்', en: 'Ainthinai Ecology' },
  },
  {
    id: '04',
    slug: '04-living-pharmacy-and-ecosystem',
    file: '04-LIVING-PHARMACY-AND-ECOSYSTEM.md',
    title: { ta: 'மருந்தகமும் பல்லுயிர்ச் சோலையும்', en: 'Living Pharmacy' },
  },
  {
    id: '05',
    slug: '05-challenges-and-mitigation',
    file: '05-CHALLENGES-AND-MITIGATION.md',
    title: { ta: 'சவால்களும் தீர்வுகளும்', en: 'Challenges & Mitigation' },
  },
  {
    id: '06',
    slug: '06-analysis-and-comparison',
    file: '06-ANALYSIS-AND-COMPARISON.md',
    title: { ta: 'ஒப்பீட்டு ஆய்வு', en: 'Analysis & Comparison' },
  },
  {
    id: '07',
    slug: '07-conclusion',
    file: '07-CONCLUSION.md',
    title: { ta: 'முடிவுரை', en: 'Conclusion' },
  },
];

export const DEFAULT_BOOK_SLUG = BOOK_CHAPTERS[0].slug;

export const CHAPTER_BY_SLUG = new Map<string, BookChapterMeta>(
  BOOK_CHAPTERS.map((ch) => [ch.slug, ch])
);

export const CHAPTER_BY_FILE = new Map<string, BookChapterMeta>(
  BOOK_CHAPTERS.map((ch) => [ch.file, ch])
);

export const CHAPTER_INDEX_BY_SLUG = new Map<string, number>(
  BOOK_CHAPTERS.map((ch, idx) => [ch.slug, idx])
);
