# react-lookup-select

[![NPM Version](https://img.shields.io/npm/v/react-lookup-select.svg)](https://www.npmjs.com/package/react-lookup-select)
[![NPM Downloads](https://img.shields.io/npm/dm/react-lookup-select.svg)](https://www.npmjs.com/package/react-lookup-select)
[![License](https://img.shields.io/github/license/Onurlulardan/react-lookup-select.svg)](LICENSE)

An open-source React lookup select and record picker for structured data. Open a searchable modal data grid, select one or more records, and commit the selection explicitly. Supports server-side pagination, async search and typed selection values.

[Website](https://react-lookup-select.vercel.app/) · [Documentation](https://react-lookup-select.vercel.app/docs/) · [Playground](https://react-lookup-select.vercel.app/playground/) · [Changelog](https://react-lookup-select.vercel.app/docs/changelog/)

Read the [record picker vs dropdown guide](https://react-lookup-select.vercel.app/docs/record-picker/) or [server-side multi-select recipe](https://react-lookup-select.vercel.app/docs/remote-selection/) for practical use cases.

## Installation

```sh
npm i react-lookup-select
```

React and React DOM 18 or newer are peer dependencies.

## Usage

```tsx
import { useState } from 'react';
import { LookupSelect } from 'react-lookup-select';
import type { ColumnDef, IdText } from 'react-lookup-select';
import 'react-lookup-select/styles.css';

type Part = { id: number; name: string; stock: number };

const parts: Part[] = [
  { id: 1, name: 'Linear bearing', stock: 7 },
  { id: 2, name: 'Drive belt', stock: 24 },
];
const columns: ColumnDef<Part>[] = [
  { key: 'name', title: 'Part' },
  { key: 'stock', title: 'Stock', sortable: true },
];

export function PartPicker() {
  const [value, setValue] = useState<IdText[]>([]);
  return (
    <LookupSelect
      data={parts}
      columns={columns}
      mapper={{ getId: row => row.id, getText: row => row.name }}
      mode="multiple"
      valueFormat="id-text"
      value={value}
      onChange={setValue}
    />
  );
}
```

## Capabilities

- Single or multiple selection; draft state separated from committed state.
- Controlled and uncontrolled values and modal state.
- Rows, IDs, or ID/text inputs; typed ID/text, row or custom outputs.
- Async data sources with search, sorting, pagination, loading and retry.
- Selection hydration for IDs outside the loaded page.
- Fixed-row virtualization and built-in keyboard navigation.
- Theme tokens, CSS variables, cell renderers and seven UI render props.
- Customizable text and accessible labels.

Read the [API reference](https://react-lookup-select.vercel.app/docs/api/) for prop defaults and the [live examples](https://react-lookup-select.vercel.app/docs/examples/) for integration patterns.

## Compatibility

| Scope | Supported or tested versions |
| --- | --- |
| React and React DOM | 18 and 19. Packed server-rendering checks use 18.3.1 and 19.3.1. |
| TypeScript consumers | 5.4 minimum for `NoInfer`. Packed ESM/CJS declarations and docs examples run against 5.4 and 6.0 for both React majors. |
| Library development and CI | Node 22.23.4+ on the 22 line or 24.15+ on the 24 line. |
| Website and npm release | Node 24.15+ on the 24 line. Release uses npm 11.5.1 or later. |

The package has no Node engines restriction for consumers and its JavaScript build targets ES2020. The development requirements apply to this repository's toolchain.

## Development

From the repository root:

```sh
npm ci
npm run lint
npx tsc --noEmit
npx vitest run
npm run build
npm --prefix website ci
npm run website:dev
```

The Astro site consumes the checked-out package through public exports. Run `npm run dev` in a separate terminal to watch changes to the library. See [website/README.md](website/README.md) for website checks and deployment.

## Releases

Release notes are maintained in [CHANGELOG.md](CHANGELOG.md). Maintainers publish explicitly through the manual GitHub Actions workflow described in [RELEASING.md](RELEASING.md). Website documentation follows the checked-out source; check npm versions before relying on unreleased changes.

## License

MIT
