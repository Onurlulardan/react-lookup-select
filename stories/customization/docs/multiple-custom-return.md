# Multiple Selection with Custom Return Shape

This example demonstrates multiple selection mode with a custom return shape, perfect for shopping cart or order management scenarios.

## Custom Return Mapping

```tsx
// Define custom return shape
const customReturnMap = {
  map: (product) => ({
    id: product.productId,
    name: product.name,
    price: product.price,
    available: product.inStock,
    total: product.price, // Could calculate quantity * price
  }),
};
```

## Multiple Selection Setup

```tsx
<LookupSelect
  data={products}
  columns={[
    {
      key: 'name',
      title: 'Product',
      width: 200,
      render: (row) => <ProductImageCell row={row} />,
    },
    {
      key: 'price',
      title: 'Price',
      width: 100,
      render: (row) => <PriceCell row={row} />,
    },
    {
      key: 'inStock',
      title: 'Status',
      width: 100,
      render: (row) => <StockStatusCell row={row} />,
    },
  ]}
  mapper={productMapper}
  mode="multiple"           // Enable multiple selection
  returnShape="custom"      // Use custom return shape
  returnMap={customReturnMap}  // Define how to map selected items
  onChange={(selectedItems) => {
    // selectedItems will be an array of custom-shaped objects
    console.log('Selected:', selectedItems);
    // Example output:
    // [
    //   { id: 1, name: 'iPhone 15 Pro', price: 999, available: true, total: 999 },
    //   { id: 3, name: 'AirPods Pro', price: 249, available: true, total: 249 }
    // ]
  }}
/>
```

## Return Shape Options

- **id-text**: `{ id, text }` - Simple ID and display text
- **row**: Complete original data object
- **custom**: Custom-mapped object using `returnMap.map()`
