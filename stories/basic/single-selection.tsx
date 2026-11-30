import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { users, columns, mapper } from '../fixtures/users';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Basic single selection
//
// Example usage:
//
// import { LookupSelect } from 'react-lookup-select';
//
// const users = [
//   { userId: 1, name: 'John', surname: 'Doe', email: 'john@example.com' },
//   { userId: 2, name: 'Jane', surname: 'Smith', email: 'jane@example.com' }
// ];
//
// const columns = [
//   { key: 'name', title: 'Name' },
//   { key: 'surname', title: 'Surname' },
//   { key: 'email', title: 'Email' }
// ];
//
// const mapper = {
//   getId: (user) => user.userId,
//   getText: (user) => `${user.name} ${user.surname}`
// };
//
// <LookupSelect
//   data={users}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   onChange={(selected) => console.log('Selected:', selected)}
// />
export const BasicSingle: Story = {
  args: {
    data: users,
    columns,
    mapper,
    mode: 'single',
    returnShape: 'id-text',
  },
  parameters: {
    docs: {
      description: {
        story: 'Basic single selection with id-text return shape.',
      },
    },
  },
};

// With default value
//
// Example usage:
//
// <LookupSelect
//   data={users}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="id-text"
//   value={{ id: 1, text: 'John Doe' }}  // Pre-selected value
//   onChange={(selected) => {
//     console.log('New selection:', selected);
//   }}
// />
export const WithDefaultValue: Story = {
  args: {
    data: users,
    columns,
    mapper,
    mode: 'single',
    returnShape: 'id-text',
    value: { id: 1, text: 'John Doe' },
  },
  parameters: {
    docs: {
      description: {
        story: 'Single selection with a pre-selected value.',
      },
    },
  },
};
