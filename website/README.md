# Website

From the repository root, use Node 24.15 or later on the Node 24 line:

```sh
npm ci
npm run build
npm --prefix website ci
npm --prefix website run dev
npm --prefix website run check
npm --prefix website run build
```

The site consumes the checked-out package via `file:..` and its public exports. Rebuild the library after changing `src/` (or run the library's watch command in a separate terminal). The website is not part of the npm package.

For Vercel, use the repository root, the root `vercel.json` and Node 24. Static output is `website/dist`.

Docs are in `src/content/docs/docs` so that Starlight routes live under `/docs/`. The interactive examples import the public library API; the playground uses an in-memory mock endpoint.

Run `npm run check:package` after the library build to compile TypeScript fences from the README and documentation against the packed library. Keep runnable examples in ordinary `ts` or `tsx` fences. Short fragments receive typed scaffolding in `scripts/check-doc-examples.mjs`. The two untested third-party dialog sketches are marked `tsx third-party`. The example fetch URLs describe API contracts for the reader to implement.

## Browser checks

After building the website, run:

```sh
cd website
npx playwright install chromium
npm run test:e2e
```

The Playwright suite runs against the built Astro site, not the development server. CI uploads desktop/mobile screenshots and failure traces. Library unit tests remain in the root Vitest suite.

## Migration notes

The former Storybook scenarios are consolidated rather than reproduced as a second story catalog: selection modes and output formats are in the selection guides, preselected and hydrated values and renderer variants are in Live examples, network latency and failure cases and 1K–25K record sizes are configurable in Playground, and theming and virtualization each have their own guide. Existing standalone examples under the repository's `examples/` directory remain available.

## Search and AI discovery

See [SEARCH.md](SEARCH.md) for the production launch checklist, search crawler policy, IndexNow command, measurement plan and source references. CI validates canonical HTML, metadata, robots, sitemap, social image and the optional llms.txt guide.

## Release notes

The Starlight changelog is generated from the repository-root `CHANGELOG.md` by the predev, precheck and prebuild npm scripts. Edit only the root file; the generated page is ignored by Git. Follow [RELEASING.md](../RELEASING.md) for the manual npm release workflow. Vercel still deploys the website from source independently of publication.
