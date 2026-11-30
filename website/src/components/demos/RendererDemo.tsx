import { useMemo, useState } from 'react';
import { LookupSelect } from 'react-lookup-select';
import type { ColumnDef, IdText } from 'react-lookup-select';
import 'react-lookup-select/styles.css';
import './demo.css';
import './recipes.css';
import { columns, mapper, records } from '../../fixtures/records';
import type { RecordRow } from '../../fixtures/records';
import NativeDialog from './NativeDialog';
import { renderCards, renderFooter, renderHeader, renderPages, renderSearch } from './customRenderers';

export default function RendererDemo({ full = false }: { full?: boolean }) {
  const [output, setOutput] = useState<IdText[]>([]);
  const [inspected, setInspected] = useState('');
  const richColumns: ColumnDef<RecordRow>[] = useMemo(() => columns.map(column => column.key === 'stock' ? {
    ...column, render: row => <button className="recipe-cell" type="button" onClick={() => setInspected(row.code + ': ' + row.stock + ' units')}>{row.stock} units</button>,
  } : column), []);
  return <div className="lookup-demo not-content">
    <LookupSelect<RecordRow, 'multiple'>
      data={records} columns={richColumns} mapper={mapper} mode="multiple"
      onChange={setOutput} selectableRow={row => row.stock > 0}
      theme={{ colorPrimary: '#18584d', borderRadius: 5 }}
      renderTrigger={selected => <button className="demo-button" type="button" data-lookup-select-trigger>
        {Array.isArray(selected) && selected.length ? selected.length + ' parts selected' : 'Choose inventory parts'}
      </button>}
      {...(full ? {
        modalTitle: 'Inventory cards',
        renderModal: props => <NativeDialog {...props} />,
        renderHeader, renderGrid: renderCards, renderSearch, renderPagination: renderPages,
        renderFooter, pageSize: 4,
      } : {})}
    />
    {!full && <p className="demo-help">The stock cell is an independent button. Clicking it inspects the row without selecting it. {inspected}</p>}
    {full && <p className="demo-help">All seven render props are replaced. This example uses a native dialog, accessible buttons and a four-record local page.</p>}
    <pre className="demo-output">{JSON.stringify(output, null, 2)}</pre>
  </div>;
}
