import type { ReactNode } from 'react';
import type { GridRenderProps } from '../../src/index';
import type { TeamMember } from '../fixtures/team-members';

export const renderTeamGrid: (props: GridRenderProps<TeamMember>) => ReactNode = ({ data, selectedIds, onRowSelect, mapper }) => (
  <div style={{ padding: '32px' }}>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
        maxHeight: '450px',
        overflowY: 'auto',
        paddingRight: '10px',
      }}
    >
      {data.map((member: any) => {
        const isSelected = selectedIds.includes(mapper.getId(member));
        return (
          <div
            key={mapper.getId(member)}
            onClick={() => onRowSelect(member)}
            style={{
              padding: '24px',
              borderRadius: '16px',
              border: isSelected
                ? '3px solid #667eea'
                : '2px solid #f1f5f9',
              backgroundColor: isSelected ? '#f8faff' : 'white',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: isSelected
                ? '0 12px 40px rgba(102, 126, 234, 0.2)'
                : '0 4px 12px rgba(0, 0, 0, 0.05)',
              transform: isSelected ? 'scale(1.02)' : 'scale(1)',
              position: 'relative',
            }}
          >
            {isSelected && (
              <div
                style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  backgroundColor: '#667eea',
                  color: 'white',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
                }}
              >
                ✓
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: '4rem',
                  marginBottom: '16px',
                  filter: isSelected ? 'none' : 'grayscale(0.3)',
                }}
              >
                {member.avatar}
              </div>

              <h3
                style={{
                  margin: '0 0 8px 0',
                  fontSize: '20px',
                  fontWeight: '600',
                  color: isSelected ? '#1e40af' : '#1f2937',
                }}
              >
                {member.name}
              </h3>

              <div
                style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  marginBottom: '12px',
                }}
              >
                {member.role} • {member.department}
              </div>

              <div
                style={{
                  fontSize: '13px',
                  color: '#9ca3af',
                  backgroundColor: '#f9fafb',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  display: 'inline-block',
                }}
              >
                {member.email}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
