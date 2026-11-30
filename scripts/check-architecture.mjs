import console from 'node:console';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { collectFeatureBoundaries } from './feature-boundaries.mjs';
import { dependencyGraph, findCycles } from './module-dependencies.mjs';
import { physicalLines, sourceFiles } from './source-files.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const limit = 200;
const sources = new Map(sourceFiles(root).map((file) => [file, readFileSync(resolve(root, file), 'utf8')]));
const oversized = [];
for (const [file, source] of sources) {
  const count = physicalLines(source);
  if (count > limit) oversized.push(`${file}: ${count} physical lines (limit ${limit}).`);
}

const { graph: modules, issues: resolutionIssues } = dependencyGraph(sources, root);
const { issues, features } = collectFeatureBoundaries(modules);
issues.push(...resolutionIssues);
for (const cycle of findCycles(modules)) issues.push(`Module cycle: ${cycle.join(' → ')}`);
for (const cycle of findCycles(features)) issues.push(`Feature cycle: ${cycle.join(' → ')}`);

if (oversized.length || issues.length) {
  for (const issue of [...oversized, ...issues]) console.error(issue);
  process.exitCode = 1;
} else {
  console.log(`Checked ${sources.size} handwritten files: all at most ${limit} lines.`);
  console.log(`Checked ${features.size} features: import boundaries and dependency graphs passed.`);
}
