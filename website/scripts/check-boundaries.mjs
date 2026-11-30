import { readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = resolve(root, 'src');
const errors = [];
function check(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = resolve(dir, entry.name);
    if (entry.isDirectory()) { check(file); continue; }
    const extension = extname(file);
    if (!['.ts', '.tsx', '.astro', '.css', '.mdx'].includes(extension)) continue;
    const content = readFileSync(file, 'utf8');
    const name = relative(root, file);
    if (extension !== '.mdx' && content.trimEnd().split(/\r?\n/).length > 200) errors.push(name + ': exceeds 200 lines');
    const imports = extension === '.ts' || extension === '.tsx'
      ? ts.preProcessFile(content, true, true).importedFiles.map(item => item.fileName)
      : [...content.matchAll(/(?:from\s+|import\s+)['"]([^'"]+)['"]/g)].map(match => match[1]);
    for (const specifier of imports) {
      if (specifier.startsWith('react-lookup-select/') && specifier !== 'react-lookup-select/styles.css') {
        errors.push(name + ': non-public package import: ' + specifier);
      }
      if (specifier.startsWith('.') && relative(sourceRoot, resolve(dirname(file), specifier)).startsWith('..')) {
        errors.push(name + ': imports must stay within website/src or use the package public exports');
      }
    }
  }
}
check(sourceRoot);
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Website source boundaries passed.');
