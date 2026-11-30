# Custom Rendering Examples

This page showcases comprehensive custom rendering capabilities of the LookupSelect component. You can customize:

- **Cell Renderers**: Custom components for table cells with rich content
- **Trigger Component**: Custom trigger button/input design
- **Modal Component**: Complete modal customization with portals
- **Grid Component**: Transform table into cards, lists, or any layout
- **Search Component**: Custom search interfaces with branding
- **Footer Component**: Custom action areas with statistics
- **Header Component**: Custom modal headers and titles
- **Pagination**: Custom pagination controls and navigation
- **Rich Content**: Images, badges, buttons, and interactive elements
- **Theming**: Consistent styling across all components

## Basic Usage

```tsx
import { LookupSelect } from 'react-lookup-select';

<LookupSelect
  data={products}
  columns={[
    {
      key: 'name',
      title: 'Product',
      render: (row) => <CustomProductCell row={row} />
    }
  ]}
  mapper={{ getId: (item) => item.id, getText: (item) => item.name }}
  renderTrigger={CustomTrigger}
/>
```
