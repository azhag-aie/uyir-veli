const { parseMarkdownToAst } = require('./parse-markdown-ast.cjs');

module.exports = function rawMdLoader(source) {
  const ast = parseMarkdownToAst(source);
  return `export default ${JSON.stringify(ast)};`;
};
