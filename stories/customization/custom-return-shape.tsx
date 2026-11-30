import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { products, productMapper } from '../fixtures/products';
import { ProductImageCell, PriceCell, StockStatusCell } from './product-renderers';
import MultipleCustomReturnDescription from './docs/multiple-custom-return.md?raw';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Multiple selection with custom return
//
// Example usage:
//
// const customReturnMap = {
//   map: (product) => ({
//     id: product.productId,
//     name: product.name,
//     price: product.price,
//     available: product.inStock,
//     total: product.price
//   })
// };
//
// <LookupSelect
//   data={products}
//   columns={columns}
//   mapper={productMapper}
//   mode="multiple"
//   returnShape="custom"
//   returnMap={customReturnMap}
//   onChange={(selectedItems) => {
//     // selectedItems = array of custom-shaped objects
//     console.log('Selected:', selectedItems);
//   }}
// />
export const MultipleCustomReturn: Story = {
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
        key: 'price',
        title: 'Price',
        width: 100,
        render: (row: any) => <PriceCell row={row} />,
      },
      {
        key: 'inStock',
        title: 'Status',
        width: 100,
        render: (row: any) => <StockStatusCell row={row} />,
      },
    ],
    mapper: productMapper,
    mode: 'multiple',
    returnShape: 'custom',
    returnMap: {
      map: (product: any) => ({
        id: product.productId,
        name: product.name,
        price: product.price,
        available: product.inStock,
        total: product.price, // This could be calculated based on quantity
      }),
    },
  },
  parameters: {
    docs: {
      description: {
        story: MultipleCustomReturnDescription,
      },
    },
  },
};
