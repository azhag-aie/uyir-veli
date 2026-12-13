export type BookInlineNode =
  | string
  | ['b', BookInlineNode[]]
  | ['i', BookInlineNode[]]
  | ['c', string]
  | ['chap', string, BookInlineNode[]]
  | ['a', string, boolean, BookInlineNode[]]
  | ['s', BookInlineNode[]];

export type BookListItem = [BookInlineNode[], BookListGroup[]];

export type BookListGroup = [0 | 1, BookListItem[]];

export type BookBlockNode =
  | ['img', string, string]
  | ['svg', string]
  | ['pre', string]
  | ['hr']
  | ['h', number, BookInlineNode[], string?]
  | ['tbl', BookInlineNode[][], BookInlineNode[][][]]
  | ['q', BookInlineNode[][]]
  | ['list', BookListGroup[]]
  | ['p', BookInlineNode[]];

export type BookAst = BookBlockNode[];

export interface BookHeading {
  id: string;
  level: number;
  text: string;
}

export interface CompiledBookChapter {
  blocks: BookAst;
  headings: BookHeading[];
  readingMinutes: number;
  wordCount: number;
  plainText: string;
}
