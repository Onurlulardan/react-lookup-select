import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { employees, employeeColumns, employeeMapper } from '../fixtures/employees';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Multiple selection returning full row objects
export const MultipleReturnRows: Story = {
  args: {
    data: employees,
    columns: employeeColumns,
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'row',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection that returns full employee objects instead of id-text pairs.',
      },
    },
  },
};

// Multiple selection with custom return mapping
export const MultipleCustomReturn: Story = {
  args: {
    data: employees,
    columns: employeeColumns,
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'custom',
    returnMap: {
      map: (employee: any) => ({
        employeeId: employee.userId,
        fullName: `${employee.name} ${employee.surname}`,
        department: employee.department,
        contact: employee.email,
      }),
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with custom return shape - returns structured objects with specific fields.',
      },
    },
  },
};
