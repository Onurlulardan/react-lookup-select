import { useState } from 'react';
import { LookupSelect } from 'react-lookup-select';
import type { IdText } from 'react-lookup-select';
import 'react-lookup-select/styles.css';
import './demo.css';
import { columns, mapper, records } from '../../fixtures/records';
import type { RecordRow } from '../../fixtures/records';

export default function PreselectedDemo() {
  const [single, setSingle] = useState<IdText | null>({ id: records[0].id, text: records[0].name });
  const [multiple, setMultiple] = useState<IdText[]>(records.slice(0, 2).map(row => ({ id: row.id, text: row.name })));
  return <div className="lookup-demo not-content">
    <div className="demo-label">Single selection</div>
    <LookupSelect<RecordRow> data={records} columns={columns} mapper={mapper}
      defaultValue={records[0]} onChange={setSingle} />
    <pre className="demo-output">{JSON.stringify(single, null, 2)}</pre>
    <div className="demo-kicker">Multiple selection / Turkish labels</div>
    <LookupSelect<RecordRow, 'multiple'> data={records} columns={columns} mapper={mapper}
      mode="multiple" defaultValue={records.slice(0, 2)} onChange={setMultiple}
      variant="compact" i18n={{ triggerPlaceholder: 'Parça seçin', searchPlaceholder: 'Ara',
        modalTitle: 'Parça seç', confirmText: 'Uygula', cancelText: 'İptal',
        selectedCount: count => count + ' seçildi' }} />
    <pre className="demo-output">{JSON.stringify(multiple, null, 2)}</pre>
  </div>;
}
