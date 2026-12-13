import React, { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { groups, technology } from './content';

export function World() {
  return <section className="section vision" id="vision" aria-labelledby="vision-title">
    <div className="shell editorial-grid">
      <div>
        <p className="eyebrow"><span /> OUR WORLD / FOREVER</p>
        <h2 id="vision-title">Built for a world<br /> <em>beyond obsolescence.</em></h2>
      </div>
      <div className="editorial-copy">
        <p className="editorial-lead">Welcome to Forever.</p>
        <p>We design technology for a world where products have useful lives measured in generations.</p>
        <p>Repairability, adaptability, and longevity are the standard. Innovation improves the things we already own.</p>
        <p>Our products evolve alongside the people who use them, preserving what matters while making room for what comes next.</p>
      </div>
    </div>
    <div className="shell editorial-foot"><p>The future isn’t disposable. Neither are we.</p><a className="text-button" href="#heirloom">Our philosophy <ArrowDownRight size={16} /></a></div>
  </section>;
}

export function Philosophy() {
  return <section className="section heirloom" id="heirloom" aria-labelledby="heirloom-title">
    <div className="shell">
      <p className="eyebrow"><span /> OUR PHILOSOPHY / 001</p>
      <h2 id="heirloom-title">Heirloom<br className="heirloom-break" /> Technology.</h2>
      <div className="editorial-grid">
        <p className="editorial-lead">Technology was once something we expected to outgrow. <strong>Today, we design it to grow with us.</strong></p>
        <div className="editorial-copy">
          <p>At Forever, we believe the objects we use every day should be capable of becoming the objects we keep for a lifetime. We call this Heirloom Technology.</p>
          <p>Just as a watch or a family keepsake can be maintained and passed between generations, our devices are designed to hold value beyond their original specifications.</p>
          <p>Their components may change. Their appearance may evolve. The objects themselves remain, collecting experiences, repairs, and memories along the way.</p>
        </div>
      </div>
      <ol className="continuity" aria-label="Continuity across ownership">
        <li>First use</li><li>Years of care</li><li>Next owner</li>
      </ol>
      <p className="editorial-lead">Made for your lifetime. And perhaps someone else’s.</p>
    </div>
  </section>;
}

export function Technology({ onSelect, onInspect }) {
  const [expanded, setExpanded] = useState(null);
  return <section className="section technology" id="technology" aria-labelledby="technology-title">
    <div className="shell editorial-grid">
      <div>
        <p className="eyebrow"><span /> ENGINEERED FOR EVOLUTION / 002</p>
        <h2 id="technology-title">Built to be<br /> <em>rebuilt.</em></h2>
        <p className="intro">Every component has a purpose. Every generation has a place.</p>
        <p className="editorial-copy">Forever Console is built around a permanent foundation and independently serviceable and upgradeable systems.</p>
      </div>
      <div className="tech-list">
        {technology.map(([key, title, copy], index) => {
          const open = key === expanded;
          return <div className="tech-feature" key={key}>
            <h3><button type="button" id={`feature-${key}`} aria-expanded={open} aria-controls={`detail-${key}`}
              onClick={() => { setExpanded(open ? null : key); if (!open) onSelect(key); }}>
              <span className="tech-number">0{index + 1}</span><span>{title}</span>
              <span className="status-tag">{groups[key][1]}</span><ChevronDown size={18} aria-hidden="true" />
            </button></h3>
            <div className="tech-detail" id={`detail-${key}`} aria-labelledby={`feature-${key}`} hidden={!open}>
              <p>{copy}</p>
              <a className="text-button" href="#architecture" onClick={() => onInspect(key)}>Locate in the 3D model <ArrowUpRight size={16} /></a>
            </div>
          </div>;
        })}
      </div>
    </div>
  </section>;
}

export function BeyondHardware() {
  return <section className="section closing" id="beyond-hardware" aria-labelledby="beyond-title">
    <div className="shell">
      <div className="editorial-grid">
        <div><p className="eyebrow"><span /> BEYOND HARDWARE / 004</p>
          <h2 id="beyond-title">More than the sum<br /> <em>of its parts.</em></h2>
        </div>
        <div className="editorial-copy">
          <p>The value of an object is shaped by what it can do, how long we live with it, and the memories it carries.</p>
          <p>Each Forever Console develops a history with its owner, through years of play, care, and changes to its hardware.</p>
          <p>One day, the same console could pass to someone else, carrying years of technological evolution and personal significance into another generation.</p>
        </div>
      </div>
      <p className="closing-line">Designed to evolve.<br /> <em>Made to remain.</em></p>
    </div>
  </section>;
}
