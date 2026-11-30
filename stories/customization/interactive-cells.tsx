import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { products, productMapper } from '../fixtures/products';
import { PriceCell } from './product-renderers';
import InteractiveCellsDescription from './docs/interactive-cells.md?raw';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Interactive cells (buttons, links)
//
// Example usage:
//
// const ActionButtonsCell = ({ row }) => (
//   <div style={{ display: 'flex', gap: '8px' }}>
//     <button
//       style={{ padding: '4px 8px', fontSize: '12px' }}
//       onClick={(e) => {
//         e.stopPropagation(); // Prevent row selection
//         alert(`View details for ${row.name}`);
//       }}
//     >
//       View
//     </button>
//     <button
//       onClick={(e) => {
//         e.stopPropagation();
//         alert(`Added ${row.name} to cart`);
//       }}
//     >
//       Add
//     </button>
//   </div>
// );
//
// <LookupSelect
//   columns={[
//     { key: 'name', title: 'Product' },
//     {
//       key: 'actions',
//       title: 'Actions',
//       render: (row) => <ActionButtonsCell row={row} />
//     }
//   ]}
// />
export const InteractiveCells: Story = {
  args: {
    data: products,
    columns: [
      { key: 'name', title: 'Product', width: 200 },
      {
        key: 'price',
        title: 'Price',
        width: 100,
        render: (row: any) => <PriceCell row={row} />,
      },
      {
        key: 'actions',
        title: 'Quick Actions',
        width: 150,
        render: (row: any) => (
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
                e.stopPropagation();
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
                e.stopPropagation();
                alert(`Added ${row.name} to cart`);
              }}
            >
              Add
            </button>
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
        story: InteractiveCellsDescription,
      },
    },
  },
};
