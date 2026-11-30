import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { teamMembers, teamColumns, teamMapper } from '../fixtures/team-members';
import CustomGridCardsDescription from './docs/custom-grid-cards.md?raw';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Custom Grid with Card Layout
export const CustomGridCards: Story = {
  args: {
    data: teamMembers,
    columns: teamColumns,
    mapper: teamMapper,
    mode: 'multiple',
    renderGrid: ({ data, selectedIds, onRowSelect, mode, mapper }) => (
      <div style={{ padding: '24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
            maxHeight: '400px',
            overflowY: 'auto',
            paddingRight: '8px',
          }}
        >
          {data.map((member: any) => {
            const isSelected = selectedIds.includes(mapper.getId(member));
            return (
              <div
                key={mapper.getId(member)}
                onClick={() => onRowSelect(member)}
                style={{
                  padding: '20px',
                  borderRadius: '12px',
                  border: isSelected
                    ? '2px solid #667eea'
                    : '1px solid #e5e7eb',
                  backgroundColor: isSelected ? '#f8faff' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isSelected
                    ? '0 8px 25px rgba(102, 126, 234, 0.15)'
                    : '0 2px 4px rgba(0, 0, 0, 0.05)',
                  transform: isSelected ? 'translateY(-2px)' : 'none',
                  position: 'relative',
                }}
                onMouseOver={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.boxShadow =
                      '0 4px 12px rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.boxShadow =
                      '0 2px 4px rgba(0, 0, 0, 0.05)';
                    e.currentTarget.style.transform = 'none';
                  }
                }}
              >
                {/* Selection indicator */}
                {isSelected && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: '#667eea',
                      color: 'white',
                      borderRadius: '50%',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    ✓
                  </div>
                )}

                {/* Avatar and basic info */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '2.5rem',
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      backgroundColor: '#f3f4f6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {member.avatar}
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: '600',
                        fontSize: '16px',
                        color: isSelected ? '#1e40af' : '#111827',
                        marginBottom: '2px',
                      }}
                    >
                      {member.name}
                    </div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      {member.role}
                    </div>
                  </div>
                </div>

                {/* Contact info */}
                <div style={{ marginBottom: '12px' }}>
                  <div
                    style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '4px',
                    }}
                  >
                    <span>📧</span>
                    {member.email}
                  </div>
                  <div
                    style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>🏢</span>
                    {member.department}
                  </div>
                </div>

                {/* Department badge */}
                <div
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    padding: '4px 8px',
                    backgroundColor: isSelected ? '#dbeafe' : '#f3f4f6',
                    color: isSelected ? '#1e40af' : '#374151',
                    borderRadius: '12px',
                    fontWeight: '500',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {member.department}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ),
  },
  parameters: {
    docs: {
      description: {
        story: CustomGridCardsDescription,
      },
    },
  },
};
