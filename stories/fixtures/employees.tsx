

// Mock data - larger dataset for multiple selection
export const employees = [
  {
    userId: 1,
    name: 'John',
    surname: 'Doe',
    email: 'john.doe@company.com',
    department: 'Engineering',
    role: 'Senior Developer',
  },
  {
    userId: 2,
    name: 'Jane',
    surname: 'Smith',
    email: 'jane.smith@company.com',
    department: 'Product',
    role: 'Product Manager',
  },
  {
    userId: 3,
    name: 'Bob',
    surname: 'Johnson',
    email: 'bob.johnson@company.com',
    department: 'Engineering',
    role: 'Frontend Developer',
  },
  {
    userId: 4,
    name: 'Alice',
    surname: 'Brown',
    email: 'alice.brown@company.com',
    department: 'Design',
    role: 'UX Designer',
  },
  {
    userId: 5,
    name: 'Charlie',
    surname: 'Wilson',
    email: 'charlie.wilson@company.com',
    department: 'Engineering',
    role: 'Backend Developer',
  },
  {
    userId: 6,
    name: 'Diana',
    surname: 'Miller',
    email: 'diana.miller@company.com',
    department: 'Marketing',
    role: 'Marketing Manager',
  },
  {
    userId: 7,
    name: 'Eva',
    surname: 'Davis',
    email: 'eva.davis@company.com',
    department: 'HR',
    role: 'HR Specialist',
  },
  {
    userId: 8,
    name: 'Frank',
    surname: 'Garcia',
    email: 'frank.garcia@company.com',
    department: 'Sales',
    role: 'Sales Representative',
  },
];

// Column definitions for employee data
export const employeeColumns = [
  { key: 'name', title: 'First Name', width: 100 },
  { key: 'surname', title: 'Last Name', width: 100 },
  { key: 'department', title: 'Department', width: 120 },
  { key: 'role', title: 'Role', width: 150 },
  { key: 'email', title: 'Email', width: 200 },
];

// Mapper configuration
export const employeeMapper = {
  getId: (employee: any) => employee.userId,
  getText: (employee: any) => `${employee.name} ${employee.surname}`,
};
