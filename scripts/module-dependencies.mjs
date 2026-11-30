import { extname, posix } from 'node:path';
import { createImportResolver } from './import-resolution.mjs';
import ts from 'typescript';
import { scriptExtensions } from './source-files.mjs';

function moduleSpecifiers(file, source) {
  if (file.endsWith('.css')) {
    const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
    return Array.from(css.matchAll(/@import\s+(?:url\(\s*)?(?:"([^"]+)"|'([^']+)'|([^\s;)]+))/gi),
      ([, doubleQuoted, singleQuoted, bare]) => doubleQuoted ?? singleQuoted ?? bare);
  }

  const imports = [];
  const syntax = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  const add = (specifier) => {
    if (specifier && ts.isStringLiteralLike(specifier)) imports.push(specifier.text);
  };

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      add(node.moduleSpecifier);
    } else if (ts.isExternalModuleReference(node)) {
      add(node.expression);
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      add(node.argument.literal);
    } else if (ts.isCallExpression(node) && (
      node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require')
    )) {
      add(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  }

  visit(syntax);
  return imports;
}

function resolveModule(file, specifier, files) {
  if (specifier === 'react-lookup-select') return 'src/index.ts';
  if (specifier === 'react-lookup-select/styles.css') return 'src/styles.css';
  if (!specifier.startsWith('.')) return undefined;

  const base = posix.normalize(posix.join(posix.dirname(file), specifier.split(/[?#]/)[0]));
  const extension = extname(base);
  if (files.has(base)) return base;
  // TypeScript follows JS output specifiers back to the matching source file.
  const replacements = {
    '.js': ['.ts', '.tsx'], '.jsx': ['.tsx'], '.mjs': ['.mts'], '.cjs': ['.cts'],
  }[extension];
  if (replacements) {
    const stem = base.slice(0, -extension.length);
    return replacements.map((suffix) => `${stem}${suffix}`).find((path) => files.has(path));
  }
  if (!scriptExtensions.includes(extension) && extension !== '.css') {
    return scriptExtensions.map((suffix) => `${base}${suffix}`)
      .concat(scriptExtensions.map((suffix) => `${base}/index${suffix}`))
      .find((path) => files.has(path));
  }
}

export function dependencyGraph(sources, root) {
  const graph = new Map();
  const issues = [];
  const resolveImport = createImportResolver(root, sources, resolveModule);
  for (const [file, source] of sources) {
    const imports = new Set();
    for (const specifier of moduleSpecifiers(file, source)) {
      const result = resolveImport(file, specifier);
      if (result.dependency) imports.add(result.dependency);
      if (result.issue) issues.push(`${file} → ${specifier}: ${result.issue}`);
    }
    graph.set(file, imports);
  }
  return { graph, issues };
}

export function findCycles(graph) {
  const cycles = [];
  const visited = new Set();
  const path = [];
  const active = new Map();

  function visit(node) {
    if (active.has(node)) {
      cycles.push([...path.slice(active.get(node)), node]);
      return;
    }
    if (visited.has(node)) return;
    visited.add(node);
    active.set(node, path.length);
    path.push(node);
    for (const dependency of graph.get(node) ?? []) visit(dependency);
    path.pop();
    active.delete(node);
  }

  for (const node of graph.keys()) visit(node);
  return cycles;
}
