import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { smallDataset, mediumDataset, largeDataset, extraLargeDataset, performanceColumns, userMapper } from '../fixtures/virtualized-users';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// 1K records - Small dataset
//
// Example usage:
//
// const generateLargeDataset = (size) => {
//   return Array.from({ length: size }, (_, i) => ({
//     id: i + 1,
//     name: `User ${i + 1}`,
//     email: `user${i + 1}@example.com`,
//     department: departments[i % departments.length],
//     location: locations[i % locations.length]
//   }));
// };
//
// const largeData = generateLargeDataset(1000);
//
// <LookupSelect
//   data={largeData}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   virtualization={true}  // Enable virtualization for performance
//   onChange={(selected) => {
//     console.log('Selected from 1K records:', selected);
//   }}
// />
export const SmallDataset_1K: Story = {
  args: {
    data: smallDataset,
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
          '1,000 records with virtualization enabled. Good baseline for performance comparison.',
      },
    },
  },
};

// 5K records - Medium dataset
//
// Example usage:
//
// const mediumData = generateLargeDataset(5000);
//
// <LookupSelect
//   data={mediumData}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   virtualization={true}  // Essential for 5K+ records
//   onChange={(selected) => {
//     console.log('Selected from 5K records:', selected);
//   }}
// />
//
// Performance tip: Always enable virtualization for datasets > 1000 records
export const MediumDataset_5K: Story = {
  args: {
    data: mediumDataset,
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
          '5,000 records with virtualization. Tests scrolling performance with moderate load.',
      },
    },
  },
};

// 10K records - Large dataset
//
// Example usage:
//
// const largeData = generateLargeDataset(10000);
//
// <LookupSelect
//   data={largeData}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   virtualization={true}  // Required for 10K+ records
//   onChange={(selected) => {
//     console.log('Selected from 10K records:', selected);
//   }}
// />
//
// Performance: Virtualization renders only visible rows (~15-20)
// instead of all 10,000 DOM elements
export const LargeDataset_10K: Story = {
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
          '10,000 records with virtualization. Tests performance with large datasets.',
      },
    },
  },
};

// 25K records - Extra large dataset
//
// Example usage:
//
// const extraLargeData = generateLargeDataset(25000);
//
// <LookupSelect
//   data={extraLargeData}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   virtualization={true}  // Critical for 25K+ records
//   onChange={(selected) => {
//     console.log('Selected from 25K records:', selected);
//   }}
// />
//
// Note: Without virtualization, 25K records would create 25,000 DOM elements
// causing browser performance issues. Virtualization keeps it performant.
export const ExtraLargeDataset_25K: Story = {
  args: {
    data: extraLargeDataset,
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
          '25,000 records with virtualization. Stress test for maximum performance.',
      },
    },
  },
};
