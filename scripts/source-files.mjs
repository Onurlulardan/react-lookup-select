import { readdirSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const generatedDirectories = new Set([
  '.git', 'node_modules', 'dist', 'build', 'coverage', 'storybook-static',
]);

export const scriptExtensions = [
  '.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs',
];
const sourceExtensions = new Set([...scriptExtensions, '.css']);

export function sourceFiles(root, directory = root) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && !generatedDirectories.has(entry.name)) {
      files.push(...sourceFiles(root, path));
    } else if (entry.isFile() && sourceExtensions.has(extname(entry.name))) {
      files.push(relative(root, path).replaceAll('\\', '/'));
    }
  }
  return files.sort();
}

// Match ESLint's physical lines. A trailing terminator is not an extra line.
export function physicalLines(source) {
  const lines = source.split(/\r\n|[\r\n\u2028\u2029]/u);
  if (lines.length > 1 && lines.at(-1) === '') lines.pop();
  return lines.length;
}
