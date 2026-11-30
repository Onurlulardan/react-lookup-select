import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { employees, employeeColumns, employeeMapper } from '../fixtures/employees';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Basic multiple selection
//
// Example usage:
//
// const employees = [
//   { empId: 1, name: 'John', surname: 'Doe', department: 'Engineering' },
//   { empId: 2, name: 'Jane', surname: 'Smith', department: 'Marketing' },
//   { empId: 3, name: 'Bob', surname: 'Johnson', department: 'Sales' }
// ];
//
// const mapper = {
//   getId: (emp) => emp.empId,
//   getText: (emp) => `${emp.name} ${emp.surname}`
// };
//
// <LookupSelect
//   data={employees}
//   columns={columns}
//   mapper={mapper}
//   mode="multiple"  // Enable multiple selection with checkboxes
//   returnShape="id-text"
//   onChange={(selectedItems) => {
//     // selectedItems = [{ id: 1, text: 'John Doe' }, { id: 2, text: 'Jane Smith' }]
//     console.log('Selected employees:', selectedItems);
//   }}
// />
export const BasicMultiple: Story = {
  args: {
    data: employees,
    columns: employeeColumns,
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Basic multiple selection with checkbox functionality. Users can select multiple employees.',
      },
    },
  },
};

// Multiple selection with pre-selected values
//
// Example usage:
//
// <LookupSelect
//   data={employees}
//   columns={columns}
//   mapper={mapper}
//   mode="multiple"
//   returnShape="id-text"
//   value={[  // Pre-selected employees
//     { id: 1, text: 'John Doe' },
//     { id: 3, text: 'Bob Johnson' }
//   ]}
//   onChange={(selectedItems) => {
//     console.log('Updated selection:', selectedItems);
//   }}
// />
export const WithPreselectedValues: Story = {
  args: {
    data: employees,
    columns: employeeColumns,
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'id-text',
    value: [
      { id: 1, text: 'John Doe' },
      { id: 2, text: 'Jane Smith' },
      { id: 3, text: 'Bob Johnson' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with some employees already selected. Shows how selected items are displayed in the trigger.',
      },
    },
  },
};

// Multiple selection with search enabled
export const MultipleWithSearch: Story = {
  args: {
    data: employees,
    columns: employeeColumns,
    mapper: employeeMapper,
    mode: 'multiple',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple selection with search functionality. Users can filter employees by typing in the search box.',
      },
    },
  },
};
