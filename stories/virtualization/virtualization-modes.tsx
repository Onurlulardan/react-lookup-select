import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { smallDataset, largeDataset, performanceColumns, userMapper } from '../fixtures/virtualized-users';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Multiple selection with large dataset
export const MultipleSelection_10K: Story = {
  args: {
    data: largeDataset,
    columns: performanceColumns,
    mapper: userMapper,
    mode: 'multiple',
    returnShape: 'id-text',
    virtualization: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with 10K records. Tests checkbox performance and selection state management.',
      },
    },
  },
};

// Performance comparison - Non-virtualized (use with caution)
export const NonVirtualized_1K: Story = {
  args: {
    data: smallDataset,
    columns: performanceColumns,
    mapper: userMapper,
    mode: 'single',
    returnShape: 'id-text',
    virtualization: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          '1K records WITHOUT virtualization. Compare performance with virtualized version. ⚠️ May be slow!',
      },
    },
  },
};

// Search performance with large dataset
export const SearchPerformance_10K: Story = {
  args: {
    data: largeDataset,
    columns: performanceColumns,
    mapper: userMapper,
    mode: 'single',
    returnShape: 'id-text',
    virtualization: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          '10K records with virtualization and search. Tests search filtering performance on large datasets.',
      },
    },
  },
};
