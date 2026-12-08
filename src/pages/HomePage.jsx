import React from 'react';
import ar from '../content/home.ar.js';
import en from '../content/home.en.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { useReveal } from '../hooks/useReveal.js';
import Header from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import Footer from '../components/Footer.jsx';
import { About, Headquarters, Services, Products, OneSpotlight, Why, Direction, Labs, Technology, Contact } from '../components/Sections.jsx';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/home.css';

const COPY = { ar, en };

export default function HomePage() {
  const { lang, rtl, toggle } = useLanguage();
  const t = COPY[lang];
  useReveal([lang]);
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const counts = { products: t.products.items.length, services: t.services.items.length };
  return (
    <div className="site">
      <Header t={t} rtl={rtl} onToggleLang={toggle} jump={jump} />
      <main>
        <Hero t={t} counts={counts} jump={jump} />
        <About t={t} />
        <Headquarters t={t} rtl={rtl} jump={jump} />
        <Services t={t} />
        <Products t={t} rtl={rtl} jump={jump} />
        <OneSpotlight t={t} jump={jump} />
        <Why t={t} />
        <Direction t={t} />
        <Labs t={t} />
        <Technology t={t} />
        <Contact t={t} lang={lang} />
      </main>
      <Footer t={t} lang={lang} />
    </div>
  );
}
