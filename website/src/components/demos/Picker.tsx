import { useMemo, useState } from 'react';
import { LookupSelect } from 'react-lookup-select';
import type { SelectMode, ReturnShape, Theme, Size } from 'react-lookup-select';
import 'react-lookup-select/styles.css';
import './demo.css';
import { columns, mapper, makeRecords, mockSource, project } from '../../fixtures/records';
import type { RecordRow } from '../../fixtures/records';

export type PickerConfig = {
  mode: SelectMode; shape: ReturnShape; theme: Theme; size: Size;
  source: 'local' | 'remote'; count: number; virtual: boolean; fail: boolean; latency: number;
};
export const initialConfig: PickerConfig = {
  mode: 'multiple', shape: 'id-text', theme: 'default', size: 'medium',
  source: 'local', count: 8, virtual: false, fail: false, latency: 350,
};

export function Picker({ config, onEvent }: { config: PickerConfig; onEvent?: (name: string, value: unknown) => void }) {
  const rows = useMemo(() => makeRecords(config.count), [config.count]);
  const dataSource = useMemo(() => mockSource(rows, config.fail, config.latency), [rows, config.fail, config.latency]);
  const [output, setOutput] = useState<unknown>(config.mode === 'multiple' ? [] : null);
  const onChange = (value: unknown) => { setOutput(value); onEvent?.('onChange', value); };
  const common = {
    columns, mapper, mode: config.mode, variant: config.theme, size: config.size,
    modalTitle: 'Select inventory parts', virtualization: config.virtual,
    pageSize: config.virtual ? 200 : 20, ...(config.source === 'remote' ? { dataSource } : { data: rows }),
    onChange, onConfirm: (value: unknown) => onEvent?.('onConfirm', value),
    onSelectionChange: (value: RecordRow[]) => onEvent?.('onSelectionChange', value),
    onCancel: () => onEvent?.('onCancel', null),
    onQueryChange: (value: unknown) => onEvent?.('onQueryChange', value),
    i18n: { triggerPlaceholder: 'Choose parts…' },
  };
  return <div className="lookup-demo not-content">
    <span className="demo-label">Parts to add to order</span>
    {config.shape === 'custom' ?
      <LookupSelect<RecordRow, SelectMode, 'custom', ReturnType<typeof project.map>> {...common} returnShape="custom" returnMap={project} /> :
      config.shape === 'row' ?
      <LookupSelect<RecordRow, SelectMode, 'row'> {...common} returnShape="row" /> :
      <LookupSelect<RecordRow, SelectMode, 'id-text'> {...common} returnShape="id-text" />}
    <p className="demo-help">Search by part or SKU, select records, then apply. Cancel leaves the previous value unchanged.</p>
    <div className="demo-kicker">Committed value</div>
    <pre className="demo-output" aria-live="polite">{formatPayload(output)}</pre>
  </div>;
}

export function formatPayload(value: unknown) {
  if (Array.isArray(value) && value.length > 50) {
    return JSON.stringify(value.slice(0, 50), null, 2) + '\n… ' + (value.length - 50) + ' more records (preview truncated)';
  }
  return JSON.stringify(value, null, 2);
}

export default function Demo({ preset = {} }: { preset?: Partial<PickerConfig> }) {
  return <Picker config={{ ...initialConfig, ...preset }} />;
}
