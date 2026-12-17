import React, { useEffect, useState } from 'react';
import ar from '../content/downloads.ar.js';
import en from '../content/downloads.en.js';
import { useLanguage } from '../hooks/useLanguage.js';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/downloads.css';

const COPY = { ar, en };
const STATUS_CLASS = {
  available: 'status-available',
  coming_soon: 'status-coming',
  testing: 'status-testing',
  unavailable: 'status-unavailable'
};

function fmtSize(bytes) {
  if (!bytes) return '—';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
}

function fmtDate(value) {
  if (!value) return '—';
  try { return new Date(value).toLocaleDateString(undefined, { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }); } catch { return value; }
}

export default function DownloadsPage() {
  const { lang, rtl, toggle } = useLanguage();
  const t = COPY[lang];
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    const title = lang === 'ar' ? 'HAOMA Official Downloads | HAOMA' : 'HAOMA Official Downloads | HAOMA';
    document.title = title;
    fetch('/downloads/releases.json', { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(setData)
      .catch(() => setErr(true));
  }, [lang]);

  const products = data?.products || [];

  return (
    <div className="dl-site" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="dl-header">
        <a className="dl-brand" href="/"><img src="/assets/logo-purple.png" alt="HAOMA" width="112" height="53" /></a>
        <nav className="dl-nav" aria-label={rtl ? 'تنقل' : 'Navigation'}>
          <a href="/">{t.nav.home}</a>
          <a href="/downloads/" aria-current="page">{t.nav.downloads}</a>
        </nav>
        <div className="dl-actions">
          <button className="dl-lang" onClick={toggle} aria-label={rtl ? 'Switch to English' : 'التبديل إلى العربية'}>{rtl ? 'EN' : 'عربي'}</button>
          <a className="dl-contact" href="/#contact">{t.nav.contact}</a>
        </div>
      </header>

      <main>
        <section className="dl-hero">
          <div className="dl-hero-inner">
            <span className="dl-eyebrow">{t.hero.eyebrow}</span>
            <h1>{t.hero.title}</h1>
            <p>{t.hero.text}</p>
          </div>
        </section>

        <section className="dl-section" id="apps">
          <div className="dl-container">
            <h2>{t.apps.title}</h2>
            <p className="dl-sub">{t.apps.subtitle}</p>
            {err && <p className="dl-error">{t.error}</p>}
            {!data && !err && <p className="dl-loading">{t.loading}</p>}
            <div className="dl-grid">
              {products.map((p, i) => {
                const statusKey = (p.status || 'unavailable').toLowerCase().replace(/\s+/g, '_');
                const statusLabel = t.status[statusKey] || p.status;
                const canDownload = statusKey === 'available' && !!p.download_url;
                return (
                  <article className="dl-card" key={`${p.platform}-${i}`}>
                    <div className="dl-card-head">
                      <div>
                        <span className="dl-app-name">{p.product_name}</span>
                        <h3>{t.apps.name} — {p.platform}</h3>
                      </div>
                      <span className={`dl-status ${STATUS_CLASS[statusKey] || 'status-unavailable'}`}>{statusLabel}</span>
                    </div>
                    <dl className="dl-meta">
                      <div><dt>{t.apps.platformLabel}</dt><dd>{p.platform}</dd></div>
                      <div><dt>{t.apps.versionLabel}</dt><dd>{p.version || '—'}</dd></div>
                      <div><dt>{t.apps.buildLabel}</dt><dd>{p.build_number || '—'}</dd></div>
                      <div><dt>{t.apps.releaseDateLabel}</dt><dd>{fmtDate(p.release_date)}</dd></div>
                      <div><dt>{t.apps.sizeLabel}</dt><dd>{fmtSize(p.file_size)}</dd></div>
                    </dl>
                    <p className="dl-req"><strong>{t.apps.requirementsLabel}:</strong> {p.minimum_requirements}</p>
                    {p.release_notes && <p className="dl-notes"><strong>{t.apps.releaseNotesLabel}:</strong> {p.release_notes}</p>}
                    <div className="dl-card-actions">
                      {canDownload && p.platform !== 'Web App' && (
                        <a className="dl-btn dl-btn-primary" href={p.download_url} download rel="noopener">
                          {t.apps.download}
                        </a>
                      )}
                      {canDownload && p.platform === 'Web App' && (
                        <a className="dl-btn dl-btn-primary" href={p.download_url} target="_blank" rel="noopener noreferrer">
                          {t.apps.openWeb}
                        </a>
                      )}
                    </div>
                    {!canDownload && statusKey === 'coming_soon' && p.platform !== 'Web App' && (
                      <p className="dl-note">{t.apps.comingSoonNote}</p>
                    )}
                    {!canDownload && statusKey !== 'coming_soon' && (
                      <p className="dl-note">{t.apps.noFile}</p>
                    )}
                    {p.platform === 'Web App' && (
                      <p className="dl-note">{t.apps.webNote}</p>
                    )}
                  </article>
                );
              })}
            </div>
            {data?.future_platforms?.length > 0 && (
              <div className="dl-future">
                <h3>{lang === 'ar' ? 'منصات مستقبلية' : 'Future platforms'}</h3>
                <ul>
                  {data.future_platforms.map((fp, i) => (
                    <li key={i}>{fp.product_name} — {fp.platform}: <span className="dl-status status-coming">{t.status.coming_soon}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <section className="dl-section dl-section-alt" id="version">
          <div className="dl-container">
            <h2>{t.versionInfo.title}</h2>
            <div className="dl-version-grid">
              {products.map((p, i) => (
                <div className="dl-version-card" key={`v-${p.platform}-${i}`}>
                  <h3>{p.product_name} — {p.platform}</h3>
                  <dl>
                    <div><dt>{t.versionInfo.currentVersion}</dt><dd>{p.version || '—'}</dd></div>
                    <div><dt>{t.versionInfo.releaseDate}</dt><dd>{fmtDate(p.release_date)}</dd></div>
                    <div><dt>{t.versionInfo.buildNumber}</dt><dd>{p.build_number || '—'}</dd></div>
                    <div><dt>{t.versionInfo.sha256}</dt><dd className="dl-mono">{p.sha256 || '—'}</dd></div>
                    <div><dt>{t.versionInfo.releaseNotes}</dt><dd>{p.release_notes || '—'}</dd></div>
                    <div><dt>{t.versionInfo.previousVersions}</dt><dd>{(p.previous_versions && p.previous_versions.length) ? p.previous_versions.join(', ') : t.versionInfo.none}</dd></div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="dl-section" id="guides">
          <div className="dl-container">
            <h2>{t.guides.title}</h2>
            <div className="dl-guide-grid">
              <article className="dl-guide"><h3>{t.guides.windows}</h3><p>{t.guides.windowsText}</p></article>
              <article className="dl-guide"><h3>{t.guides.android}</h3><p>{t.guides.androidText}</p></article>
              <article className="dl-guide"><h3>{t.guides.web}</h3><p>{t.guides.webText}</p></article>
              <article className="dl-guide"><h3>{t.guides.troubleshooting}</h3><p>{t.guides.troubleshootingText}</p></article>
            </div>
          </div>
        </section>

        <section className="dl-section dl-section-alt" id="security">
          <div className="dl-container">
            <h2>{t.security.title}</h2>
            <ul className="dl-security">
              <li>{t.security.official}</li>
              <li>{t.security.verify}</li>
              <li>{t.security.version}</li>
              <li>{t.security.warning}</li>
            </ul>
            <div className="dl-verify">
              <h3>{t.security.howToVerify}</h3>
              <code>{t.security.windowsCmd}</code>
              <code>{t.security.linuxCmd}</code>
              <code>{t.security.macCmd}</code>
            </div>
          </div>
        </section>
      </main>

      <footer className="dl-footer">
        <span>HAOMA</span>
        <span>{t.footer}</span>
        <span>© {new Date().getFullYear()} HAOMA</span>
      </footer>
    </div>
  );
}