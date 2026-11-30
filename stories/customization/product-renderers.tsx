import { productMapper } from '../fixtures/products';

// Custom cell renderers
export const ProductImageCell = ({ row }: { row: any }) => (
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

export const PriceCell = ({ row }: { row: any }) => (
  <div style={{ textAlign: 'right', fontWeight: 600 }}>
    ${row.price.toLocaleString()}
  </div>
);

export const RatingCell = ({ row }: { row: any }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
    <span style={{ color: '#ffa500' }}>★</span>
    <span>{row.rating}</span>
  </div>
);

export const StockStatusCell = ({ row }: { row: any }) => (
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

export const CategoryBadgeCell = ({ row }: { row: any }) => (
  <span
    style={{
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      backgroundColor: row.category === 'Electronics' ? '#e3f2fd' : '#f3e5f5',
      color: row.category === 'Electronics' ? '#1976d2' : '#7b1fa2',
    }}
  >
    {row.category}
  </span>
);

// Custom trigger component
export const CustomTrigger = (selectedValue: any) => {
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
