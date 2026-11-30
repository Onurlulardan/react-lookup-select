

// Mock data
export const users = [
  {
    userId: 1,
    name: 'John',
    surname: 'Doe',
    email: 'john.doe@example.com',
    age: 28,
  },
  {
    userId: 2,
    name: 'Jane',
    surname: 'Smith',
    email: 'jane.smith@example.com',
    age: 32,
  },
  {
    userId: 3,
    name: 'Bob',
    surname: 'Johnson',
    email: 'bob.johnson@example.com',
    age: 25,
  },
  {
    userId: 4,
    name: 'Alice',
    surname: 'Brown',
    email: 'alice.brown@example.com',
    age: 30,
  },
  {
    userId: 5,
    name: 'Charlie',
    surname: 'Wilson',
    email: 'charlie.wilson@example.com',
    age: 35,
  },
];

// Column definitions
export const columns = [
  { key: 'name', title: 'Name' },
  { key: 'surname', title: 'Surname' },
  { key: 'email', title: 'Email' },
  { key: 'age', title: 'Age' },
];

// Mapper configuration
export const mapper = {
  getId: (user: any) => user.userId,
  getText: (user: any) => `${user.name} ${user.surname}`,
};
