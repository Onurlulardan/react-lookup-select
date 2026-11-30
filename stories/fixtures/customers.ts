import type { QueryState, DataSourceResult } from '../../src/index';

// Mock large dataset for server-side simulation
export const generateMockCustomers = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    customerId: i + 1,
    firstName: `Customer${i + 1}`,
    lastName: `Last${i + 1}`,
    email: `customer${i + 1}@example.com`,
    company: `Company ${Math.floor(i / 10) + 1}`,
    country: ['USA', 'Canada', 'UK', 'Germany', 'France', 'Japan'][i % 6],
    status: ['Active', 'Inactive', 'Pending'][i % 3],
    registrationDate: new Date(2020 + (i % 4), i % 12, (i % 28) + 1)
      .toISOString()
      .split('T')[0],
  }));

export const mockCustomers = generateMockCustomers(1000);

// Large dataset

// Column definitions
export const customerColumns = [
  { key: 'firstName', title: 'First Name', width: 100 },
  { key: 'lastName', title: 'Last Name', width: 100 },
  { key: 'company', title: 'Company', width: 150 },
  { key: 'country', title: 'Country', width: 100 },
  { key: 'status', title: 'Status', width: 80 },
  { key: 'email', title: 'Email', width: 200 },
];

// Mapper configuration
export const customerMapper = {
  getId: (customer: any) => customer.customerId,
  getText: (customer: any) => `${customer.firstName} ${customer.lastName}`,
};

// Mock server-side data source with search, pagination, and sorting
export const createMockDataSource = (dataset: any[], delay = 800) => {
  return async (query: QueryState): Promise<DataSourceResult<any>> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, delay));

    let filteredData = [...dataset];

    // Apply search filter
    if (query.search && query.search.trim()) {
      const searchTerm = query.search.toLowerCase();
      filteredData = filteredData.filter((item) =>
        Object.values(item).some((value) =>
          String(value).toLowerCase().includes(searchTerm)
        )
      );
    }

    // Apply sorting
    if (query.sortBy && query.sortDir) {
      filteredData.sort((a, b) => {
        const aValue = String(a[query.sortBy!]);
        const bValue = String(b[query.sortBy!]);

        if (query.sortDir === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      });
    }

    // Apply pagination
    const total = filteredData.length;
    const start = (query.page - 1) * query.pageSize;
    const end = start + query.pageSize;
    const rows = filteredData.slice(start, end);

    return {
      rows,
      total,
    };
  };
};

// Fast data source (100ms delay)
export const createFastDataSource = (dataset: any[]) =>
  createMockDataSource(dataset, 100);

// Slow data source (2s delay)
export const createSlowDataSource = (dataset: any[]) =>
  createMockDataSource(dataset, 2000);
