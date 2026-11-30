import type { Meta, StoryObj } from '@storybook/react';
import { LookupSelect } from '../../src/index';
import { users, columns, mapper } from '../fixtures/users';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Return row shape
//
// Example usage:
//
// <LookupSelect
//   data={users}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="row"  // Returns the full user object
//   onChange={(selected) => {
//     // selected = { userId: 1, name: 'John', surname: 'Doe', email: 'john@example.com' }
//     console.log('Full user object:', selected);
//     console.log('User email:', selected.email);
//   }}
// />
export const ReturnRowShape: Story = {
  args: {
    data: users,
    columns,
    mapper,
    mode: 'single',
    returnShape: 'row',
  },
  parameters: {
    docs: {
      description: {
        story: 'Single selection returning the full row object.',
      },
    },
  },
};

// Custom return shape
//
// Example usage:
//
// const customReturnMap = {
//   map: (user) => ({
//     id: user.userId,
//     fullName: `${user.name} ${user.surname}`,
//     contact: user.email,
//     displayName: `${user.name} (${user.age} years old)`
//   })
// };
//
// <LookupSelect
//   data={users}
//   columns={columns}
//   mapper={mapper}
//   mode="single"
//   returnShape="custom"
//   returnMap={customReturnMap}
//   onChange={(selected) => {
//     // selected = { id: 1, fullName: 'John Doe', contact: 'john@example.com', displayName: 'John (28 years old)' }
//     console.log('Custom shaped object:', selected);
//   }}
// />
export const CustomReturnShape: Story = {
  args: {
    data: users,
    columns,
    mapper,
    mode: 'single',
    returnShape: 'custom',
    returnMap: {
      map: (user: any) => ({
        fullName: `${user.name} ${user.surname}`,
        contact: user.email,
        age: user.age,
      }),
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Single selection with custom return shape mapping.',
      },
    },
  },
};
