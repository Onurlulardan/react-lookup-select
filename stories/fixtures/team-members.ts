

// ========================================
// RENDER PROPS EXAMPLES
// ========================================

// Team member data for render props examples
export const teamMembers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'Admin',
    avatar: '👨‍💼',
    department: 'Engineering',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'Designer',
    avatar: '👩‍🎨',
    department: 'Design',
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike@example.com',
    role: 'Developer',
    avatar: '👨‍💻',
    department: 'Engineering',
  },
  {
    id: 4,
    name: 'Sarah Wilson',
    email: 'sarah@example.com',
    role: 'Manager',
    avatar: '👩‍💼',
    department: 'Product',
  },
  {
    id: 5,
    name: 'Tom Brown',
    email: 'tom@example.com',
    role: 'QA Engineer',
    avatar: '🧑‍🔬',
    department: 'Quality',
  },
];

export const teamColumns = [
  { key: 'name', title: 'Name', sortable: true },
  { key: 'email', title: 'Email', sortable: true },
  { key: 'role', title: 'Role' },
  { key: 'department', title: 'Department' },
];

export const teamMapper = {
  getId: (member: any) => member.id,
  getText: (member: any) => `${member.name} (${member.role})`,
};

export type TeamMember = (typeof teamMembers)[number];
