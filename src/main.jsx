import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowDownRight, ArrowRight, Box, ChevronsUp, CircleHelp, Layers3, Maximize, SlidersHorizontal } from 'lucide-react';
import { assembly } from './config/assembly';
import { groups, timeline } from './content';
import { BeyondHardware, Philosophy, Technology, World } from './Editorial';
import ForeverRecord from './Registry';
import { demoRecord } from './data/deviceRecords';
import './style.css';

const Viewer = lazy(() => import('./Viewer'));

const noop = () => {};

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The interface still works without persistent storage. */ }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

function useVisible(lazy) {
  const ref = useRef();
  const [visible, setVisible] = useState(!lazy);
  useEffect(() => {
    if (!lazy) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '160px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [lazy]);
  return [ref, visible];
}

function Stage({ entries, slide = 0, explode = 0, selected, groupSelection, pick = noop,
  referenceOnly = false, overlay = false, lazy = false, label, kind = '', appearance, highlights, children }) {
  const [ref, visible] = useVisible(lazy);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState('iso');
  const [cameraVersion, setCameraVersion] = useState(0);
  const onReady = useCallback(() => setReady(true), []);
  const reduced = useReducedMotion();
  useEffect(() => { if (!visible) setReady(false); }, [visible]);

  return <div className={`stage ${kind}`} ref={ref} role="group" aria-label={label}>
    {visible && <Suspense fallback={<div className="viewer-status loading" role="status">Loading 3D viewer…</div>}>
      <Viewer {...{ entries, slide, explode, selected, groupSelection, referenceOnly, overlay, appearance, highlights,
        ready, onReady, view, cameraVersion, reduced }} onPick={pick} />
    </Suspense>}
    <div className="stage-top"><span><Box size={15} /> {label}</span><span className="live"><i /> {ready ? 'INTERACTIVE 3D' : 'MODEL VIEW'}</span></div>
    {children}
    <div className="stage-bottom">
      <div className="view-buttons" aria-label="Camera view">
        {[['iso', '3/4'], ['front', 'FRONT'], ['rear', 'REAR']].map(([id, name]) =>
          <button key={id} aria-pressed={view === id} onClick={() => { setView(id); setCameraVersion(v => v + 1); }}>{name}</button>)}
      </div>
      <button className="icon-button" onClick={() => { setView('iso'); setCameraVersion(v => v + 1); }} title="Reset camera" aria-label="Reset camera"><Maximize size={17} /></button>
    </div>
  </div>;
}

function Calibration({ entries, setEntries, selected, setSelected, overlay, setOverlay, referenceOnly, setReferenceOnly }) {
  const [message, setMessage] = useState('');
  const [resetVersion, setResetVersion] = useState(0);
  const part = entries.find(entry => entry.id === selected) ?? entries[0];
  const update = (field, axis, value) => {
    if (!Number.isFinite(value) || (field === 'scale' && value <= 0)) return;
    setEntries(current => current.map(entry => entry.id === part.id
      ? { ...entry, [field]: entry[field].map((component, index) => index === axis ? value : component) } : entry));
  };
  function save() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'assembly-config.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Assembly JSON downloaded.');
  }

  return <div className="calibration">
    <h3>Assembly calibration</h3>
    <p>Positions are in meters and rotations in radians. Changes are saved in this browser. Use the closed state with the reference overlay to check alignment.</p>
    <div className="cal-options">
      <label>Component <select value={part.id} onChange={event => setSelected(event.target.value)}>{entries.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select></label>
      <label><input type="checkbox" checked={overlay} onChange={event => setOverlay(event.target.checked)} /> Reference overlay</label>
      <label><input type="checkbox" checked={referenceOnly} onChange={event => setReferenceOnly(event.target.checked)} /> Reference only</label>
    </div>
    <div className="cal-fields">
      {['position', 'rotation', 'scale', 'exploded'].map(field => <fieldset key={field}><legend>{field}</legend>
        {['X', 'Y', 'Z'].map((axis, index) => <label key={axis}>{axis}
          <input key={part.id + field + axis + resetVersion} type="number" step={field === 'scale' ? '.001' : '.00001'}
            defaultValue={part[field][index]} onChange={event => update(field, index, event.target.valueAsNumber)} onBlur={event => {
              if (!Number.isFinite(event.target.valueAsNumber) || (field === 'scale' && event.target.valueAsNumber <= 0)) {
                event.target.value = part[field][index];
                return;
              }
            }}
            onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
        </label>)}
      </fieldset>)}
    </div>
    <div className="cal-actions">
      <button className="secondary" onClick={() => {
        setEntries(current => current.map(entry => entry.id === part.id
          ? assembly.find(defaultPart => defaultPart.id === part.id) : entry));
        setResetVersion(version => version + 1);
      }}>Reset component</button>
      <button className="secondary" onClick={async () => {
        try { await navigator.clipboard.writeText(JSON.stringify(entries, null, 2)); setMessage('Assembly JSON copied.'); }
        catch { setMessage('Clipboard unavailable. Use Download JSON.'); }
      }}>Copy JSON</button>
      <button className="secondary" onClick={save}>Download JSON</button>
      <span role="status">{message}</span>
    </div>
  </div>;
}

function App() {
  const [viewerMode, setViewerMode] = useState('product');
  const [eventIndex, setEventIndex] = useState(0);
  const [entries, setEntries] = useState(() => readStorage('fc-assembly', assembly));
  const [slide, setSlide] = useState(0);
  const [explode, setExplode] = useState(0);
  const [selected, setSelected] = useState('');
  const [group, setGroup] = useState(null);
  const [calibrate, setCalibrate] = useState(() => new URLSearchParams(location.search).has('calibrate'));
  const [overlay, setOverlay] = useState(false);
  const [referenceOnly, setReferenceOnly] = useState(false);
  const [timelineIndex, setTimelineIndex] = useState(0);
  const selectedPart = entries.find(entry => entry.id === selected);
  const [name, classification, description] = groups[group ?? 'display'];
  useEffect(() => store('fc-assembly', entries), [entries]);
  useEffect(() => {
    const showProduct = () => {
      if (['#console', '#architecture'].includes(location.hash)) setViewerMode('product');
    };
    addEventListener('hashchange', showProduct);
    return () => removeEventListener('hashchange', showProduct);
  }, []);

  const pickPart = id => { setSelected(id); setGroup(entries.find(entry => entry.id === id).group); };
  const changeExplosion = amount => { if (amount > 0) setSlide(0); setExplode(amount); };
  const changeSlide = amount => { if (amount > 0) setExplode(0); setSlide(amount); };
  const selectGroup = key => { setGroup(key); setSelected(''); };
  const inspectModule = key => {
    setViewerMode('product');
    setReferenceOnly(false);
    selectGroup(key);
    changeExplosion(1);
  };

  const browseEvent = index => {
    setEventIndex(index);
    setViewerMode('archive');
    setReferenceOnly(false);
    selectGroup(null);
    if (demoRecord.events[index].highlights) changeExplosion(1);
    else changeSlide(1);
  };

  const recordEvent = viewerMode === 'archive' ? demoRecord.events[eventIndex] : null;
  const previewLabel = recordEvent ? `${demoRecord.serial} / ${recordEvent.year}`
    : 'FOREVER CONSOLE';
  const model = (
    <div>
      <Stage entries={entries} slide={slide} explode={explode} selected={selected} groupSelection={selected ? null : group}
        pick={pickPart} referenceOnly={referenceOnly} overlay={viewerMode === 'product' && calibrate && overlay}
        appearance={recordEvent?.snapshot.appearance} highlights={recordEvent?.highlights}
        lazy label={previewLabel} kind="assembly-stage">
        <div className="viewer-hint"><CircleHelp size={14} /> Drag to orbit · Scroll or pinch to zoom</div>
      </Stage>
      <div className="slide-controls">
        <div className="slide-text" aria-live="polite">
          <ChevronsUp size={19} /><div><strong>{slide === 0 ? 'CLOSED' : slide === 1 ? 'OPEN' : 'DISPLAY TRAVEL'}</strong>
            <p>{slide === 0 ? 'A compact form. Controls protected beneath the display.' : slide === 1 ? 'Slide into play. Physical controls revealed.' : `${Math.round(slide * 70)} mm of 70 mm`}</p>
          </div>
        </div>
        <button disabled={referenceOnly} aria-pressed={slide === 0} onClick={() => changeSlide(0)}>Close</button>
        <button disabled={referenceOnly} aria-pressed={slide === 1} onClick={() => changeSlide(1)}>Open</button>
      </div>
      <input className="slide-range" aria-label="Display slide progress" type="range" min="0" max="1" step=".01" value={slide}
        disabled={referenceOnly} onChange={event => changeSlide(+event.target.value)} />
      <div className="explode-controls">
        <button className="primary" disabled={referenceOnly} onClick={() => changeExplosion(explode > 0 ? 0 : 1)}>
          <Layers3 size={18} /> {explode > 0 ? 'Reassemble' : 'Explode'}</button>
        <input type="range" aria-label="Explosion progress" min="0" max="1" step=".01" value={explode}
          disabled={referenceOnly} onChange={event => changeExplosion(+event.target.value)} />
        <span>{Math.round(explode * 100)}%</span>
      </div>
    </div>
  );

  return <>
    <header className="header"><div className="shell nav-inner">
      <a href="#home" className="wordmark" aria-label="Forever home">FOREVER<span>.</span></a>
      <nav aria-label="Main navigation"><a href="#vision">Forever</a><a href="#console" onClick={() => setViewerMode('product')}>The console</a><a href="#technology">Technology</a><a href="#evolution">Evolution</a><a href="#record">The record</a></nav>
      <a className="nav-cta" href="#console" onClick={() => setViewerMode('product')}>Explore in 3D <ArrowDownRight size={15} /></a>
    </div></header>
    <main>
      <section className="home" id="home" aria-labelledby="home-title">
        <div className="home-art" aria-hidden="true">
          <img src={import.meta.env.BASE_URL + 'images/optical-glass.jpg'} alt="" width="1536" height="1024" fetchPriority="high" />
        </div>
        <div className="shell home-content">
          <p className="eyebrow"><span /> FOREVER / 2030</p>
          <h1 id="home-title">Technology<br /> <em>worth keeping.</em></h1>
          <p className="home-lead">We make technology that grows with you. Meet Forever Console, a console designed to outlast its generation.</p>
          <div className="home-actions">
            <a className="primary" href="#vision">Our world <ArrowDown size={17} /></a>
            <a className="secondary" href="#console" onClick={() => setViewerMode('product')}>Explore the console <ArrowDownRight size={17} /></a>
          </div>
        </div>
      </section>
      <World />
      <Philosophy />
      <section className="section architecture" id="console" aria-labelledby="console-title">
        <div className="shell">
          <p className="eyebrow"><span /> INTRODUCING / FOREVER CONSOLE</p>
          <h2 id="console-title">One console.<br /> <em>Every generation.</em></h2>
          <div className="product-intro editorial-copy">
            <p>Meet Forever Console, a handheld gaming system designed to evolve with each generation of gaming technology. Its permanent chassis holds modular components you can repair, replace, or upgrade individually.</p>
            <p>The sliding touchscreen reveals a complete set of physical controls. As new technology becomes available, your console evolves. <strong>No new console required.</strong></p>
          </div>
          <div className="architecture-grid" id="architecture">
            {viewerMode === 'product' ? model : <div className="viewer-return">
              <button className="secondary" type="button" onClick={() => setViewerMode('product')}>Show console in 3D <ArrowDownRight size={17} /></button>
            </div>}
            <aside className="explorer">
              <p className="eyebrow">COMPONENT EXPLORER</p>
              <div className="component-list">
                {Object.entries(groups).map(([key, [label]]) => <button key={key} aria-pressed={group === key}
                  onClick={() => selectGroup(key)}>{label}<ArrowRight size={15} /></button>)}
              </div>
              <div className="part-description" aria-live="polite">
                <span className="status-tag">{classification}</span><h3>{selectedPart?.name ?? name}</h3>
                <p>{description}</p>
              </div>
            </aside>
          </div>
          <button className="text-button calibration-trigger" aria-expanded={calibrate}
            onClick={() => { if (calibrate) setReferenceOnly(false); setViewerMode('product'); setCalibrate(!calibrate); }}>
            <SlidersHorizontal size={16} /> Assembly calibration
          </button>
          {calibrate && <Calibration {...{ entries, setEntries, selected, overlay, setOverlay, referenceOnly, setReferenceOnly }} setSelected={pickPart} />}
        </div>
      </section>
      <Technology onSelect={selectGroup} onInspect={inspectModule} />
      <section className="section evolution" id="evolution"><div className="shell">
        <p className="eyebrow"><span /> DEVICE EVOLUTION</p>
        <h2>One console.<br />Many generations.</h2>
        <div className="timeline-years" aria-label="Speculative timeline">
          {timeline.map(([date], index) => <button key={date} aria-pressed={timelineIndex === index} onClick={() => setTimelineIndex(index)}>{date}</button>)}
        </div>
        <div className="timeline-content" aria-live="polite">
          <span aria-hidden="true">{timeline[timelineIndex][0]}</span>
          <div><h3>{timeline[timelineIndex][1]}</h3><p>{timeline[timelineIndex][2]}</p></div>
        </div>
        <p className="section-statement">The best device isn’t always the newest one.</p>
      </div></section>
      <ForeverRecord eventIndex={eventIndex} onEvent={browseEvent}
        onClear={() => { if (viewerMode === 'archive') setViewerMode('product'); }}
        viewer={viewerMode === 'archive' ? model : null} />
      <BeyondHardware />
    </main>
    <footer><div className="shell">FOREVER CONSOLE / A SPECULATIVE VISION OF 2030</div></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
