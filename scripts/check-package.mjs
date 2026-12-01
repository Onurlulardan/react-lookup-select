import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import process from 'node:process';
import console from 'node:console';
import { checkDocExamples } from './check-doc-examples.mjs';

const root = process.cwd();
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
assert.deepEqual(manifest.dependencies ?? {}, {}, 'The package must have zero direct runtime dependencies');
const npmCli = process.env.npm_execpath;
assert(npmCli, 'Run via npm run check:package after npm run build.');
const artifacts = resolve(root, 'release-artifacts');
rmSync(artifacts, { recursive: true, force: true });
mkdirSync(artifacts);

function npm(args, cwd, capture = false) {
  return execFileSync(process.execPath, [npmCli, ...args], {
    cwd, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
  });
}

const [pack] = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', artifacts], root, true));
assert.equal(pack.name, manifest.name);
assert.equal(pack.version, manifest.version);
const paths = new Set(pack.files.map(file => file.path));
for (const path of ['package.json', 'dist/index.js', 'dist/index.cjs', 'dist/index.d.ts', 'dist/index.d.cts', 'dist/styles.css', 'dist/styles.d.css.ts', 'LICENSE', 'CHANGELOG.md']) {
  assert(paths.has(path), 'Missing from tarball: ' + path);
}
assert([...paths].some(path => /^readme\.md$/i.test(path)), 'Missing README');
for (const path of paths) {
  assert(path.startsWith('dist/') || /^(package\.json|readme\.md|license|changelog\.md)$/i.test(path), 'Unexpected packed file: ' + path);
}
const tarball = join(artifacts, pack.filename);
const runtime = [
  "import assert from 'node:assert/strict';",
  "import { createRequire } from 'node:module';",
  "import { readFileSync } from 'node:fs';",
  "import React from 'react';",
  "import { renderToString } from 'react-dom/server';",
  "import { LookupSelect } from 'react-lookup-select';",
  "const require = createRequire(import.meta.url);",
  "const cjs = require('react-lookup-select');",
  "assert.equal(typeof LookupSelect, 'function');",
  "assert.equal(typeof cjs.LookupSelect, 'function');",
  "const props = { data: [{ id: 1, name: 'Part A' }], columns: [{ key: 'name', title: 'Part' }], mapper: { getId: row => row.id, getText: row => row.name }, defaultValue: { id: 1, name: 'Part A' } };",
  "for (const Component of [LookupSelect, cjs.LookupSelect]) assert.match(renderToString(React.createElement(Component, props)), /Part A/);",
  "assert.match(readFileSync(require.resolve('react-lookup-select/styles.css'), 'utf8'), /lookup-select__trigger/);",
  "console.log('ESM, CJS, CSS and server rendering passed');",
].join('\n');
const types = [
  "import { LookupSelect } from 'react-lookup-select';",
  "import type { LookupSelectProps, IdText } from 'react-lookup-select';",
  "type Part = { id: number; name: string };",
  "const props: LookupSelectProps<Part, 'multiple', 'id-text'> = {",
  "  mode: 'multiple', data: [{ id: 1, name: 'Part A' }],",
  "  columns: [{ key: 'name', title: 'Part' }],",
  "  mapper: { getId: row => row.id, getText: row => row.name },",
  "  onChange: (values: IdText[]) => { values.map(v => v.id); },",
  "};",
  "LookupSelect(props);",
].join('\n');

for (const react of ['18.3.1', manifest.devDependencies.react.replace(/^\^/, '')]) {
  const consumer = mkdtempSync(join(tmpdir(), 'lookup-package-'));
  try {
    const major = react.split('.')[0];
    writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
    npm(['install', '--ignore-scripts', '--no-audit', '--no-fund', '--no-package-lock',
      tarball, 'react@' + react, 'react-dom@' + react, '@types/react@' + major, '@types/react-dom@' + major,
      'typescript@5.4.5'], consumer);
    writeFileSync(join(consumer, 'smoke.mjs'), runtime);
    writeFileSync(join(consumer, 'smoke.mts'), types);
    writeFileSync(join(consumer, 'smoke.cts'), types);
    execFileSync(process.execPath, ['smoke.mjs'], { cwd: consumer, stdio: 'inherit' });
    for (const base of [consumer, root]) {
      const compiler = join(base, 'node_modules/typescript/bin/tsc');
      const version = execFileSync(process.execPath, [compiler, '--version'], { encoding: 'utf8' }).trim();
      console.log('React ' + react + ' with TypeScript ' + version);
      execFileSync(process.execPath, [compiler, '--noEmit', '--strict', '--module', 'NodeNext', '--target',
        'ES2020', 'smoke.mts', 'smoke.cts'], { cwd: consumer, stdio: 'inherit' });
      checkDocExamples(root, consumer, compiler);
    }
    console.log('Packed consumer validation passed for React ' + react);
  } finally {
    rmSync(consumer, { recursive: true, force: true });
  }
}
console.log('Validated release artifact: ' + tarball);
