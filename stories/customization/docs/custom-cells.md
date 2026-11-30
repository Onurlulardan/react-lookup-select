# Custom Cell Renderers

This example shows how to create custom cell renderers for different data types. Each column can have its own custom rendering logic.

## Custom Cell Components

```tsx
// Product with image and brand
const ProductImageCell = ({ row }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <img
      src={row.image}
      alt={row.name}
      style={{ width: 32, height: 32, borderRadius: '4px' }}
    />
    <div>
      <div style={{ fontWeight: 600, fontSize: '14px' }}>{row.name}</div>
      <div style={{ fontSize: '12px', color: '#666' }}>{row.brand}</div>
    </div>
  </div>
);

// Price formatting
const PriceCell = ({ row }) => (
  <div style={{ textAlign: 'right', fontWeight: 600 }}>
    ${row.price.toLocaleString()}
  </div>
);

// Rating with stars
const RatingCell = ({ row }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
    <span style={{ color: '#ffa500' }}>★</span>
    <span>{row.rating}</span>
  </div>
);

// Stock status badge
const StockStatusCell = ({ row }) => (
  <span
    style={{
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: row.inStock ? '#e8f5e8' : '#ffe8e8',
      color: row.inStock ? '#2e7d32' : '#c62828',
    }}
  >
    {row.inStock ? 'In Stock' : 'Out of Stock'}
  </span>
);
```

## Usage in LookupSelect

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
      key: 'category',
      title: 'Category',
      width: 100,
      render: (row) => <CategoryBadgeCell row={row} />,
    },
    {
      key: 'price',
      title: 'Price',
      width: 100,
      render: (row) => <PriceCell row={row} />,
    },
    {
      key: 'rating',
      title: 'Rating',
      width: 80,
      render: (row) => <RatingCell row={row} />,
    },
    {
      key: 'inStock',
      title: 'Status',
      width: 100,
      render: (row) => <StockStatusCell row={row} />,
    },
  ]}
  mapper={productMapper}
  mode="single"
  returnShape="id-text"
/>
```
