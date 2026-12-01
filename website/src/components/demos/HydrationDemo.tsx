import { useState } from 'react';
import { LookupSelect } from 'react-lookup-select';
import type { RowId } from 'react-lookup-select';
import 'react-lookup-select/styles.css';
import './demo.css';
import './recipes.css';
import { columns, mapper, makeRecords, records } from '../../fixtures/records';
import type { RecordRow } from '../../fixtures/records';

const missingRecord = makeRecords(42)[41];
export default function HydrationDemo() {
  const [reset, setReset] = useState(0);
  const [ids, setIds] = useState<RowId[]>([42]);
  const [hydrated, setHydrated] = useState(false);
  const [output, setOutput] = useState<RecordRow[] | null>(null);
  return <div className="lookup-demo not-content">
    <p className="demo-help">The form starts with ID 42, outside the current eight-record dataset. Open the picker before and after supplying its row.</p>
    <button className="demo-button" type="button" disabled={hydrated} onClick={() => setHydrated(true)}>
      {hydrated ? 'Record 42 supplied' : 'Supply record 42'}
    </button>
    <LookupSelect<RecordRow, 'multiple', 'row'>
      key={reset} data={records} columns={columns} mapper={mapper} mode="multiple"
      valueFormat="ids" value={ids}
      hydrationRows={hydrated ? [missingRecord] : undefined}
      returnShape="row" onChange={rows => { setIds(rows.map(row => row.id)); setOutput(rows); }}
    />
    <div className="demo-kicker">Controlled IDs / last output</div>
    <pre className="demo-output">{JSON.stringify({ ids, output }, null, 2)}</pre>
    <button className="demo-button" type="button" onClick={() => { setIds([42]); setHydrated(false); setOutput(null); setReset(n => n + 1); }}>Reset</button>
  </div>;
}
