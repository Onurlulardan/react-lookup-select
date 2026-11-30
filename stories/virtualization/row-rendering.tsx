import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { mediumDataset, detailedColumns, userMapper } from '../fixtures/virtualized-users';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Detailed columns with large dataset
export const DetailedColumns_5K: Story = {
  args: {
    data: mediumDataset,
    columns: detailedColumns,
    mapper: userMapper,
    mode: 'single',
    returnShape: 'id-text',
    virtualization: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          '5K records with detailed columns including custom renderers. Tests rendering performance.',
      },
    },
  },
};

// Custom row height virtualization
export const CustomRowHeight: Story = {
  args: {
    data: mediumDataset,
    columns: [
      { key: 'userId', title: 'ID', width: 60 },
      {
        key: 'userInfo',
        title: 'User Information',
        width: 300,
        render: (row: any) => (
          <div style={{ padding: '8px 0' }}>
            <div
              style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}
            >
              {row.firstName} {row.lastName}
            </div>
            <div
              style={{ fontSize: '12px', color: '#666', marginBottom: '2px' }}
            >
              {row.role} • {row.department}
            </div>
            <div style={{ fontSize: '12px', color: '#888' }}>
              📧 {row.email} | 📍 {row.location}
            </div>
          </div>
        ),
      },
      {
        key: 'salary',
        title: 'Salary',
        width: 100,
        render: (row: any) => (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 600, color: '#2e7d32' }}>
              ${row.salary.toLocaleString()}
            </div>
            <div style={{ fontSize: '11px', color: '#666' }}>{row.status}</div>
          </div>
        ),
      },
    ],
    mapper: userMapper,
    mode: 'single',
    returnShape: 'id-text',
    virtualization: true,
    virtualRowHeight: 80, // Custom row height for complex content
  },
  parameters: {
    docs: {
      description: {
        story:
          '5K records with custom row height (80px) for complex content. Shows rich user cards.',
      },
    },
  },
};

// Mixed content virtualization
export const MixedContent_5K: Story = {
  args: {
    data: mediumDataset,
    columns: [
      { key: 'userId', title: 'ID', width: 50 },
      {
        key: 'name',
        title: 'Name',
        width: 150,
        render: (row: any) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: `hsl(${row.userId * 137.508}deg, 50%, 60%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '10px',
                fontWeight: 600,
              }}
            >
              {row.firstName[0]}
              {row.lastName[0]}
            </div>
            <span>
              {row.firstName} {row.lastName}
            </span>
          </div>
        ),
      },
      {
        key: 'department',
        title: 'Department',
        width: 120,
        render: (row: any) => (
          <span
            style={{
              padding: '2px 6px',
              borderRadius: '12px',
              fontSize: '11px',
              backgroundColor: '#f0f0f0',
              color: '#333',
            }}
          >
            {row.department}
          </span>
        ),
      },
      { key: 'location', title: 'Location', width: 100 },
    ],
    mapper: userMapper,
    mode: 'multiple',
    returnShape: 'id-text',
    virtualization: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          '5K records with mixed content (avatars, badges, text) testing complex rendering performance.',
      },
    },
  },
};
