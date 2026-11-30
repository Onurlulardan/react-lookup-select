import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import type { QueryState, DataSourceResult } from '../../src/index';
import { mockCustomers, customerColumns, customerMapper, createMockDataSource, createFastDataSource, createSlowDataSource } from '../fixtures/customers';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Fast server response
export const FastServerResponse: Story = {
  args: {
    dataSource: createFastDataSource(mockCustomers),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Server-side data source with fast response time (100ms). Good for testing responsive UX.',
      },
    },
  },
};

// Slow server response
export const SlowServerResponse: Story = {
  args: {
    dataSource: createSlowDataSource(mockCustomers),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Server-side data source with slow response time (2s). Shows loading states and spinners.',
      },
    },
  },
};

// Server-side with error simulation
const createErrorDataSource = () => {
  return async (query: QueryState): Promise<DataSourceResult<any>> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Simulate occasional errors
    if (Math.random() < 0.3) {
      throw new Error('Failed to fetch data from server');
    }

    return createMockDataSource(mockCustomers.slice(0, 50))(query);
  };
};

export const ServerSideWithErrors: Story = {
  args: {
    dataSource: createErrorDataSource(),
    columns: customerColumns,
    mapper: customerMapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Server-side data source that occasionally fails (30% chance). Shows error handling and retry mechanisms.',
      },
    },
  },
};
