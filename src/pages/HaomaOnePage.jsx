import React, { useEffect } from 'react';
import ar from '../content/haoma-one.ar.js';
import en from '../content/haoma-one.en.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { whatsappUrl, messages } from '../lib/contact.js';
import '../styles/haoma-one.css';

const content = { ar, en };
const whatsapp = (lang) => whatsappUrl(messages.one[lang]);

export default function ProductPage() {
  const { lang, toggle } = useLanguage();
  const t = content[lang];
  useEffect(() => {
    const title = lang === 'ar' ? 'HAOMA ONE | إدارة الجملة والتوزيع — قيد التطوير' : 'HAOMA ONE | Wholesale & Distribution — In Development';
    const description = lang === 'ar'
      ? 'تعرّف على HAOMA ONE، منصة محلية أولاً لإدارة عمليات الجملة والتوزيع، قيد التطوير وغير متاحة تجارياً حالياً.'
      : 'Discover HAOMA ONE, a local-first platform for wholesale and distribution operations. In development and not commercially available.';
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = description;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = description;
  }, [lang, t.direction]);

  return <div className="one-page">
    <header className="one-header">
      <a className="one-brand" href="/"><img src="/assets/haoma_purple_transparent.png" alt="HAOMA" /></a>
      <nav aria-label={lang === 'ar' ? 'تنقل صفحة المنتج' : 'Product page navigation'}>
        <a href="/">{t.back}</a>
        <a className="one-nav-contact" href={whatsapp(lang)} target="_blank" rel="noreferrer">{t.contact} <span aria-hidden="true">↗</span></a>
      </nav>
      <button className="one-language" onClick={toggle} aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}>{t.switch}</button>
    </header>

    <main>
      <section className="one-hero">
        <div className="one-hero-copy">
          <div className="one-eyebrow"><span></span>{t.eyebrow}</div>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
          <div className="one-actions"><a className="one-button" href={whatsapp(lang)} target="_blank" rel="noreferrer">{t.cta}<span aria-hidden="true">↗</span></a><span className="one-status"><i></i>{t.status}</span></div>
        </div>
        <div className="one-hero-art" aria-hidden="true"><div className="one-orbit orbit-a"></div><div className="one-orbit orbit-b"></div><div className="one-art-card"><span>HAOMA /</span><strong>ONE</strong><small>LOCAL FIRST · ERP</small></div><span className="one-art-index">01—04</span></div>
        <div className="one-hero-foot"><span>WHOLESALE · DISTRIBUTION</span><span>LIBYA / 2026</span></div>
      </section>

      <section className="one-intro one-section">
        <div className="one-section-label">{t.sectionLabel}</div>
        <div><h2>{t.sectionTitle}</h2><p>{t.sectionText}</p></div>
      </section>

      <section className="one-problem one-section">
        <div className="one-section-heading"><div className="one-section-label">{t.problemLabel}</div><h2>{t.problemTitle}</h2></div>
        <div className="one-problem-grid"><article><span>01</span><p>{t.problemText}</p></article><article><span>02</span><p>{t.solutionText}</p></article></div>
      </section>

      <section className="one-capabilities one-section">
        <div className="one-section-heading"><div className="one-section-label">{t.capabilitiesLabel}</div><h2>{t.capabilitiesTitle}</h2></div>
        <div className="one-capability-grid">{t.capabilities.map(([num, title, text]) => <article className="one-capability" key={num}><span>{num}</span><div><h3>{title}</h3><p>{text}</p></div><b aria-hidden="true">↗</b></article>)}</div>
      </section>

      <section className="one-technology one-section">
        <div className="one-section-heading"><div className="one-section-label">{t.technologyLabel}</div><h2>{t.technologyTitle}</h2></div>
        <div className="one-technology-grid">{t.technology.map(([code, title, text]) => <article key={code}><span>{code}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className="one-local one-section"><div className="one-local-mark" aria-hidden="true">LOCAL<br/>FIRST<span> / PRINCIPLE</span></div><div><div className="one-section-label">{t.localLabel}</div><h2>{t.localTitle}</h2><p>{t.localText}</p></div></section>

      <section className="one-status one-section"><div className="one-section-heading"><div className="one-section-label">{t.statusLabel}</div><h2>{t.statusTitle}</h2></div><div className="one-status-grid"><p>{t.statusText}</p><ul>{t.statusPoints.map(point => <li key={point}>{point}</li>)}</ul></div></section>

      <section className="one-faq one-section"><div className="one-section-heading"><div className="one-section-label">{t.faqLabel}</div><h2>{t.faqTitle}</h2></div><div className="one-faq-list">{t.faq.map(([question, answer], index) => <details key={question}><summary><span>0{index + 1}</span>{question}<b aria-hidden="true">+</b></summary><p>{answer}</p></details>)}</div></section>

      <section className="one-closing"><div className="one-section-label">HAOMA ONE / NEXT</div><h2>{t.closingTitle}</h2><p>{t.closingText}</p><a className="one-button one-button-light" href={whatsapp(lang)} target="_blank" rel="noreferrer">{t.cta}<span aria-hidden="true">↗</span></a></section>
    </main>
    <footer className="one-footer"><a href="/"><img src="/assets/haoma_white_transparent.png" alt="HAOMA" /></a><span>{t.footer.replace('{year}', new Date().getFullYear())}</span><a href="https://www.haoma.ly/" target="_blank" rel="noreferrer">haoma.ly ↗</a></footer>
  </div>;
}
