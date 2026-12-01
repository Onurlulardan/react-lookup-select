---
title: "Custom renderers"
description: "Replace UI parts without reimplementing selection state."
---

Column renderers replace the display of individual cells. The data field key still determines built-in local search and sorting.

```tsx
const columns: ColumnDef<Part>[] = [
  { key: 'name', title: 'Part' },
  { key: 'stock', title: 'Stock', render: row => <strong>{row.stock}</strong> },
];
```

Use render props to replace larger UI surfaces. The library supplies data and state transitions; your renderer owns its DOM and presentation.

| Prop | Responsibility |
| --- | --- |
| `renderTrigger` | Receive selected row(s); render an opener |
| `renderModal` | Render dialog, provided header and children |
| `renderHeader` | Replace default title and close control |
| `renderGrid` | Render rows, selection, sort and feedback |
| `renderSearch` | Render search input with value and onChange |
| `renderPagination` | Render page/page-size controls |
| `renderFooter` | Apply, cancel and pending selection actions |

For custom grids, `onRowSelect(row)` toggles a row, not an ID array. Use `selectedIds` and `mapper.getId(row)` to derive selected state; `canToggleRow` accounts for already-selected rows that have become ineligible.

```tsx
<LookupSelect
  data={parts}
  columns={columns}
  mapper={mapper}
  mode="multiple"
  renderGrid={({ data, selectedIds, mapper, onRowSelect, canToggleRow }) => (
    <div>
      {data.map(row => (
        <label key={mapper.getId(row)}>
          <input
            type="checkbox"
            checked={selectedIds.includes(mapper.getId(row))}
            disabled={canToggleRow ? !canToggleRow(row) : false}
            onChange={() => onRowSelect(row)}
          />
          {mapper.getText(row)}
        </label>
      ))}
    </div>
  )}
/>
```

When replacing the modal, render the supplied header (if present) once above children. Your dialog must handle focus trapping, Escape and restoration; use a UI library's accessible dialog component where appropriate. The custom footer must call the supplied confirmation and cancellation handlers and respect disabled confirmation.

A custom trigger should render one native button or explicitly mark the intended opener with `data-lookup-select-trigger` if several buttons are present. Use `type="button"` inside forms.
