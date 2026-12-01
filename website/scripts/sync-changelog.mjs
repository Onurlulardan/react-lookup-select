import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const changelog = readFileSync(new URL('CHANGELOG.md', root), 'utf8').replace(/^# Changelog\s*\r?\n/, '');
const destination = fileURLToPath(new URL('../src/content/docs/docs/changelog.md', import.meta.url));
const frontmatter = [
  '---',
  'title: "Changelog"',
  'editUrl: "https://github.com/Onurlulardan/react-lookup-select/edit/main/CHANGELOG.md"',
  'description: "Release notes and upcoming changes for react-lookup-select, including API changes and migration guidance."',
  '---',
  '',
  '**Documentation source version: ' + manifest.version + '.** This is the version declared in the repository, not proof of publication. Check [npm versions](https://www.npmjs.com/package/react-lookup-select?activeTab=versions) before upgrading.',
  '',
].join('\n');
writeFileSync(destination, frontmatter + '\n' + changelog.trimStart() + '\n');
