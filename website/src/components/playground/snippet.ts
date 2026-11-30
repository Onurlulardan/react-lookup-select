import type { PickerConfig } from '../demos/Picker';

export function snippet(config: PickerConfig) {
  const source = config.source === 'remote'
    ? 'const dataSource: DataSourceFn<Part> = async (query) => {\n  const params = new URLSearchParams({ page: String(query.page),\n    pageSize: String(query.pageSize), search: query.search ?? "",\n    sortBy: query.sortBy ?? "", sortDir: query.sortDir ?? "" });\n  const response = await fetch("/api/parts?" + params);\n  if (!response.ok) throw new Error("Unable to load parts");\n  return response.json(); // { rows: Part[], total: number }\n};'
    : 'const data: Part[] = Array.from({ length: ' + config.count + ' }, (_, i) => ({\n  id: i + 1, code: "P-" + (i + 1), name: "Part " + (i + 1),\n  warehouse: "North", stock: 10\n}));';
  return [
    'import { LookupSelect } from "react-lookup-select";',
    'import type { ColumnDef' + (config.source === 'remote' ? ', DataSourceFn' : '') + ' } from "react-lookup-select";',
    'import "react-lookup-select/styles.css";', '',
    'type Part = { id: number; code: string; name: string; warehouse: string; stock: number };',
    source, '',
    'const columns: ColumnDef<Part>[] = [',
    '  { key: "code", title: "SKU", sortable: true },',
    '  { key: "name", title: "Part", sortable: true },',
    '  { key: "warehouse", title: "Warehouse", sortable: true },',
    '  { key: "stock", title: "Stock", sortable: true },',
    '];', '',
    'export default function PartPicker() {',
    '  return <LookupSelect',
    '    ' + (config.source === 'remote' ? 'dataSource={dataSource}' : 'data={data}'),
    '    columns={columns}',
    '    mapper={{ getId: row => row.id, getText: row => row.name }}',
    '    mode="' + config.mode + '"',
    '    returnShape="' + config.shape + '"',
    ...(config.shape === 'custom' ? ['    returnMap={{ map: row => ({ sku: row.code, label: row.name }) }}'] : []),
    '    variant="' + config.theme + '"', '    size="' + config.size + '"',
    '    virtualization={' + config.virtual + '}', '    pageSize={' + (config.virtual ? 200 : 20) + '}',
    '    onChange={value => console.log(value)}', '  />;', '}',
  ].join('\n');
}
