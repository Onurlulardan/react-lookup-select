import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { employeeColumns, employeeMapper } from '../fixtures/employees';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Large dataset for testing performance
const generateLargeDataset = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    userId: i + 1,
    name: `User${i + 1}`,
    surname: `Surname${i + 1}`,
    email: `user${i + 1}@company.com`,
    department: [
      'Engineering',
      'Product',
      'Design',
      'Marketing',
      'HR',
      'Sales',
    ][i % 6],
    role: `Role ${i + 1}`,
  }));

export const MultipleLargeDataset: Story = {
  args: {
    data: generateLargeDataset(100),
    columns: employeeColumns,
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with a large dataset (100 items) to test performance and scrolling behavior.',
      },
    },
  },
};
