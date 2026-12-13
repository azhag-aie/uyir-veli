const IMAGE_LINE_RE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const INLINE_BASE_RE =
  /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
const LINK_RE = /^\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/;
const EXTERNAL_HREF_RE = /^https?:\/\//i;
const SAFE_HREF_RE = /^(https?:|mailto:)/i;
const CRLF_RE = /\r\n?/g;
const STARTS_BLOCK_A_RE = /^(#{1,6}\s|>|\||```)/;
const STARTS_BLOCK_B_RE = /^([-*+]|\d+\.)\s/;
const HR_RE = /^(-{3,}|\*{3,}|_{3,})$/;
const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const TABLE_SEP_RE = /^\|?\s*:?-{3,}/;
const QUOTE_PREFIX_RE = /^>\s?/;
const LIST_LINE_RE = /^\s*([-*+]|\d+\.)\s+/;
const LIST_CAPTURE_RE = /^(\s*)([-*+]|\d+\.)\s+(.*)$/;
const TAB_RE = /\t/g;
const DIGIT_RE = /\d/;

function isSafeHref(href) {
  const trimmed = href.trim();
  if (trimmed.startsWith('#')) return true;
  return SAFE_HREF_RE.test(trimmed);
}

function parseInline(text) {
  const nodes = [];
  const pattern = new RegExp(INLINE_BASE_RE);
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];

    if (token.startsWith('**') || token.startsWith('__')) {
      nodes.push(['b', parseInline(token.slice(2, -2))]);
    } else if (token.startsWith('`')) {
      nodes.push(['c', token.slice(1, -1)]);
    } else if (token.startsWith('[')) {
      const link = LINK_RE.exec(token);
      if (link) {
        const [, label, href] = link;
        const labelNodes = parseInline(label);
        if (href.endsWith('.md')) {
          nodes.push(['chap', href, labelNodes]);
        } else if (isSafeHref(href)) {
          const trimmed = href.trim();
          nodes.push(['a', trimmed, EXTERNAL_HREF_RE.test(trimmed), labelNodes]);
        } else {
          nodes.push(['s', labelNodes]);
        }
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(['i', parseInline(token.slice(1, -1))]);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function inlineToPlainText(nodes) {
  let out = '';
  for (const node of nodes) {
    if (typeof node === 'string') {
      out += node;
    } else if (node[0] === 'c') {
      out += node[1];
    } else if (node[0] === 'chap' || node[0] === 'b' || node[0] === 'i' || node[0] === 's') {
      out += inlineToPlainText(node[node[0] === 'chap' ? 2 : 1]);
    } else if (node[0] === 'a') {
      out += inlineToPlainText(node[3]);
    }
  }
  return out.trim();
}

function createSlugger() {
  const seen = new Map();
  return function slugify(text, fallbackIndex) {
    const base = text
      .toLowerCase()
      .normalize('NFC')
      .replace(/[^\p{L}\p{N}\p{M}\s-]+/gu, ' ')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 64);
    const key = base || `section-${fallbackIndex}`;
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    return count === 0 ? key : `${key}-${count + 1}`;
  };
}

function parseTableRow(row) {
  return row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function buildListGroups(items) {
  const groups = [];
  let i = 0;

  while (i < items.length) {
    const ordered = items[i].ordered;
    const listItems = [];

    while (i < items.length && items[i].ordered === ordered) {
      const item = items[i];
      i += 1;
      const children = [];
      while (i < items.length && items[i].indent > item.indent) {
        children.push(items[i]);
        i += 1;
      }
      listItems.push([
        parseInline(item.text),
        children.length > 0 ? buildListGroups(children) : [],
      ]);
    }

    groups.push([ordered ? 1 : 0, listItems]);
  }

  return groups;
}

function startsBlock(line) {
  return (
    STARTS_BLOCK_A_RE.test(line) ||
    STARTS_BLOCK_B_RE.test(line) ||
    HR_RE.test(line)
  );
}

function parseMarkdownDocument(markdown) {
  const lines = markdown.replace(CRLF_RE, '\n').split('\n');
  const blocks = [];
  const headings = [];
  const plainParts = [];
  const slugify = createSlugger();
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    const imageMatch = IMAGE_LINE_RE.exec(line);
    if (imageMatch) {
      const [, alt, rawSrc] = imageMatch;
      blocks.push(['img', alt || 'Diagram', rawSrc]);
      i += 1;
      continue;
    }

    if (line.startsWith('```')) {
      const langTag = line.slice(3).trim().toLowerCase();
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      const rawContent = code.join('\n');
      if (langTag === 'svg' && rawContent.trim().startsWith('<svg')) {
        const sanitizedSvg = rawContent
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
        const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizedSvg)}`;
        blocks.push(['svg', dataUri]);
      } else {
        blocks.push(['pre', rawContent]);
      }
      continue;
    }

    if (HR_RE.test(line)) {
      blocks.push(['hr']);
      i += 1;
      continue;
    }

    const heading = HEADING_RE.exec(line);
    if (heading) {
      const level = heading[1].length;
      const inline = parseInline(heading[2]);
      const text = inlineToPlainText(inline);
      const id = slugify(text, headings.length + 1);
      blocks.push(['h', level, inline, id]);
      if (level >= 2 && level <= 3 && text) {
        headings.push({ id, level, text });
      }
      if (text) plainParts.push(text);
      i += 1;
      continue;
    }

    if (
      line.startsWith('|') &&
      i + 1 < lines.length &&
      TABLE_SEP_RE.test(lines[i + 1].trim())
    ) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i]);
        i += 1;
      }
      const header = parseTableRow(rows[0]).map(parseInline);
      const body = rows.slice(2).map((r) => parseTableRow(r).map(parseInline));
      for (const cell of header) plainParts.push(inlineToPlainText(cell));
      for (const row of body) {
        for (const cell of row) plainParts.push(inlineToPlainText(cell));
      }
      blocks.push(['tbl', header, body]);
      continue;
    }

    if (line.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(QUOTE_PREFIX_RE, ''));
        i += 1;
      }
      const paragraphs = quoteLines
        .filter((quoteLine) => quoteLine.length > 0)
        .map(parseInline);
      for (const p of paragraphs) plainParts.push(inlineToPlainText(p));
      blocks.push(['q', paragraphs]);
      continue;
    }

    if (LIST_LINE_RE.test(raw)) {
      const items = [];
      while (i < lines.length && LIST_LINE_RE.test(lines[i])) {
        const item = LIST_CAPTURE_RE.exec(lines[i]);
        if (!item) break;
        items.push({
          indent: item[1].replace(TAB_RE, '  ').length,
          ordered: DIGIT_RE.test(item[2]),
          text: item[3],
        });
        plainParts.push(item[3]);
        i += 1;
      }
      blocks.push(['list', buildListGroups(items)]);
      continue;
    }

    const paragraph = [];
    while (i < lines.length) {
      const candidate = lines[i].trim();
      if (!candidate || startsBlock(candidate)) break;
      paragraph.push(candidate);
      i += 1;
    }
    if (paragraph.length > 0) {
      const joined = paragraph.join(' ');
      const inline = parseInline(joined);
      plainParts.push(inlineToPlainText(inline));
      blocks.push(['p', inline]);
    }
  }

  const plainText = plainParts.join(' ').replace(/\s+/g, ' ').trim();
  const wordCount = plainText ? plainText.split(' ').length : 0;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 180));

  return { blocks, headings, readingMinutes, wordCount, plainText };
}

function parseMarkdownToAst(markdown) {
  return parseMarkdownDocument(markdown).blocks;
}

module.exports = { isSafeHref, parseMarkdownToAst, parseMarkdownDocument };
