# Custom Grid with Card Layout

Transform the default table grid into beautiful card-based layout with rich member information.

## Features

- **Card-based layout** instead of table rows
- **Hover effects** with smooth transitions
- **Selection indicators** with checkmarks
- **Rich member info** with avatars, contact details
- **Responsive grid** that adapts to container width

## Implementation

```tsx
renderGrid: ({ data, selectedIds, onRowSelect, mapper }) => (
  <div style={{ padding: '24px' }}>
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '16px'
    }}>
      {data.map((member) => {
        const isSelected = selectedIds.includes(mapper.getId(member));
        return (
          <div
            key={mapper.getId(member)}
            onClick={() => onRowSelect(member)}
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: isSelected ? '2px solid #667eea' : '1px solid #e5e7eb',
              backgroundColor: isSelected ? '#f8faff' : 'white',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {/* Card content */}
          </div>
        );
      })}
    </div>
  </div>
)
```
