import fs from 'node:fs/promises';
import path from 'node:path';

const outDir = path.join(process.cwd(), 'out');
const bookDir = path.join(process.cwd(), 'book');
const plantsPath = path.join(process.cwd(), 'data', 'plants.json');
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azhagu-swe.github.io/uyir-veli'
).replace(/\/+$/, '');

async function generateBookMirrors() {
  const outBookDir = path.join(outDir, 'book');
  await fs.mkdir(outBookDir, { recursive: true });
  const entries = await fs.readdir(bookDir);
  const files = entries.filter((f) => f.endsWith('.md')).sort();
  await Promise.all(
    files.map((file) =>
      fs.copyFile(path.join(bookDir, file), path.join(outBookDir, file))
    )
  );
  return files;
}

async function generateLlmsFiles(bookFiles) {
  const [plantsRaw, chapterContents] = await Promise.all([
    fs.readFile(plantsPath, 'utf-8'),
    Promise.all(
      bookFiles.map((file) =>
        fs.readFile(path.join(bookDir, file), 'utf-8').then((text) => ({
          file,
          text: text.trim(),
        }))
      )
    ),
  ]);
  const plants = JSON.parse(plantsRaw);

  const llmsTxt = [
    '# உயிர் வேலி (Uyir Veli)',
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
    'Cite as: "Uyir Veli (உயிர் வேலி), Ainthinai Bio-Fencing Knowledge Base, CC BY-SA 4.0 / MIT".',
    '',
  ].join('\n');

  const fullParts = [llmsTxt, '---', '', '# Full Book Chapters', ''];
  for (const { file, text } of chapterContents) {
    fullParts.push(`<!-- source: book/${file} -->`);
    fullParts.push(text);
    fullParts.push('');
  }

  await Promise.all([
    fs.writeFile(path.join(outDir, 'llms.txt'), llmsTxt, 'utf-8'),
    fs.writeFile(path.join(outDir, 'llms-full.txt'), fullParts.join('\n'), 'utf-8'),
  ]);
}

async function validateSeoOutput(bookFiles) {
  const indexHtmlPath = path.join(outDir, 'index.html');
  const requiredFiles = [
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'llms-full.txt',
    ...bookFiles.map((f) => path.join('book', f)),
  ];

  const [html, ...existsFlags] = await Promise.all([
    fs.readFile(indexHtmlPath, 'utf-8'),
    ...requiredFiles.map((rel) =>
      fs
        .access(path.join(outDir, rel))
        .then(() => true)
        .catch(() => false)
    ),
  ]);

  for (let i = 0; i < requiredFiles.length; i++) {
    if (!existsFlags[i]) {
      throw new Error(`Missing SEO artifact in out/: ${requiredFiles[i]}`);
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

async function main() {
  const bookFiles = await generateBookMirrors();
  await generateLlmsFiles(bookFiles);
  await validateSeoOutput(bookFiles);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
