# Custom Trigger Component

This example shows how to create a completely custom trigger component that replaces the default input-like trigger.

## Custom Trigger Implementation

```tsx
// Custom trigger component
const CustomTrigger = (selectedValue) => {
  const selectedText = selectedValue
    ? selectedValue.name || productMapper.getText(selectedValue)
    : null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 16px',
        border: '2px solid #ddd',
        borderRadius: '8px',
        backgroundColor: 'white',
        cursor: 'pointer',
        minWidth: '300px',
        fontSize: '14px',
        transition: 'all 0.2s ease',
      }}
    >
      <span>🛍️</span>
      <span>{selectedText || 'Choose a product...'}</span>
      <span style={{ marginLeft: 'auto', color: '#666' }}>▼</span>
    </div>
  );
};
```

## Usage with Custom Trigger

```tsx
<LookupSelect
  data={products}
  columns={[
    { key: 'name', title: 'Product', width: 200 },
    { key: 'category', title: 'Category', width: 100 },
    { key: 'price', title: 'Price', width: 100 },
  ]}
  mapper={productMapper}
  mode="single"
  returnShape="id-text"
  renderTrigger={CustomTrigger}  // Use your custom trigger
/>
```

## Key Points

- The **renderTrigger** function receives the currently selected value(s)
- Return any React component as the trigger
- The component automatically handles click events and accessibility
- You can access the selected item properties for rich trigger content
