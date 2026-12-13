import Link from 'next/link';
import React from 'react';
import { CHAPTER_BY_FILE } from '../../lib/chapters.ts';
import type {
  BookAst,
  BookBlockNode,
  BookInlineNode,
  BookListGroup,
} from '../../types/bookAst.ts';
import { BookFigureFrame } from './BookFigureFrame.tsx';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const BOOK_BASE_PATH =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';
const SAFE_HREF_RE = /^(https?:|mailto:)/i;

export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith('#')) return true;
  return SAFE_HREF_RE.test(trimmed);
}

function renderInlineAst(
  nodes: BookInlineNode[],
  keyPrefix: string
): React.ReactNode[] {
  return nodes.map((node, index) => {
    if (typeof node === 'string') return node;
    const key = `${keyPrefix}-i${index}`;
    const tag = node[0];

    if (tag === 'b') {
      return (
        <strong key={key} className="font-bold text-ink">
          {renderInlineAst(node[1], key)}
        </strong>
      );
    }
    if (tag === 'i') {
      return (
        <em key={key} className="italic text-ink-secondary">
          {renderInlineAst(node[1], key)}
        </em>
      );
    }
    if (tag === 'c') {
      return (
        <code
          key={key}
          className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-earth"
        >
          {node[1]}
        </code>
      );
    }
    if (tag === 'chap') {
      const [, href, labelNodes] = node;
      const fileName = href.split('/').pop() ?? '';
      const target = CHAPTER_BY_FILE.get(fileName);
      const labelNode = renderInlineAst(labelNodes, key);
      if (target) {
        return (
          <Link
            key={key}
            href={`/book/${target.slug}/`}
            prefetch={true}
            className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          >
            {labelNode}
          </Link>
        );
      }
      if (isSafeHref(href)) {
        const trimmed = href.trim();
        const external = /^https?:\/\//i.test(trimmed);
        return (
          <a
            key={key}
            href={trimmed}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          >
            {labelNode}
          </a>
        );
      }
      return (
        <span key={key} className="text-ink-muted">
          {labelNode}
        </span>
      );
    }
    if (tag === 'a') {
      const [, href, external, labelNodes] = node;
      return (
        <a
          key={key}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
        >
          {renderInlineAst(labelNodes, key)}
        </a>
      );
    }
    return (
      <span key={key} className="text-ink-muted">
        {renderInlineAst(node[1], key)}
      </span>
    );
  });
}

function renderListGroups(
  groups: BookListGroup[],
  keyPrefix: string
): React.ReactNode {
  return groups.map(([ordered, items], groupIdx) => {
    const listItems = items.map(([textNodes, children], itemIdx) => {
      const itemKey = `${keyPrefix}-l${groupIdx}-${itemIdx}`;
      return (
        <li key={itemKey} className="pl-1 leading-relaxed">
          {renderInlineAst(textNodes, itemKey)}
          {children.length > 0 &&
            renderListGroups(children, `${itemKey}-child`)}
        </li>
      );
    });

    return ordered ? (
      <ol
        key={`${keyPrefix}-ol${groupIdx}`}
        className="my-3.5 list-decimal space-y-2 pl-6 text-sm sm:text-[15.5px] leading-relaxed text-ink-secondary"
      >
        {listItems}
      </ol>
    ) : (
      <ul
        key={`${keyPrefix}-ul${groupIdx}`}
        className="my-3.5 list-disc space-y-2 pl-6 text-sm sm:text-[15.5px] leading-relaxed text-ink-secondary"
      >
        {listItems}
      </ul>
    );
  });
}

function renderBlockAst(block: BookBlockNode, keyIndex: number): React.ReactNode {
  const key = `b${keyIndex}`;
  const tag = block[0];

  switch (tag) {
    case 'img': {
      const [, alt, rawSrc] = block;
      const src = rawSrc.startsWith('assets/')
        ? `${BOOK_BASE_PATH}/book/${rawSrc}`
        : rawSrc.startsWith('/')
          ? `${BOOK_BASE_PATH}${rawSrc}`
          : rawSrc;
      return <BookFigureFrame key={key} src={src} alt={alt || 'Diagram'} />;
    }
    case 'svg':
      return <BookFigureFrame key={key} src={block[1]} alt="Diagram" />;
    case 'pre':
      return (
        <pre
          key={key}
          className="cv-auto my-5 overflow-x-auto rounded-xl border border-subtle bg-secondary p-4 text-xs leading-relaxed text-ink"
        >
          <code>{block[1]}</code>
        </pre>
      );
    case 'hr':
      return <hr key={key} className="my-7 border-subtle" />;
    case 'h': {
      const [, level, content, headingId] = block;
      const className =
        level === 1
          ? 'scroll-mt-24 mt-2 mb-4 fluid-page-title font-bold tracking-tight text-ink'
          : level === 2
            ? 'scroll-mt-24 mt-9 mb-3 border-l-4 border-accent pl-3 text-lg sm:text-xl font-bold text-ink leading-snug'
            : level === 3
              ? 'scroll-mt-24 mt-6 mb-2 text-base font-bold text-accent'
              : 'scroll-mt-24 mt-5 mb-2 text-sm font-bold text-ink';
      return React.createElement(
        `h${level}`,
        { key, id: headingId, className },
        renderInlineAst(content, `h${keyIndex}`)
      );
    }
    case 'tbl': {
      const [, header, body] = block;
      return (
        <div
          key={key}
          className="cv-table table-scroll-wrap my-6 rounded-xl border border-subtle bg-elevated"
        >
          <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-secondary">
              <tr>
                {header.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    scope="col"
                    className="border-b border-subtle px-3.5 py-2.5 font-bold text-ink"
                  >
                    {renderInlineAst(cell, `th${keyIndex}-${cellIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, rowIndex) => (
                <tr key={rowIndex} className="odd:bg-elevated even:bg-secondary/50">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border-b border-subtle px-3.5 py-2.5 align-top leading-relaxed text-ink-secondary"
                    >
                      {renderInlineAst(cell, `td${keyIndex}-${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case 'q':
      return (
        <blockquote
          key={key}
          className="cv-auto my-5 rounded-r-xl border-l-4 border-turmeric bg-(--quote-bg) px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-(--quote-text)"
        >
          {block[1].map((quoteLine, quoteIndex) => (
            <p key={quoteIndex} className={quoteIndex > 0 ? 'mt-2' : undefined}>
              {renderInlineAst(quoteLine, `q${keyIndex}-${quoteIndex}`)}
            </p>
          ))}
        </blockquote>
      );
    case 'list':
      return <div key={key}>{renderListGroups(block[1], `l${keyIndex}`)}</div>;
    case 'p':
      return (
        <p
          key={key}
          className="my-3.5 text-sm sm:text-[15.5px] leading-relaxed text-ink-secondary"
        >
          {renderInlineAst(block[1], `p${keyIndex}`)}
        </p>
      );
  }
}

export const BookProse: React.FC<{ blocks: BookAst }> = ({ blocks }) => (
  <>{blocks.map((block, idx) => renderBlockAst(block, idx))}</>
);
