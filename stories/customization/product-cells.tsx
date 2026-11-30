import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { products, productMapper } from '../fixtures/products';
import { ProductImageCell, PriceCell, RatingCell, StockStatusCell, CategoryBadgeCell } from './product-renderers';
import CustomCellsDescription from './docs/custom-cells.md?raw';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Basic custom cell rendering
//
// Example usage:
//
// const ProductImageCell = ({ row }) => (
//   <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//     <img src={row.image} alt={row.name} style={{ width: 32, height: 32 }} />
//     <div>
//       <div style={{ fontWeight: 600 }}>{row.name}</div>
//       <div style={{ color: '#666' }}>{row.brand}</div>
//     </div>
//   </div>
// );
//
// <LookupSelect
//   data={products}
//   columns={[
//     {
//       key: 'name',
//       title: 'Product',
//       render: (row) => <ProductImageCell row={row} />,
//     }
//   ]}
//   mapper={productMapper}
// />
export const CustomCells: Story = {
  args: {
    data: products,
    columns: [
      {
        key: 'name',
        title: 'Product',
        width: 200,
        render: (row: any) => <ProductImageCell row={row} />,
      },
      {
        key: 'category',
        title: 'Category',
        width: 100,
        render: (row: any) => <CategoryBadgeCell row={row} />,
      },
      {
        key: 'price',
        title: 'Price',
        width: 100,
        render: (row: any) => <PriceCell row={row} />,
      },
      {
        key: 'rating',
        title: 'Rating',
        width: 80,
        render: (row: any) => <RatingCell row={row} />,
      },
      {
        key: 'inStock',
        title: 'Status',
        width: 100,
        render: (row: any) => <StockStatusCell row={row} />,
      },
    ],
    mapper: productMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story: CustomCellsDescription,
      },
    },
  },
};

// Rich product display
export const RichProductDisplay: Story = {
  args: {
    data: products,
    columns: [
      {
        key: 'name',
        title: 'Product Details',
        width: 300,
        render: (row: any) => (
          <div style={{ display: 'flex', gap: '12px', padding: '8px 0' }}>
            <img
              src={row.image}
              alt={row.name}
              style={{ width: 48, height: 48, borderRadius: '8px' }}
            />
            <div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '16px',
                  marginBottom: '4px',
                }}
              >
                {row.name}
              </div>
              <div
                style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
              >
                {row.description}
              </div>
              <div
                style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
              >
                <span style={{ fontSize: '14px', fontWeight: 600 }}>
                  ${row.price}
                </span>
                <span style={{ color: '#ffa500', fontSize: '14px' }}>
                  ★ {row.rating}
                </span>
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        title: 'Category',
        width: 120,
        render: (row: any) => <CategoryBadgeCell row={row} />,
      },
      {
        key: 'inStock',
        title: 'Availability',
        width: 120,
        render: (row: any) => <StockStatusCell row={row} />,
      },
    ],
    mapper: productMapper,
    mode: 'single',
    returnShape: 'row',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Rich product display with detailed information, images, and comprehensive product cards.',
      },
    },
  },
};
