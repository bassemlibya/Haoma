import React from 'react';
import SectionHead from './SectionHead.jsx';
import { Arrow, ProductIcon, WhatsAppIcon } from './Icon.jsx';
import { PRODUCT_STYLE } from '../content/products.js';
import { PHONE, PHONE_DISPLAY, whatsappUrl, messages } from '../lib/contact.js';

export function About({ t }) {
  const a = t.about;
  return (
    <section id="about" className="section about" data-reveal>
      <div className="kicker">{a.label}</div>
      <div className="about-grid">
        <h2>{a.title}</h2>
        <div className="about-body"><p className="lead">{a.text1}</p><p>{a.text2}</p><blockquote>“{a.quote}”</blockquote></div>
      </div>
    </section>
  );
}

export function Headquarters({ t, rtl, jump }) {
  const h = t.headquarters;
  return (
    <section id="headquarters" className="section tint headquarters" data-reveal>
      <div className="kicker">{h.label}</div>
      <div className="hq-grid">
        <div><h2>{h.title}</h2><p className="muted">{h.text}</p>
          <a className="link" href="#contact" onClick={(e) => { e.preventDefault(); jump('contact'); }}>{rtl ? 'تواصل مع فريق HAOMA' : 'Contact the HAOMA team'} <Arrow /></a></div>
        <div className="hq-card"><span className="hq-index">HAOMA / 01</span><strong>{h.city}</strong><span>{h.country}</span><small>{h.note}</small></div>
      </div>
    </section>
  );
}

export function Services({ t }) {
  const s = t.services;
  return (
    <section id="services" className="section dark" data-reveal>
      <SectionHead light label={s.label} title={s.title} text={s.intro} />
      <div className="service-list">
        {s.items.map(([num, title, desc]) => (
          <article className="service-row" key={num} data-reveal><span className="num">{num}</span><h3>{title}</h3><p>{desc}</p><Arrow /></article>
        ))}
      </div>
    </section>
  );
}

const statusKey = (t, status) => (status === t.products.available ? 'available' : status === t.products.beta ? 'beta' : 'building');

export function Products({ t, rtl, jump }) {
  const p = t.products;
  return (
    <section id="products" className="section products" data-reveal>
      <SectionHead label={p.label} title={p.title} text={p.intro} />
      <div className="product-grid">
        {p.items.map(([name, category, desc, status, key], i) => {
          const style = PRODUCT_STYLE[key];
          return (
            <article className="product-card" key={name} style={{ '--c': style.color }} data-reveal>
              <figure className="product-figure">
                <img src={style.character === 'haoma-mascot' ? '/assets/haoma-mascot.webp' : `/assets/characters/${style.character}.webp`} alt="" width="300" height="440" loading="lazy" decoding="async" />
                <div className="product-top">
                  <span className="product-icon"><ProductIcon name={style.icon} /></span>
                  <span className={`status ${statusKey(t, status)}`}>{status}</span>
                </div>
              </figure>
              <div className="product-body">
                <div className="product-no">/{String(i + 1).padStart(2, '0')}</div>
                <h3>{name}</h3>
                <div className="product-cat">{category}</div>
                <p>{desc}</p>
                {style.href
                  ? <a className="link" href={style.href}>{rtl ? 'اعرف المزيد' : 'Learn more'} <Arrow /></a>
                  : <a className="link" href="#contact" onClick={(e) => { e.preventDefault(); jump('contact'); }}>{rtl ? 'اعرف المزيد' : 'Learn more'} <Arrow /></a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function OneSpotlight({ t, jump }) {
  const o = t.one;
  return (
    <section id="haoma-one" className="section tint one-feature" data-reveal>
      <div>
        <div className="kicker">{o.label}</div>
        <h2>{o.title}</h2>
        <p className="muted">{o.text}</p>
        <a className="btn btn-primary" href="#contact" onClick={(e) => { e.preventDefault(); jump('contact'); }}>{o.cta}<Arrow /></a>
      </div>
      <div className="one-panel">
        <div className="one-panel-top"><span className="one-mark">01</span><span className="status building">{o.status}</span></div>
        <ul>{o.points.map((pt, i) => <li key={pt}><span>0{i + 1}</span>{pt}</li>)}</ul>
        <div className="one-panel-foot"><span>LOCAL FIRST</span><span>HAOMA / ONE</span></div>
      </div>
    </section>
  );
}

export function Why({ t }) {
  const w = t.why;
  return (
    <section id="why" className="section why" data-reveal>
      <div><div className="kicker">{w.label}</div><h2>{w.title}</h2></div>
      <div className="why-list">
        {w.items.map(([num, title, desc]) => (<article key={num} data-reveal><span className="num">{num}</span><div><h3>{title}</h3><p>{desc}</p></div></article>))}
      </div>
    </section>
  );
}

export function Direction({ t }) {
  const v = t.vision;
  return (
    <section className="section direction" data-reveal>
      <div className="kicker">{v.label}</div>
      <div className="direction-grid">
        <div className="d-card accent" data-reveal><span className="num">01</span><h3>{v.visionTitle}</h3><p>{v.vision}</p></div>
        <div className="d-card" data-reveal><span className="num">02</span><h3>{v.missionTitle}</h3><p>{v.mission}</p></div>
        <div className="d-card" data-reveal><span className="num">03</span><h3>{v.valuesTitle}</h3><div className="tags">{v.values.map((x) => <span key={x}>{x}</span>)}</div></div>
      </div>
    </section>
  );
}

export function Labs({ t }) {
  const l = t.labs;
  return (
    <section id="labs" className="section dark" data-reveal>
      <SectionHead light label={l.label} title={l.title} text={l.text} />
      <div className="lab-grid">
        {l.items.map(([code, title, desc]) => (<article className="lab-card" key={code} data-reveal><span className="code">{code}</span><h3>{title}</h3><p>{desc}</p></article>))}
      </div>
    </section>
  );
}

export function Technology({ t }) {
  const x = t.technology;
  return (
    <section id="technology" className="section technology" data-reveal>
      <SectionHead label={x.label} title={x.title} text={x.text} />
      <div className="tech-list">
        {x.items.map(([code, title, desc]) => (<article key={code} data-reveal><span className="code">{code}</span><div><h3>{title}</h3><p>{desc}</p></div><Arrow /></article>))}
      </div>
    </section>
  );
}

export function Contact({ t, lang }) {
  const c = t.contact;
  const wa = whatsappUrl(messages.general[lang]);
  return (
    <section id="contact" className="section dark contact">
      <div>
        <div className="kicker">{c.label}</div>
        <h2>{c.title}</h2>
        <p className="muted">{c.text}</p>
        <div className="contact-actions">
          <a className="btn btn-light" href={`tel:${PHONE}`}>{c.cta}<Arrow /></a>
          <a className="wa-link" href={wa} target="_blank" rel="noreferrer"><span className="wa-ico"><WhatsAppIcon /></span>{lang === 'ar' ? 'واتساب مباشر' : 'WhatsApp chat'}<Arrow /></a>
        </div>
      </div>
      <dl className="contact-details">
        <div><dt>{c.phoneLabel}</dt><dd><a dir="ltr" href={`tel:${PHONE}`}>{PHONE_DISPLAY}</a></dd></div>
        <div><dt>{c.webLabel}</dt><dd><a href="https://www.haoma.ly" target="_blank" rel="noreferrer">www.haoma.ly</a></dd></div>
        <div><dt>{c.areaLabel}</dt><dd className="small">{c.area}</dd></div>
      </dl>
    </section>
  );
}
