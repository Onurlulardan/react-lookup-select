# Website

From the repository root, use Node 22:

```sh
npm ci
npm run build
npm --prefix website install
npm --prefix website run dev
npm --prefix website run check
npm --prefix website run build
```

The site consumes the checked-out package via `file:..` and its public exports. Rebuild the library after changing `src/` (or run the library's watch command in a separate terminal). The website is not part of the npm package.

Vercel: use repository root, the root `vercel.json` and Node 22. Static output is `website/dist`. No server adapter or credentials are necessary.

Docs are in `src/content/docs/docs` so that Starlight routes live under `/docs/`. The interactive examples import the public library API; the playground uses an in-memory mock endpoint.
