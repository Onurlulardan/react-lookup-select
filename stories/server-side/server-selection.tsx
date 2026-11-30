import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { mockCustomers, customerColumns, customerMapper, createMockDataSource } from '../fixtures/customers';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Basic server-side single selection
//
// Example usage:
//
// const dataSource = {
//   fetchData: async (query, page, pageSize) => {
//     const response = await fetch(`/api/customers?query=${query}&page=${page}&size=${pageSize}`);
//     const data = await response.json();
//     return {
//       data: data.customers,
//       total: data.total,
//       hasMore: data.hasMore
//     };
//   }
// };
//
// <LookupSelect
//   dataSource={dataSource}  // Use server-side data source instead of static data
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   onQueryChange={(searchQuery) => {
//     console.log('User is searching for:', searchQuery);
//   }}
//   onChange={(selected) => {
//     console.log('Selected customer:', selected);
//   }}
// />
export const ServerSideSingle: Story = {
  args: {
    dataSource: createMockDataSource(mockCustomers),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Single selection with server-side data source. Data is loaded asynchronously with pagination (20 items per page).',
      },
    },
  },
};

// Server-side multiple selection
//
// Example usage:
//
// <LookupSelect
//   dataSource={dataSource}
//   columns={columns}
//   mapper={mapper}
//   mode="multiple"  // Multiple selection with server-side data
//   returnShape="id-text"
//   onQueryChange={(searchQuery) => {
//     // Called when user types in search box
//     console.log('Searching server for:', searchQuery);
//   }}
//   onChange={(selectedItems) => {
//     // selectedItems = [{ id: 1, text: 'Customer A' }, { id: 3, text: 'Customer C' }]
//     console.log('Selected customers:', selectedItems);
//   }}
// />
export const ServerSideMultiple: Story = {
  args: {
    dataSource: createMockDataSource(mockCustomers),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'multiple',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with server-side data source. Users can select multiple customers across different pages.',
      },
    },
  },
};

// Server-side returning full objects
export const ServerSideReturnRows: Story = {
  args: {
    dataSource: createMockDataSource(mockCustomers),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'multiple',
    returnShape: 'row',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Server-side multiple selection returning full customer objects instead of id-text pairs.',
      },
    },
  },
};
