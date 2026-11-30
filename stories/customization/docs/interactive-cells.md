# Interactive Cell Components

This example demonstrates how to add interactive elements like buttons, links, or other clickable components within table cells.

## Interactive Cell Implementation

```tsx
// Cell with interactive buttons
const ActionButtonsCell = ({ row }) => (
  <div style={{ display: 'flex', gap: '8px' }}>
    <button
      style={{
        padding: '4px 8px',
        fontSize: '12px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        backgroundColor: 'white',
        cursor: 'pointer',
      }}
      onClick={(e) => {
        e.stopPropagation(); // Prevent row selection
        alert(`View details for ${row.name}`);
      }}
    >
      View
    </button>
    <button
      style={{
        padding: '4px 8px',
        fontSize: '12px',
        border: '1px solid #007acc',
        borderRadius: '4px',
        backgroundColor: '#007acc',
        color: 'white',
        cursor: 'pointer',
      }}
      onClick={(e) => {
        e.stopPropagation(); // Prevent row selection
        alert(`Added ${row.name} to cart`);
      }}
    >
      Add
    </button>
  </div>
);
```

## Usage with Interactive Cells

```tsx
<LookupSelect
  data={products}
  columns={[
    { key: 'name', title: 'Product', width: 200 },
    {
      key: 'price',
      title: 'Price',
      width: 100,
      render: (row) => <PriceCell row={row} />,
    },
    {
      key: 'actions',
      title: 'Quick Actions',
      width: 150,
      render: (row) => <ActionButtonsCell row={row} />,
    },
  ]}
  mapper={productMapper}
  mode="single"
  returnShape="id-text"
/>
```

## Important Notes

1. **Event Propagation**: Use `e.stopPropagation()` in button click handlers to prevent row selection
2. **Accessibility**: Add proper `aria-label` attributes for screen readers
3. **Styling**: Interactive elements should have hover and focus states
4. **Event Handling**: Button clicks won't interfere with the lookup selection logic
