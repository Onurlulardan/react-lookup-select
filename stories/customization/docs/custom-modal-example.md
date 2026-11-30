# Custom Modal Rendering

A fully customized modal that transforms the entire user experience. Features:

- **Full-screen overlay** with backdrop blur effects
- **Gradient header** with brand colors and custom styling
- **Selection counter** showing real-time progress
- **Portal rendering** for perfect z-index control
- **Interactive animations** and smooth transitions
- **Professional design** suitable for production apps

## Implementation

```tsx
import { createPortal } from 'react-dom';

renderModal: ({ isOpen, onClose, children, title, selectedCount }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="custom-modal-overlay" onClick={onClose}>
      <div className="custom-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="custom-header">
          <h2>{title}</h2>
          {selectedCount > 0 && <span>{selectedCount} selected</span>}
          <button onClick={onClose}>✕</button>
        </div>
        <div className="custom-content">
          {children}
        </div>
      </div>
    </div>,
    document.body // Render to body, not iframe
  );
}
```
