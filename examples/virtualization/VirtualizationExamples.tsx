import React from 'react';
import { createMockDataSource, generateLargeDataset } from './dataset';
import { VirtualizationNotes } from './VirtualizationNotes';

export function VirtualizationExamples() {
  const [selectedUsers, setSelectedUsers] = React.useState([]);

  // Generate different sized datasets
  const smallData = React.useMemo(() => generateLargeDataset(50), []);
  const mediumData = React.useMemo(() => generateLargeDataset(1000), []);
  const largeData = React.useMemo(() => generateLargeDataset(10000), []);
  const hugeData = React.useMemo(() => generateLargeDataset(50000), []);

  // Server-side data sources
  const mediumDataSource = React.useMemo(
    () => createMockDataSource(mediumData),
    [mediumData]
  );
  const largeDataSource = React.useMemo(
    () => createMockDataSource(largeData),
    [largeData]
  );

  const columns = [
    { key: 'id', title: 'ID', width: 60, sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'email', title: 'Email', sortable: true },
    { key: 'department', title: 'Department', sortable: true },
    { key: 'city', title: 'City', sortable: true },
    {
      key: 'salary',
      title: 'Salary',
      sortable: true,
      render: (row: any) => `$${row.salary.toLocaleString()}`,
    },
  ];

  const mapper = {
    getId: (user: any) => user.id,
    getText: (user: any) => `${user.name} - ${user.department}`,
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px' }}>
      <h1>React Lookup Select - Virtualization Examples</h1>

      {/* Small Dataset - No Virtualization */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Small Dataset (50 items) - No Virtualization</h2>
        <p>Standard Grid rendering - all DOM elements created</p>
        <div>
          <label>Performance: Good ✅</label>
        </div>
        {/* <LookupSelect
          data={smallData}
          columns={columns}
          mapper={mapper}
          mode="multiple"
          value={selectedUsers}
          onChange={setSelectedUsers}
          virtualization={false}
        /> */}
      </section>

      {/* Medium Dataset - Auto Virtualization */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Medium Dataset (1,000 items) - Auto Virtualization</h2>
        <p>
          Virtualization automatically enabled when data exceeds threshold (100
          items)
        </p>
        <div>
          <label>Performance: Excellent ⚡</label>
        </div>
        {/* <LookupSelect
          data={mediumData}
          columns={columns}
          mapper={mapper}
          mode="multiple"
          value={selectedUsers}
          onChange={setSelectedUsers}
          virtualization={true}
          virtualThreshold={100}
          virtualContainerHeight={400}
          virtualRowHeight={40}
        /> */}
      </section>

      {/* Large Dataset - Client Virtualization */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Large Dataset (10,000 items) - Client Virtualization</h2>
        <p>
          All data loaded in client, virtualized scrolling with custom row
          height
        </p>
        <div>
          <label>Performance: Excellent ⚡</label>
        </div>
        {/* <LookupSelect
          data={largeData}
          columns={columns}
          mapper={mapper}
          mode="multiple"
          value={selectedUsers}
          onChange={setSelectedUsers}
          virtualization={true}
          virtualRowHeight={48}
          virtualContainerHeight={500}
          virtualOverscan={10}
        /> */}
      </section>

      {/* Hybrid Mode - Server + Virtualization */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Hybrid Mode - Server Pagination + Client Virtualization</h2>
        <p>Server loads 500 items per page, client virtualizes the 500 items</p>
        <div>
          <label>Performance: Outstanding 🚀</label>
          <br />
          <small>
            Best of both worlds: Efficient network usage + Smooth scrolling
          </small>
        </div>
        {/* <LookupSelect
          dataSource={largeDataSource}
          columns={columns}
          mapper={mapper}
          mode="multiple"
          value={selectedUsers}
          onChange={setSelectedUsers}
          virtualization={true}
          pageSize={100} // Server will fetch 500 items (5x buffer)
          virtualContainerHeight={400}
          virtualRowHeight={40}
        /> */}
      </section>

      {/* Huge Dataset - Server Only */}
      <section style={{ marginBottom: '40px' }}>
        <h2>Huge Dataset (50,000+ items) - Server Pagination Only</h2>
        <p>
          Traditional pagination for very large datasets where client
          virtualization isn't practical
        </p>
        <div>
          <label>Performance: Good for memory usage 💾</label>
        </div>
        {/* <LookupSelect
          dataSource={createMockDataSource(hugeData)}
          columns={columns}
          mapper={mapper}
          mode="multiple"
          value={selectedUsers}
          onChange={setSelectedUsers}
          virtualization={false}
          pageSize={50}
        /> */}
      </section>

      <VirtualizationNotes />
    </div>
  );
}
