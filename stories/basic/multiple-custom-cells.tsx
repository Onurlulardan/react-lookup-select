import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { employees, employeeMapper } from '../fixtures/employees';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Multiple selection with custom cell renderers
export const MultipleWithCustomCells: Story = {
  args: {
    data: employees,
    columns: [
      { key: 'name', title: 'First Name', width: 100 },
      { key: 'surname', title: 'Last Name', width: 100 },
      {
        key: 'department',
        title: 'Department',
        width: 120,
        render: (employee: any) => (
          <span
            style={{
              padding: '4px 8px',
              borderRadius: '4px',
              backgroundColor:
                employee.department === 'Engineering'
                  ? '#e3f2fd'
                  : employee.department === 'Product'
                    ? '#f3e5f5'
                    : employee.department === 'Design'
                      ? '#e8f5e8'
                      : '#fff3e0',
              fontSize: '12px',
            }}
          >
            {employee.department}
          </span>
        ),
      },
      { key: 'role', title: 'Role', width: 150 },
      { key: 'email', title: 'Email', width: 200 },
    ],
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with custom cell renderer for the department column - shows colored badges.',
      },
    },
  },
};
