import React, { useState } from 'react';
import { ArrowDownRight, Fingerprint, Search } from 'lucide-react';
import { generationLabel, groups } from './content';
import { demoRecord, finishes } from './data/deviceRecords';

export default function ForeverRecord({ eventIndex, onEvent, onClear, viewer }) {
  const [serial, setSerial] = useState('');
  const [result, setResult] = useState('idle');
  const { events } = demoRecord;
  const event = events[eventIndex];
  const { appearance, hardware, accessory } = event.snapshot;
  const fields = [
    ['Serial number', demoRecord.serial], ['Model', demoRecord.model],
    ['Original assembly', demoRecord.assembly], ['Chassis generation', demoRecord.chassis],
    ['Device status', demoRecord.status], ['Current recorded year', demoRecord.recordedYear],
    ['Recorded owners', demoRecord.owners],
  ];

  function lookup(input) {
    const canonical = input.trim().toUpperCase();
    if (canonical === demoRecord.serial) {
      setSerial(canonical);
      setResult('found');
      onEvent(0);
    } else {
      setResult('missing');
      onClear();
    }
  }

  return <section className="section record" id="record" aria-labelledby="record-title">
    <div className="shell">
      <div className="editorial-grid archive-intro">
        <div>
          <p className="eyebrow"><span /> FOREVER / DEVICE ARCHIVE</p>
          <h2 id="record-title">Every device<br /> <em>has a story.</em></h2>
        </div>
        <div>
          <p className="editorial-copy">Every Forever Console carries a unique identity. Enter its serial number to discover the upgrades, customizations, and generations that shaped it.</p>
          <form className="record-search" onSubmit={e => { e.preventDefault(); lookup(serial); }}>
            <label htmlFor="serial">Console serial number</label>
            <input id="serial" value={serial} onChange={e => setSerial(e.target.value)}
              placeholder={demoRecord.serial} autoComplete="off" spellCheck={false}
              aria-invalid={result === 'missing' || undefined} aria-describedby="lookup-result" />
            <div className="record-search-actions">
              <button className="primary" type="submit"><Search size={16} /> Search record</button>
              <button className="secondary" type="button" onClick={() => lookup(demoRecord.serial)}>Use demo serial</button>
            </div>
          </form>
          <p id="lookup-result" className="lookup-result" role="status">
            {result === 'missing' ? 'Record not found. Try the demo serial FC-2030-0001.'
              : result === 'found' ? `Record found · ${demoRecord.serial}` : 'Fictional archive · One local demo record'}
          </p>
        </div>
      </div>
      {result === 'found' && <div className="archive-result">
        <article className="passport" aria-labelledby="passport-title">
          <header>
            <div><p>FOREVER RECORD / DEVICE PASSPORT</p><h3 id="passport-title">{demoRecord.serial}</h3></div>
            <Fingerprint size={29} aria-hidden="true" />
          </header>
          <dl className="passport-identity">
            {fields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          <h4>Recorded history</h4>
          <ol className="archive-events">
            {events.map((entry, index) => <li key={entry.year}>
              <button type="button" aria-pressed={index === eventIndex} onClick={() => onEvent(index)}>
                <span className="archive-year">{entry.year}</span>
                <span><strong>{entry.title}</strong><small>{entry.categories.join(' / ')}</small></span>
              </button>
            </li>)}
          </ol>
          {viewer && <a href="#archive-preview" className="text-button archive-jump">Go to selected view <ArrowDownRight size={16} /></a>}
        </article>
        <div className="archive-preview" id="archive-preview">
          {viewer && <div className="archive-preview-years" role="group" aria-label="Preview year">
            {events.map((entry, index) => <button key={entry.year} type="button" aria-pressed={index === eventIndex}
              onClick={() => onEvent(index)}>{entry.year}</button>)}
          </div>}
          {viewer ?? <button type="button" className="secondary" onClick={() => onEvent(eventIndex)}>Show record in 3D <ArrowDownRight size={16} /></button>}
          <article className="archive-detail" aria-live="polite">
            <div className="archive-detail-heading">
              <div><p className="eyebrow">{event.year} / {event.owner}</p><h3>{event.title}</h3></div>
              {event.year === 2045 && <span className="status-tag">15 YEARS / SAME CHASSIS</span>}
            </div>
            <p>{event.description}</p>
            <dl className="passport-modules archive-hardware">
              {Object.entries(hardware).map(([key, value]) => <div key={key} className={event.highlights?.includes(key) ? 'module-updated' : undefined}>
                <dt>{groups[key][0]}</dt><dd>{typeof value === 'number' ? generationLabel(value) : value}</dd>
              </div>)}
            </dl>
            <p className="archive-finishes">
              Faceplate · {finishes.faceplate[appearance.faceplate].name}<br />
              Controls · {finishes.controls[appearance.controls].name}
            </p>
            {accessory && <p className="archive-finishes">Accessory · {accessory}</p>}
          </article>
        </div>
      </div>}
      <div className="editorial-foot">
        <p>Different owners. Different generations. One console.</p>
      </div>
    </div>
  </section>;
}
