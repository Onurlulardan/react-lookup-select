// Mock data generator for large datasets
export const generateLargeDataset = (count: number) => {
  const departments = [
    'Engineering',
    'Sales',
    'Marketing',
    'HR',
    'Finance',
    'Operations',
  ];
  const cities = ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Adana'];

  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@company.com`,
    department: departments[i % departments.length],
    city: cities[i % cities.length],
    salary: Math.floor(Math.random() * 50000) + 30000,
    joinDate: new Date(
      2020 + Math.floor(Math.random() * 4),
      Math.floor(Math.random() * 12),
      Math.floor(Math.random() * 28)
    ),
  }));
};

// Server-side data source simulation
export const createMockDataSource = (allData: any[]) => {
  return async (query: any) => {
    // Simulate network delay
    await new Promise((resolve) =>
      setTimeout(resolve, Math.random() * 500 + 200)
    );

    let filteredData = [...allData];

    // Apply search filter
    if (query.search) {
      const searchLower = query.search.toLowerCase();
      filteredData = filteredData.filter(
        (item) =>
          item.name.toLowerCase().includes(searchLower) ||
          item.email.toLowerCase().includes(searchLower) ||
          item.department.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (query.sortBy) {
      filteredData.sort((a, b) => {
        const aVal = a[query.sortBy];
        const bVal = b[query.sortBy];
        const multiplier = query.sortDir === 'desc' ? -1 : 1;

        if (aVal < bVal) return -1 * multiplier;
        if (aVal > bVal) return 1 * multiplier;
        return 0;
      });
    }

    // Apply pagination
    const startIndex = (query.page - 1) * query.pageSize;
    const endIndex = startIndex + query.pageSize;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    return {
      rows: paginatedData,
      total: filteredData.length,
    };
  };
};
