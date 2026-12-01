import type { ColumnDef, DataSourceFn, ValueMapper } from 'react-lookup-select';

export type RecordRow = { id: number; code: string; name: string; warehouse: string; stock: number };
const names = ['Linear bearing', 'Drive belt', 'Pressure sensor', 'Guide rail', 'Coupling', 'Limit switch', 'Ball valve', 'Seal kit'];
const warehouses = ['North', 'East', 'Central'];
export function makeRecords(count: number): RecordRow[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1, code: 'P-' + String(i + 1).padStart(4, '0'),
    name: names[i % names.length] + (i >= names.length ? ' ' + (Math.floor(i / names.length) + 1) : ''),
    warehouse: warehouses[i % warehouses.length], stock: i % 8 === 2 ? 0 : (i * 17 + 7) % 96,
  }));
}
export const records = makeRecords(8);
export const columns: ColumnDef<RecordRow>[] = [
  { key: 'code', title: 'SKU', sortable: true, width: 100 },
  { key: 'name', title: 'Part', sortable: true },
  { key: 'warehouse', title: 'Warehouse', sortable: true },
  { key: 'stock', title: 'Stock', sortable: true, width: 72 },
];
export const mapper: ValueMapper<RecordRow> = { getId: row => row.id, getText: row => row.name };
export const project = { map: (row: RecordRow) => ({ sku: row.code, label: row.name }) };
export function mockSource(rows: RecordRow[], failFirst = false, latency = 350): DataSourceFn<RecordRow> {
  let shouldFail = failFirst;
  return async ({ page, pageSize, search, sortBy, sortDir }) => {
    await new Promise(resolve => setTimeout(resolve, latency));
    if (shouldFail) { shouldFail = false; throw new Error('Simulated network error. Select Retry to continue.'); }
    const term = (search ?? '').toLowerCase();
    const filtered = rows.filter(row => Object.values(row).some(value => String(value).toLowerCase().includes(term)));
    const key = columns.find(column => column.key === sortBy)?.key as keyof RecordRow | undefined;
    if (key && sortDir) filtered.sort((a, b) => {
      const left = a[key], right = b[key];
      const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right));
      return sortDir === 'asc' ? result : -result;
    });
    const start = (page - 1) * pageSize;
    return { rows: filtered.slice(start, start + pageSize), total: filtered.length };
  };
}
