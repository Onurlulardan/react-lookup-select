import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://react-lookup-select.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    starlight({
      title: 'react-lookup-select',
      description: 'React lookup select documentation: searchable modal data grid, typed selection, server-side pagination and virtualization.',
      head: [
        { tag: 'meta', attrs: { name: 'robots', content: 'max-image-preview:large, max-snippet:-1' } },
        { tag: 'meta', attrs: { property: 'og:site_name', content: 'react-lookup-select' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://react-lookup-select.vercel.app/social.png' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'react-lookup-select — searchable React record picker' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
      ],
      logo: { src: './src/assets/mark.svg', replacesTitle: false },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Onurlulardan/react-lookup-select' }],
      editLink: { baseUrl: 'https://github.com/Onurlulardan/react-lookup-select/edit/main/website/' },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/brand.css', './src/styles/docs.css'],
      sidebar: [
        { label: 'Overview', items: [{ label: 'Home', link: '/' }, { label: 'Playground', link: '/playground/' }, { label: 'Introduction', slug: 'docs' }, { label: 'Quick start', slug: 'docs/quick-start' }] },
        { label: 'Selection', items: ['docs/record-picker', 'docs/selection', 'docs/value-formats', 'docs/hydration'] },
        { label: 'Data', items: ['docs/data-sources', 'docs/remote-selection', 'docs/virtualization'] },
        { label: 'Customization', items: ['docs/theming', 'docs/renderers', 'docs/accessibility', 'docs/examples'] },
        { label: 'Reference', items: ['docs/api', 'docs/recipes', 'docs/changelog'] },
      ],
    }),
  ],
  vite: { plugins: [tailwind()], resolve: { dedupe: ['react', 'react-dom'] }, ssr: { noExternal: ['react-lookup-select'] } },
});
