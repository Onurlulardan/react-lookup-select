---
title: "Integration recipes"
description: "Compose the picker with your own form and UI primitives."
---

## Form field with an ID

Store an ID in the parent form. Convert the returned ID/text pair in onChange and provide a complete row through hydrationRows when it is not in the current dataset.

```tsx
<LookupSelect
  dataSource={loadParts}
  columns={columns}
  mapper={mapper}
  valueFormat="ids"
  value={partId}
  hydrationRows={selectedPart ? [selectedPart] : []}
  onChange={value => setPartId(value?.id ?? null)}
/>
```

## Existing design system

The easiest integration with Ant Design, Material UI, or another design system is to use the default picker inside your form and adapt theme tokens. A deeper integration can replace the grid or dialog using the render contracts in [Custom renderers](/docs/renderers/).

Do not pass third-party selection callbacks directly to onRowSelect: most table libraries emit arrays of keys, whereas LookupSelect expects one row to toggle. Translate the event explicitly, honor eligibility, and preserve selection across pages.

## Troubleshooting

- **A controlled selection never changes:** update the parent value in onChange.
- **An ID-only initial value cannot be confirmed:** supply hydrationRows or use a valid ID/text input for ID/text output.
- **The remote list reloads repeatedly:** stabilize the dataSource callback.
- **The modal looks unstyled:** import the package CSS, and style the portal via classNames.modal or theme tokens.
- **A virtual row clips its contents:** set an appropriate fixed virtualRowHeight.
