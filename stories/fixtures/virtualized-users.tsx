

// Generate large datasets for virtualization testing
export const generateLargeUserDataset = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    userId: i + 1,
    firstName: `User${i + 1}`,
    lastName: `Lastname${i + 1}`,
    email: `user${i + 1}@company${Math.floor(i / 100) + 1}.com`,
    department: [
      'Engineering',
      'Product',
      'Design',
      'Marketing',
      'Sales',
      'HR',
      'Finance',
      'Operations',
    ][i % 8],
    role: `${['Junior', 'Mid', 'Senior', 'Lead', 'Principal'][i % 5]} ${['Developer', 'Manager', 'Designer', 'Analyst'][i % 4]}`,
    location: [
      'New York',
      'San Francisco',
      'London',
      'Berlin',
      'Tokyo',
      'Sydney',
      'Toronto',
      'Amsterdam',
    ][i % 8],
    joinDate: new Date(2020 + (i % 4), i % 12, (i % 28) + 1)
      .toISOString()
      .split('T')[0],
    salary: 50000 + (i % 150) * 1000,
    status: ['Active', 'On Leave', 'Remote'][i % 3],
  }));

// Different dataset sizes
export const smallDataset = generateLargeUserDataset(1000);

// 1K records
export const mediumDataset = generateLargeUserDataset(5000);

// 5K records
export const largeDataset = generateLargeUserDataset(10000);

// 10K records
export const extraLargeDataset = generateLargeUserDataset(25000);

// 25K records

// Column definitions optimized for performance
export const performanceColumns = [
  { key: 'userId', title: 'ID', width: 80 },
  { key: 'firstName', title: 'First Name', width: 120 },
  { key: 'lastName', title: 'Last Name', width: 120 },
  { key: 'department', title: 'Department', width: 120 },
  { key: 'role', title: 'Role', width: 150 },
  { key: 'location', title: 'Location', width: 120 },
];

// Detailed columns for rich rendering
export const detailedColumns = [
  { key: 'userId', title: 'ID', width: 60 },
  { key: 'firstName', title: 'First Name', width: 100 },
  { key: 'lastName', title: 'Last Name', width: 100 },
  { key: 'email', title: 'Email', width: 200 },
  { key: 'department', title: 'Department', width: 100 },
  { key: 'role', title: 'Role', width: 150 },
  { key: 'location', title: 'Location', width: 100 },
  { key: 'joinDate', title: 'Join Date', width: 100 },
  {
    key: 'salary',
    title: 'Salary',
    width: 100,
    render: (row: any) => (
      <span style={{ fontWeight: 600 }}>${row.salary.toLocaleString()}</span>
    ),
  },
];

// User mapper
export const userMapper = {
  getId: (user: any) => user.userId,
  getText: (user: any) => `${user.firstName} ${user.lastName}`,
};
