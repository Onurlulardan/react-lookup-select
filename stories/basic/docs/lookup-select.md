# LookupSelect Component

A headless, customizable React lookup select component with modal and grid support for single and multiple selections.

## Features

- **Single & Multiple Selection**: Choose between single item or multiple items selection
- **Return Shapes**: Get selected data as id-text pairs, full objects, or custom mapped objects
- **Modal Interface**: Clean modal popup with search and pagination
- **TypeScript Support**: Full type safety with TypeScript definitions

## Basic Usage

```tsx
import { LookupSelect } from 'react-lookup-select';

const users = [
  { userId: 1, name: 'John', surname: 'Doe', email: 'john@example.com' },
  { userId: 2, name: 'Jane', surname: 'Smith', email: 'jane@example.com' }
];

const columns = [
  { key: 'name', title: 'Name' },
  { key: 'surname', title: 'Surname' },
  { key: 'email', title: 'Email' }
];

const mapper = {
  getId: (user) => user.userId,
  getText: (user) => `${user.name} ${user.surname}`
};

<LookupSelect
  data={users}
  columns={columns}
  mapper={mapper}
  mode="single"
  returnShape="id-text"
  onChange={(selected) => console.log('Selected:', selected)}
/>
```

## Props Overview

- **data**: Array of objects to display
- **columns**: Column definitions for the grid
- **mapper**: Functions to extract ID and display text
- **mode**: 'single' or 'multiple' selection
- **returnShape**: 'id-text', 'row', or 'custom'
