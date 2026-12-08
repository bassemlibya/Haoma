import React from 'react';
import { Arrow } from './Icon.jsx';

export default function Hero({ t, counts, jump }) {
  const stats = [
    [String(counts.products).padStart(2, '0'), t.hero.stat1],
    [String(counts.services).padStart(2, '0'), t.hero.stat2],
    [t.hero.stat3Value, t.hero.stat3]
  ];
  return (
    <section className="hero" id="top">
      <div className="hero-ribbon" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-copy" data-reveal>
          <div className="eyebrow"><span className="dot" />{t.hero.eyebrow}</div>
          <h1>{t.hero.title}</h1>
          <p className="hero-text">{t.hero.text}</p>
          <div className="hero-actions">
            <button className="btn btn-light" onClick={() => jump('services')}>{t.hero.primary}<Arrow /></button>
            <button className="btn btn-ghost" onClick={() => jump('contact')}>{t.hero.secondary}<Arrow /></button>
          </div>
        </div>
        <div className="hero-art" data-reveal>
          <div className="hero-glow" aria-hidden="true" />
          <img src="/assets/haoma-mascot.webp" alt="" width="420" height="630" fetchPriority="high" decoding="async" />
        </div>
      </div>
      <dl className="hero-stats">
        {stats.map(([value, label]) => (<div key={label}><dt>{value}</dt><dd>{label}</dd></div>))}
      </dl>
    </section>
  );
}
