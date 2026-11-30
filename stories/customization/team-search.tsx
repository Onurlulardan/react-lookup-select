import type { ReactNode } from 'react';
import type { SearchRenderProps } from '../../src/index';

export const renderTeamSearch: (props: SearchRenderProps) => ReactNode = ({ value, onChange, placeholder }) => (
  <div
    style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '32px',
      color: 'white',
    }}
  >
    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
      <h2
        style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: '700' }}
      >
        👥 Build Your Team
      </h2>
      <p style={{ margin: 0, fontSize: '16px', opacity: 0.9 }}>
        Select the perfect team members for your project
      </p>
    </div>

    <div
      style={{
        position: 'relative',
        maxWidth: '500px',
        margin: '0 auto',
      }}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '16px 24px',
          border: 'none',
          borderRadius: '50px',
          fontSize: '16px',
          outline: 'none',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: '20px',
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: '20px',
          color: '#667eea',
        }}
      >
        🔍
      </div>
    </div>
  </div>
);
