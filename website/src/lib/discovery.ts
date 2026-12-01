export const projectName = 'react-lookup-select';
export const repository = 'https://github.com/Onurlulardan/react-lookup-select';
export const projectDescription = 'An MIT-licensed React record picker with a searchable modal data grid, single and multiple selection, typed return values, local and async data sources, pagination and virtualization.';

export function projectSchema(site: URL) {
  const home = new URL('/', site).href;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': home + '#website',
        url: home,
        name: projectName,
        description: projectDescription,
        inLanguage: 'en',
        about: { '@id': home + '#source-code' },
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': home + '#source-code',
        name: projectName,
        description: projectDescription,
        url: home,
        codeRepository: repository,
        license: repository + '/blob/main/LICENSE',
        programmingLanguage: ['TypeScript', 'JavaScript'],
        runtimePlatform: 'React 18 or newer',
        isAccessibleForFree: true,
        image: new URL('/social.png', site).href,
        mainEntityOfPage: home,
      },
    ],
  };
}
