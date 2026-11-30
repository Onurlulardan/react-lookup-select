import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { products, productMapper } from '../fixtures/products';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Themed custom rendering
export const ThemedCustomRender: Story = {
  args: {
    data: products,
    columns: [
      {
        key: 'name',
        title: 'Product',
        width: 200,
        render: (row: any) => (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 8px',
              borderRadius: '6px',
              backgroundColor: '#f8f9fa',
            }}
          >
            <img
              src={row.image}
              alt={row.name}
              style={{ width: 24, height: 24, borderRadius: '50%' }}
            />
            <span style={{ fontSize: '14px', fontWeight: 500 }}>
              {row.name}
            </span>
          </div>
        ),
      },
      {
        key: 'price',
        title: 'Price',
        width: 100,
        render: (row: any) => (
          <div
            style={{
              padding: '4px 8px',
              backgroundColor: '#e8f5e8',
              borderRadius: '4px',
              textAlign: 'center',
              color: '#2e7d32',
              fontWeight: 600,
              fontSize: '13px',
            }}
          >
            ${row.price}
          </div>
        ),
      },
    ],
    mapper: productMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Themed custom rendering with consistent styling and color schemes across all cells.',
      },
    },
  },
};
