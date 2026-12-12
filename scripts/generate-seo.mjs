import fs from 'node:fs';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'out');
const bookDir = path.join(process.cwd(), 'book');
const plantsPath = path.join(process.cwd(), 'data', 'plants.json');
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azhagu-swe.github.io/uyir-veli'
).replace(/\/+$/, '');

function generateBookMirrors() {
  const outBookDir = path.join(outDir, 'book');
  fs.mkdirSync(outBookDir, { recursive: true });
  const files = fs.readdirSync(bookDir).filter((f) => f.endsWith('.md')).sort();
  for (const file of files) {
    fs.copyFileSync(path.join(bookDir, file), path.join(outBookDir, file));
  }
  return files;
}

function generateLlmsFiles(bookFiles) {
  const plants = JSON.parse(fs.readFileSync(plantsPath, 'utf-8'));

  const llmsTxt = [
    '# இட்டேரி — உயிர் வேலிகள் (Itteri — Uyir Veli)',
    '',
    '> Zero-backend, offline-first Tamil (ta) & English (en) Ainthinai Bio-Fencing Knowledge Base & Bill of Materials (BOM) Recommendation Engine for Tamil Nadu Agroecology.',
    '',
    '## Core Entities',
    `- Canonical Site: ${siteUrl}/`,
    `- Dataset: ${plants.length} verified Tamil Nadu native/naturalized bio-fencing species (BF_001–BF_031)`,
    '- Landscapes (Ainthinai): Kurinji, Mullai, Marutham, Neithal, Paalai',
    '- Fence Architecture: 3-Tier (Outer_Layer 4-8 ft, Core_Layer 15-30 ft, Inner_Layer 2-6 ft)',
    '',
    '## Markdown Documentation Mirrors',
    ...bookFiles.map((f) => `- [${f}](${siteUrl}/book/${f})`),
    '',
    '## Full Corpus',
    `- [llms-full.txt](${siteUrl}/llms-full.txt)`,
    '',
    '## Citation',
    'Cite as: "Itteri — Uyir Veli (இட்டேரி — உயிர் வேலிகள்), Ainthinai Bio-Fencing Knowledge Base, CC BY-SA 4.0 / MIT".',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsTxt, 'utf-8');

  const fullParts = [llmsTxt, '---', '', '# Full Book Chapters', ''];
  for (const file of bookFiles) {
    fullParts.push(`<!-- source: book/${file} -->`);
    fullParts.push(fs.readFileSync(path.join(bookDir, file), 'utf-8').trim());
    fullParts.push('');
  }
  fs.writeFileSync(
    path.join(outDir, 'llms-full.txt'),
    fullParts.join('\n'),
    'utf-8'
  );
}

function validateSeoOutput(bookFiles) {
  const indexHtmlPath = path.join(outDir, 'index.html');
  const html = fs.readFileSync(indexHtmlPath, 'utf-8');

  const requiredFiles = [
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    ...bookFiles.map((f) => path.join('book', f)),
  ];
  for (const rel of requiredFiles) {
    if (!fs.existsSync(path.join(outDir, rel))) {
      throw new Error(`Missing SEO artifact in out/: ${rel}`);
    }
  }

  const requiredPatterns = [
    /<title>[^<]+<\/title>/i,
    /<meta[^>]+name="description"/i,
    /<link[^>]+rel="canonical"/i,
    /hreflang="ta"/i,
    /hreflang="en"/i,
    /hreflang="x-default"/i,
    /type="text\/markdown"/i,
  ];
  for (const re of requiredPatterns) {
    if (!re.test(html)) {
      throw new Error(`out/index.html missing required SEO tag: ${re}`);
    }
  }

  const ldMatch = html.match(
    /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i
  );
  if (!ldMatch) {
    throw new Error('out/index.html missing JSON-LD script.');
  }
  const parsed = JSON.parse(ldMatch[1]);
  if (!Array.isArray(parsed['@graph']) || parsed['@graph'].length < 4) {
    throw new Error('JSON-LD @graph must contain WebSite, Book, FAQPage, and BreadcrumbList.');
  }

  console.log(
    `SEO & GEO check passed: llms.txt, llms-full.txt, ${bookFiles.length} .md mirrors, robots.txt, sitemap.xml, and ${parsed['@graph'].length} JSON-LD entities.`
  );
}

const bookFiles = generateBookMirrors();
generateLlmsFiles(bookFiles);
validateSeoOutput(bookFiles);
