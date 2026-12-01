import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join } from 'node:path';
import process from 'node:process';

const docsDirectory = 'website/src/content/docs/docs';
const partType = 'type Part = { id: number; name: string; code: string; stock: number };';
const common = [
  "import { LookupSelect } from 'react-lookup-select';",
  "import type { ColumnDef, ValueMapper } from 'react-lookup-select';",
  partType,
  'const parts: Part[] = [{ id: 42, name: "Bearing", code: "P-42", stock: 12 }];',
  'const columns: ColumnDef<Part>[] = [{ key: "name", title: "Part" }];',
  'const mapper: ValueMapper<Part> = { getId: part => part.id, getText: part => part.name };',
].join('\n');
const remote = [
  "import type { DataSourceFn } from 'react-lookup-select';",
  'const loadParts: DataSourceFn<Part> = async () => ({ rows: parts, total: parts.length });',
].join('\n');
const fixtures = {
  'accessibility-1': common,
  'data-sources-1': partType,
  'hydration-1': common + '\n' + remote + '\nconst previouslyLoadedParts = parts;\nfunction save(_rows: Part[]) {}',
  'recipes-1': common + '\n' + remote + '\n' + [
    "import type { RowId } from 'react-lookup-select';",
    'declare const partId: RowId | null;',
    'declare const selectedPart: Part | undefined;',
    'declare function setPartId(id: RowId | null): void;',
  ].join('\n'),
  'renderers-1': "import type { ColumnDef } from 'react-lookup-select';\n" + partType,
  'renderers-2': common,
  'selection-1': common + "\nimport { useState } from 'react';\nimport type { IdText } from 'react-lookup-select';",
  'theming-1': common,
  'value-formats-1': common,
  'virtualization-1': common,
};
const thirdParty = new Map([
  ['recipes-2', "from 'antd'"],
  ['recipes-3', "from '@mui/material'"],
]);

export function checkDocExamples(root, consumer, compiler) {
  const requireFromConsumer = createRequire(join(consumer, 'package.json'));
  const paths = ['readme.md', ...readdirSync(join(root, docsDirectory))
    .filter(file => /\.mdx?$/.test(file) && file !== 'changelog.md')
    .map(file => join(docsDirectory, file))];
  const files = [];
  const usedFixtures = new Set();
  const skipped = new Set();
  for (const path of paths) {
    const source = readFileSync(join(root, path), 'utf8');
    let index = 0;
    for (const match of source.matchAll(/^```(tsx|ts)(?: ([\w-]+))?\r?\n([\s\S]*?)^```\s*$/gm)) {
      const [, language, annotation, example] = match;
      const name = basename(path).replace(/\.mdx?$/, '') + '-' + ++index;
      if (annotation === 'third-party') {
        const dependency = thirdParty.get(name);
        assert(dependency && example.includes(dependency), 'Unexpected third-party example: ' + name);
        skipped.add(name);
        continue;
      }
      assert(!annotation, 'Unknown documentation example annotation: ' + annotation);
      for (const [, specifier] of example.matchAll(/^import\s+['"]([^'"]+\.css)['"]/gm)) {
        requireFromConsumer.resolve(specifier);
      }
      const fixture = fixtures[name];
      if (fixture) usedFixtures.add(name);
      const file = 'docs-' + name + '.' + language;
      writeFileSync(join(consumer, file), 'export {};\n' + (fixture ?? '') + '\n' + example);
      files.push(file);
    }
  }
  assert(files.length > 0, 'No documentation examples found');
  assert.deepEqual(usedFixtures, new Set(Object.keys(fixtures)), 'Update scaffolding when examples move');
  assert.deepEqual(skipped, new Set(thirdParty.keys()), 'Review changes to third-party examples');
  execFileSync(process.execPath, [compiler, '--noEmit', '--strict',
    '--module', 'NodeNext', '--target', 'ES2020', '--jsx', 'react-jsx', ...files],
  { cwd: consumer, stdio: 'inherit' });
  console.log('Compiled ' + files.length + ' documentation examples against the packed package');
}
