import React from 'react';
import { WhatsAppIcon } from './Icon.jsx';
import { whatsappUrl, messages } from '../lib/contact.js';

export default function Footer({ t, lang }) {
  const href = whatsappUrl(messages.general[lang]);
  return (
    <>
      <footer className="footer">
        <div className="footer-brand"><img src="/assets/logo-white.png" alt="HAOMA" width="75" height="36" loading="lazy" decoding="async" /><span>{t.footer}</span></div>
        <div className="footer-end"><a className="footer-wa" href={href} target="_blank" rel="noreferrer" aria-label={lang === 'ar' ? 'تواصل مع HAOMA عبر واتساب' : 'Contact HAOMA on WhatsApp'}><WhatsAppIcon /></a><span>© {new Date().getFullYear()} HAOMA</span></div>
      </footer>
      <a className="floating-wa" href={href} target="_blank" rel="noreferrer" aria-label={lang === 'ar' ? 'فتح محادثة واتساب مع HAOMA' : 'Open WhatsApp chat with HAOMA'}><WhatsAppIcon /></a>
    </>
  );
}
