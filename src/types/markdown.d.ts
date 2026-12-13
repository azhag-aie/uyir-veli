declare module '*.md' {
  const content: import('./bookAst.ts').BookAst;
  export default content;
}
