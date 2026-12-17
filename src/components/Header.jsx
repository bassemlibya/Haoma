import React, { useState } from 'react';
import { Arrow } from './Icon.jsx';

const LINKS = ['about', 'services', 'products', 'one', 'labs', 'technology'];
const TARGET = { about: 'about', services: 'services', products: 'products', one: 'haoma-one', labs: 'labs', technology: 'technology' };

export default function Header({ t, rtl, onToggleLang, jump }) {
  const [open, setOpen] = useState(false);
  const go = (id) => (e) => { e.preventDefault(); setOpen(false); jump(id); };
  return (
    <header className="navbar">
      <a className="brand" href="#top" onClick={go('top')}>
        <img src="/assets/logo-purple.png" alt="HAOMA" width="112" height="53" />
      </a>
      <nav className={`nav-links${open ? ' open' : ''}`} aria-label={rtl ? 'التنقل الرئيسي' : 'Main navigation'}>
        {LINKS.map((k) => (
          <a key={k} href={`#${TARGET[k]}`} onClick={go(TARGET[k])} className={k === 'one' ? 'nav-one' : undefined}>{t.nav[k]}</a>
        ))}
        <a href="/downloads/" className="nav-downloads">{t.nav.downloads}</a>
      </nav>
      <div className="nav-actions">
        <button className="lang-toggle" onClick={onToggleLang} aria-label={rtl ? 'Switch to English' : 'التبديل إلى العربية'}>{rtl ? 'EN' : 'عربي'}</button>
        <a className="btn btn-primary nav-cta" href="#contact" onClick={go('contact')}>{t.nav.contact}<Arrow /></a>
        <button className="menu-btn" aria-label={open ? (rtl ? 'إغلاق القائمة' : 'Close menu') : (rtl ? 'فتح القائمة' : 'Open menu')} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
      </div>
    </header>
  );
}
