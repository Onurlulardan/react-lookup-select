import type { ReactNode } from 'react';
import type { FooterRenderProps } from '../../src/index';
import type { TeamMember } from '../fixtures/team-members';

export const renderTeamFooter: (props: FooterRenderProps<TeamMember>) => ReactNode = ({ selectedCount, onConfirm, onCancel }) => (
  <div
    style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '24px 32px',
      color: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}
  >
    <div>
      <div
        style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}
      >
        🎉 Team Selection Complete
      </div>
      <div style={{ fontSize: '14px', opacity: 0.9 }}>
        {selectedCount > 0
          ? `${selectedCount} talented team member${selectedCount !== 1 ? 's' : ''} ready to join!`
          : 'Select team members to get started'}
      </div>
    </div>

    <div style={{ display: 'flex', gap: '16px' }}>
      <button
        onClick={onCancel}
        style={{
          backgroundColor: 'transparent',
          border: '2px solid rgba(255, 255, 255, 0.6)',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '25px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          transition: 'all 0.2s',
        }}
      >
        Cancel
      </button>

      <button
        onClick={onConfirm}
        disabled={selectedCount === 0}
        style={{
          backgroundColor:
            selectedCount > 0 ? 'white' : 'rgba(255, 255, 255, 0.3)',
          border: 'none',
          color: selectedCount > 0 ? '#667eea' : 'rgba(255, 255, 255, 0.7)',
          padding: '12px 32px',
          borderRadius: '25px',
          cursor: selectedCount > 0 ? 'pointer' : 'not-allowed',
          fontSize: '14px',
          fontWeight: '700',
          transition: 'all 0.2s',
          boxShadow:
            selectedCount > 0 ? '0 8px 24px rgba(0, 0, 0, 0.15)' : 'none',
        }}
      >
        🚀 Launch Team ({selectedCount})
      </button>
    </div>
  </div>
);
