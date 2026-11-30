import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { mockCustomers, customerColumns, customerMapper, createMockDataSource } from '../fixtures/customers';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Server-side with search functionality
export const ServerSideWithSearch: Story = {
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
          'Server-side data with search functionality. Type in the search box to filter customers on the server.',
      },
    },
  },
};

// Server-side with sorting
export const ServerSideWithSorting: Story = {
  args: {
    dataSource: createMockDataSource(mockCustomers),
    columns: customerColumns.map((col) => ({ ...col, sortable: true })),
    mapper: customerMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Server-side data with sortable columns. Click on column headers to sort data on the server.',
      },
    },
  },
};

// Server-side with custom page size
export const CustomPageSize: Story = {
  args: {
    dataSource: createMockDataSource(mockCustomers),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'single',
    returnShape: 'id-text',
    pageSize: 10,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Server-side data with custom page size (10 items). Smaller pages load faster but require more navigation.',
      },
    },
  },
};
