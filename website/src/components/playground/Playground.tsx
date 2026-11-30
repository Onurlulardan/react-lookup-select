import { useState } from 'react';
import { Picker, initialConfig, formatPayload } from '../demos/Picker';
import type { PickerConfig } from '../demos/Picker';
import { snippet } from './snippet';

type EventEntry = { name: string; value: unknown };
function Choice({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (value: string) => void;
}) {
  const id = 'lab-' + label.toLowerCase().replaceAll(' ', '-');
  return <div className="lab-control">
    <label htmlFor={id}>{label}</label>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(option => <option key={option}>{option}</option>)}
    </select>
  </div>;
}

export default function Playground() {
  const [config, setConfig] = useState<PickerConfig>(initialConfig);
  const [events, setEvents] = useState<EventEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [reset, setReset] = useState(0);
  const update = <K extends keyof PickerConfig>(key: K, value: PickerConfig[K]) => {
    setConfig(current => ({ ...current, [key]: value }));
    setEvents([]);
    setCopied(false);
  };
  const source = snippet(config);
  const recordEvent = (name: string, value: unknown) => setEvents(previous => [{ name, value }, ...previous].slice(0, 8));
  return <div className="lookup-lab not-content">
    <aside className="lab-settings">
      <h2>Configuration</h2>
      <Choice label="Mode" value={config.mode} options={['single', 'multiple']} onChange={v => update('mode', v as PickerConfig['mode'])} />
      <Choice label="Return shape" value={config.shape} options={['id-text', 'row', 'custom']} onChange={v => update('shape', v as PickerConfig['shape'])} />
      <Choice label="Theme" value={config.theme} options={['default', 'dark', 'minimal', 'compact']} onChange={v => update('theme', v as PickerConfig['theme'])} />
      <Choice label="Size" value={config.size} options={['small', 'medium', 'large']} onChange={v => update('size', v as PickerConfig['size'])} />
      <Choice label="Data source" value={config.source} options={['local', 'remote']} onChange={v => update('source', v as PickerConfig['source'])} />
      <Choice label="Records" value={String(config.count)} options={['8', '100', '1000', '5000', '10000', '25000']} onChange={v => update('count', Number(v))} />
      <label className="lab-check"><input type="checkbox" checked={config.virtual} onChange={e => update('virtual', e.target.checked)} />Virtualization</label>
      {config.source === 'remote' && <>
        <Choice label="Latency (ms)" value={String(config.latency)} options={['100', '350', '2000']} onChange={v => update('latency', Number(v))} />
        <label className="lab-check"><input type="checkbox" checked={config.fail} onChange={e => update('fail', e.target.checked)} />Fail first request</label>
      </>}
      <button className="lab-button" type="button" onClick={() => { setConfig(initialConfig); setEvents([]); setReset(n => n + 1); setCopied(false); }}>Reset</button>
    </aside>
    <section className="lab-main">
      <h2>Live component</h2>
      <Picker key={JSON.stringify(config) + reset} config={config} onEvent={recordEvent} />
      <div className="lab-heading"><span>Recent events (newest first)</span><button className="lab-button" type="button" onClick={() => setEvents([])}>Clear</button></div>
      <pre className="demo-output">{events.length ? events.map(event => event.name + '\n' + formatPayload(event.value)).join('\n\n') : 'No events yet.'}</pre>
      <div className="lab-heading"><span>Usage example · TSX {config.source === 'remote' ? '· replace /api/parts with your endpoint' : ''}</span>
        <button className="lab-button" type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(source); setCopied(true); } catch { setCopied(false); }
        }}>{copied ? 'Copied' : 'Copy code'}</button>
      </div>
      <pre className="demo-output"><code>{source}</code></pre>
    </section>
  </div>;
}
