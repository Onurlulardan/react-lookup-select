import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://react-lookup-select.vercel.app',
  output: 'static',
  integrations: [
    react(),
    starlight({
      title: 'react-lookup-select',
      description: 'A record picker for React applications.',
      logo: { src: './src/assets/mark.svg', replacesTitle: false },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Onurlulardan/react-lookup-select' }],
      editLink: { baseUrl: 'https://github.com/Onurlulardan/react-lookup-select/edit/main/website/' },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/brand.css', './src/styles/docs.css'],
      sidebar: [
        { label: 'Overview', items: [{ label: 'Home', link: '/' }, { label: 'Playground', link: '/playground/' }, { label: 'Introduction', slug: 'docs' }, { label: 'Quick start', slug: 'docs/quick-start' }] },
        { label: 'Selection', items: ['docs/selection', 'docs/value-formats', 'docs/hydration'] },
        { label: 'Data', items: ['docs/data-sources', 'docs/virtualization'] },
        { label: 'Customization', items: ['docs/theming', 'docs/renderers', 'docs/accessibility', 'docs/examples'] },
        { label: 'Reference', items: ['docs/api', 'docs/recipes'] },
      ],
    }),
  ],
  vite: { plugins: [tailwind()], resolve: { dedupe: ['react', 'react-dom'] }, ssr: { noExternal: ['react-lookup-select'] } },
});
