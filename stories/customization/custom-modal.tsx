import type { Meta, StoryObj } from '@storybook/react';
import type { LookupSelect } from '../../src/index';
import { createPortal } from 'react-dom';
import { teamMembers, teamColumns, teamMapper } from '../fixtures/team-members';
import CustomModalExampleDescription from './docs/custom-modal-example.md?raw';

type Story = StoryObj<Meta<typeof LookupSelect>>;

// Custom Modal - Complete UI Transformation
export const CustomModalExample: Story = {
  args: {
    data: teamMembers,
    columns: teamColumns,
    mapper: teamMapper,
    mode: 'single',
    renderModal: ({ isOpen, onClose, children, title, selectedCount }) => {
      if (!isOpen) return null;

      return createPortal(
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999999,
            backdropFilter: 'blur(4px)',
          }}
          onClick={onClose}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '0',
              width: '90%',
              maxWidth: '800px',
              minWidth: '600px',
              maxHeight: '85vh',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e5e7eb',
              display: 'flex',
              flexDirection: 'column',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Custom Header */}
            <div
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '24px',
                color: 'white',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <h2
                    style={{ margin: 0, fontSize: '1.5rem', fontWeight: '600' }}
                  >
                    👥 {title}
                  </h2>
                  <p
                    style={{
                      margin: '8px 0 0 0',
                      opacity: 0.9,
                      fontSize: '14px',
                    }}
                  >
                    Select team members for your project
                  </p>
                </div>
                <button
                  onClick={onClose}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    color: 'white',
                    fontSize: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      'rgba(255, 255, 255, 0.3)')
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      'rgba(255, 255, 255, 0.2)')
                  }
                >
                  ✕
                </button>
              </div>
              {selectedCount > 0 && (
                <div
                  style={{
                    marginTop: '16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    padding: '8px 12px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    display: 'inline-block',
                  }}
                >
                  📊 {selectedCount} member{selectedCount !== 1 ? 's' : ''}{' '}
                  selected
                </div>
              )}
            </div>

            {/* Content */}
            <div
              style={{ flex: 1, width: '100%', minWidth: 0, overflow: 'auto' }}
            >
              {children}
            </div>
          </div>
        </div>,
        document.body
      );
    },
  },
  parameters: {
    docs: {
      description: {
        story: CustomModalExampleDescription,
      },
    },
  },
};
