import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { defineConfig } from 'tsdown';

async function assembleStyles() {
  const entry = resolve('src/styles.css');
  const manifest = await readFile(entry, 'utf8');
  const imports = manifest.split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !/^\/\*.*\*\/$/.test(line));
  if (!imports.length) throw new Error('src/styles.css must import the feature stylesheets.');

  const styles = await Promise.all(imports.map((line) => {
    const match = /^@import "(\.\/[^"\r\n]+\.css)";$/.exec(line);
    if (!match) throw new Error(`Invalid stylesheet manifest entry: ${line}`);
    return readFile(resolve(dirname(entry), match[1]), 'utf8');
  }));
  const css = styles.map((style) => style.endsWith('\n') ? style : `${style}\n`).join('');
  await writeFile('dist/styles.css', css);
  await writeFile('dist/styles.d.css.ts', 'export {};\n');
}

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  target: 'es2020',
  fixedExtension: false,
  sourcemap: true,
  clean: true,
  deps: { neverBundle: [/^react(?:\/|$)/, /^react-dom(?:\/|$)/] },
  hooks: { 'build:done': assembleStyles },
});
