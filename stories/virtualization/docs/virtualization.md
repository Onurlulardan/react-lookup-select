# Virtualization Examples

Virtualization examples demonstrating performance with large datasets (1K-25K records). Essential for handling large data without performance issues.

## Performance Benefits

- **Memory Efficient**: Only renders visible rows (~15-20 DOM elements)
- **Smooth Scrolling**: Handles 25K+ records without lag
- **Fast Search**: Instant filtering even with large datasets
- **Browser Performance**: Prevents browser freezing with massive data

## When to Use Virtualization

- **1K+ Records**: Recommended for datasets over 1,000 items
- **5K+ Records**: Essential for datasets over 5,000 items
- **Performance Critical**: When smooth user experience is required

## Basic Virtualization Usage

```tsx
import { LookupSelect } from 'react-lookup-select';

// Generate large dataset
const generateLargeDataset = (size) => {
  return Array.from({ length: size }, (_, i) => ({
    id: i + 1,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    department: departments[i % departments.length],
    location: locations[i % locations.length]
  }));
};

const largeData = generateLargeDataset(10000); // 10K records

<LookupSelect
  data={largeData}
  columns={columns}
  mapper={mapper}
  mode="single"
  returnShape="id-text"
  virtualization={true}  // Enable virtualization for performance
  onChange={(selected) => {
    console.log('Selected from 10K records:', selected);
  }}
/>
```

## Performance Comparison

```tsx
// Without virtualization (NOT recommended for large data)
<LookupSelect
  data={largeData}
  virtualization={false}  // Will create 10,000 DOM elements!
/>

// With virtualization (RECOMMENDED)
<LookupSelect
  data={largeData}
  virtualization={true}   // Creates only ~20 DOM elements
/>
```

## Best Practices

- Always enable virtualization for datasets > 1000 records
- Test performance with your actual data size
- Consider server-side pagination for extremely large datasets (100K+)
- Use virtualization with custom cell renderers for complex UI
