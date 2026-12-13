import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const {
  isSafeHref,
  parseMarkdownDocument,
  parseMarkdownToAst,
} = require('../../scripts/parse-markdown-ast.cjs') as {
  isSafeHref: (href: string) => boolean;
  parseMarkdownToAst: (md: string) => unknown[];
  parseMarkdownDocument: (md: string) => {
    blocks: unknown[];
    headings: Array<{ id: string; level: number; text: string }>;
    readingMinutes: number;
    wordCount: number;
  };
};

describe('Build-Time Markdown AST Compiler', () => {
  it('sanitizes unsafe links and inline SVG event handlers/scripts identically', () => {
    const md = [
      '# Title',
      '',
      '## Section One',
      '',
      '[Safe](https://tnau.ac.in) and [Bad](javascript:alert(1)) and [Next](01-THE-PROBLEM.md)',
      '',
      '```svg',
      '<svg onload="alert(1)"><script>alert(2)</script><rect width="10" height="10"/></svg>',
      '```',
      '',
      '| Col A | Col B |',
      '| :--- | :--- |',
      '| **Bold** | `code` |',
    ].join('\n');

    const doc = parseMarkdownDocument(md);
    const ast = parseMarkdownToAst(md);
    const serialized = JSON.stringify(ast);
    expect(serialized).not.toContain('javascript:alert');
    expect(serialized).not.toContain('onload');
    expect(serialized).not.toContain('<script>');
    expect(serialized).toContain('["chap","01-THE-PROBLEM.md",["Next"]]');
    expect(serialized).toContain('["a","https://tnau.ac.in",true,["Safe"]]');
    expect(serialized).toContain('["s",["Bad"]]');
    expect(doc.headings).toEqual([{ id: 'section-one', level: 2, text: 'Section One' }]);
    expect(doc.readingMinutes).toBeGreaterThanOrEqual(1);
    expect(isSafeHref('https://tnau.ac.in')).toBe(true);
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
  });

  it('compiles all 8 book chapters with headings, anchor IDs, and reading times', () => {
    const bookDir = path.join(process.cwd(), 'book');
    const files = fs.readdirSync(bookDir).filter((f) => f.endsWith('.md')).sort();
    expect(files.length).toBe(8);

    for (const file of files) {
      const md = fs.readFileSync(path.join(bookDir, file), 'utf-8');
      const doc = parseMarkdownDocument(md);
      expect(Array.isArray(doc.blocks)).toBe(true);
      expect(doc.blocks.length).toBeGreaterThan(5);
      expect(doc.headings.length).toBeGreaterThan(0);
      expect(doc.readingMinutes).toBeGreaterThanOrEqual(1);
      const ids = new Set(doc.headings.map((h) => h.id));
      expect(ids.size).toBe(doc.headings.length);
    }
  });
});
