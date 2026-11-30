import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { products, productMapper } from '../fixtures/products';
import { CustomTrigger } from './product-renderers';
import CustomTriggerRenderDescription from './docs/custom-trigger-render.md?raw';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Custom trigger rendering
//
// Example usage:
//
// const CustomTrigger = (selectedValue) => {
//   const selectedText = selectedValue?.name || 'Choose a product...';
//   return (
//     <div style={{
//       display: 'flex', alignItems: 'center', gap: '8px',
//       padding: '12px 16px', border: '2px solid #ddd', borderRadius: '8px'
//     }}>
//       <span>🛍️</span>
//       <span>{selectedText}</span>
//       <span style={{ marginLeft: 'auto' }}>▼</span>
//     </div>
//   );
// };
//
// <LookupSelect
//   data={products}
//   columns={columns}
//   mapper={productMapper}
//   renderTrigger={CustomTrigger}  // Use custom trigger
// />
export const CustomTriggerRender: Story = {
  args: {
    data: products,
    columns: [
      { key: 'name', title: 'Product', width: 200 },
      { key: 'category', title: 'Category', width: 100 },
      { key: 'price', title: 'Price', width: 100 },
    ],
    mapper: productMapper,
    mode: 'single',
    returnShape: 'id-text',
    renderTrigger: CustomTrigger,
  },
  parameters: {
    docs: {
      description: {
        story: CustomTriggerRenderDescription,
      },
    },
  },
};
