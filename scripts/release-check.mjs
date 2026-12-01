import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import process from 'node:process';
import console from 'node:console';

const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const version = process.env.RELEASE_VERSION ?? '';
assert(/^\d+\.\d+\.\d+$/.test(version), 'Enter a stable version in MAJOR.MINOR.PATCH format.');
assert.equal(manifest.version, version, 'Version input must match package.json on main.');
assert.equal(lock.version, version, 'Root lockfile version mismatch.');
assert.equal(lock.packages[''].version, version, 'Root lockfile package version mismatch.');
assert.equal(manifest.name, 'react-lookup-select');

if (process.argv.includes('--notes')) {
  const changelog = readFileSync('CHANGELOG.md', 'utf8');
  const heading = '## [' + version + ']';
  const lines = changelog.split(/\r?\n/);
  const index = lines.findIndex(line => line === heading || line.startsWith(heading + ' - '));
  assert(index >= 0, 'Add a versioned release entry to CHANGELOG.md before publishing.');
  const next = lines.findIndex((line, i) => i > index && line.startsWith('## '));
  const notes = lines.slice(index + 1, next < 0 ? undefined : next).join('\n').trim();
  assert(notes, 'Release notes must not be empty.');
  mkdirSync('release-artifacts', { recursive: true });
  writeFileSync('release-artifacts/notes.md', notes + '\n');
}

if (process.argv.includes('--registry')) {
  const response = await globalThis.fetch('https://registry.npmjs.org/' + manifest.name, {
    headers: { Accept: 'application/vnd.npm.install-v1+json' },
    signal: globalThis.AbortSignal.timeout(30_000),
  });
  assert(response.status !== 404, 'Package is not registered. Follow the first-publication steps in RELEASING.md to establish ownership and configure OIDC.');
  assert(response.ok, 'Registry lookup failed: HTTP ' + response.status);
  const registry = await response.json();
  assert(!registry.versions?.[version], 'This version already exists on npm; versions are immutable.');
  const latest = registry['dist-tags']?.latest;
  if (latest && /^\d+\.\d+\.\d+$/.test(latest)) {
    const a = version.split('.').map(Number);
    const b = latest.split('.').map(Number);
    const first = a.findIndex((value, i) => value !== b[i]);
    assert(first >= 0 && a[first] > b[first], 'Version must be newer than the current latest: ' + latest);
  }
}
console.log('Release version verified: ' + version);
