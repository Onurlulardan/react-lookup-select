import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { projectName, projectDescription, repository } from '../lib/discovery';

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('A canonical site URL is required.');
  const docs = (await getCollection('docs', entry => !entry.data.draft))
    .sort((a, b) => a.id.localeCompare(b.id));
  const url = (path: string) => new URL(path, site).href;
  const lines = [
    '# ' + projectName,
    '',
    '> ' + projectDescription,
    '',
    'The documentation follows the checked-out source. Use the published package version only when it matches the documented API. Input valueFormat and output returnShape are independent.',
    '',
    '## Project',
    '',
    '- [Website](' + url('/') + '): Overview and interactive example.',
    '- [Playground](' + url('/playground/') + '): Real component with configurable props and generated code.',
    '- [Source repository](' + repository + '): Authoritative implementation and release history.',
    '',
    '## Documentation',
    '',
    ...docs.map(entry => {
      const slug = entry.id.replace(/\\/g, '/').replace(/\/index$/, '');
      return '- [' + entry.data.title + '](' + url('/' + slug + '/') + '): ' + (entry.data.description ?? '');
    }),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
