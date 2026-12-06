import React, { useEffect, useState } from 'react';
import './product-page.css';

const content = {
  ar: {
    direction: 'rtl', switch: 'EN', back: 'العودة إلى HAOMA', contact: 'تواصل معنا',
    eyebrow: 'منظومة أعمال / قيد التطوير', title: 'عمليات تجارتك، في مساحة واحدة.',
    intro: 'HAOMA ONE منصة يجري تطويرها لإدارة عمليات الجملة والتوزيع، من المنتجات والمخزون إلى المبيعات والعملاء — مع تصميم يضع التشغيل المحلي واستمرارية العمل في المقدمة.',
    cta: 'ناقش احتياجك معنا', status: 'قيد التطوير — ليست متاحة تجارياً حالياً',
    sectionLabel: '01 / الفكرة', sectionTitle: 'وضوح أكبر في تفاصيل العمل اليومي.',
    sectionText: 'تتوزع بيانات التاجر عادةً بين أدوات وسجلات متعددة. تهدف HAOMA ONE إلى جمع المعلومات التشغيلية الأساسية في تجربة مترابطة، مع مراعاة طبيعة الشركات المحلية واتصال الإنترنت المتفاوت.',
    capabilitiesLabel: '02 / نطاق المنصة', capabilitiesTitle: 'تدفق مترابط للعمليات الأساسية.',
    capabilities: [
      ['01', 'الكتالوج', 'تنظيم المنتجات والتصنيفات والوحدات والأسعار.'],
      ['02', 'المخزون', 'متابعة الأرصدة وحركات الأصناف على مستوى المخازن.'],
      ['03', 'المبيعات', 'إدارة فواتير البيع وربطها بحركة المخزون.'],
      ['04', 'العملاء والموردون', 'حفظ بيانات الأطراف التجارية لدعم سير العمل.']
    ],
    localLabel: '03 / مبدأ التشغيل', localTitle: 'Local First، لا وعود اتصال دائم.',
    localText: 'يجري تصميم المنصة حول خادم محلي بوصفه مرجع التشغيل، مع اعتبار المزامنة السحابية امتداداً عند توفر الاتصال. تفاصيل العمل دون اتصال وتعارضات المزامنة ما زالت ضمن التطوير والاختبار، وليست ميزة إنتاجية مضمونة بعد.',
    faqLabel: '04 / أسئلة شائعة', faqTitle: 'ما الذي ينبغي معرفته الآن؟',
    faq: [
      ['هل HAOMA ONE متاح للاستخدام التجاري؟', 'لا. المنتج قيد التطوير، وهذه الصفحة تعريفية فقط. لن نعلن عن الإطلاق قبل اكتمال الاختبارات والتجهيز التشغيلي.'],
      ['هل يمكنني طلب عرض أو تجربة؟', 'يمكنك التواصل لمناقشة احتياجك أو متابعة تطور المنتج. أي تجربة مستقبلية ستكون ضمن نطاق محدود وبعد تحديد شروطها بوضوح.'],
      ['هل المزامنة والعمل دون إنترنت جاهزان؟', 'هما من مبادئ التصميم المستهدفة، لكن سلوك المزامنة والعمل دون اتصال ما زال يحتاج إلى استكمال الاختبارات والتحقق قبل اعتباره جاهزاً.']
    ],
    closingTitle: 'لديك احتياج في الجملة أو التوزيع؟', closingText: 'شاركنا طبيعة عملك، وسنستمع إلى احتياجك ونبقيك على اطلاع بتطور HAOMA ONE.',
    footer: '© {year} HAOMA — صفحة تعريفية لمنتج قيد التطوير.'
  },
  en: {
    direction: 'ltr', switch: 'عربي', back: 'Back to HAOMA', contact: 'Contact',
    eyebrow: 'Business platform / In development', title: 'Your wholesale operations, in one place.',
    intro: 'HAOMA ONE is being developed to manage wholesale and distribution operations—from products and inventory to sales and customers—with local operations and continuity at the center of its design.',
    cta: 'Discuss your needs', status: 'In development — not commercially available',
    sectionLabel: '01 / THE IDEA', sectionTitle: 'More clarity in everyday operations.',
    sectionText: 'Business information is often spread across multiple tools and records. HAOMA ONE aims to bring core operational information into a connected experience, with local businesses and variable internet connectivity in mind.',
    capabilitiesLabel: '02 / PLATFORM SCOPE', capabilitiesTitle: 'A connected flow for core operations.',
    capabilities: [
      ['01', 'Catalog', 'Organize products, categories, units and prices.'],
      ['02', 'Inventory', 'Track stock balances and item movements across warehouses.'],
      ['03', 'Sales', 'Manage sales invoices and link them to inventory movements.'],
      ['04', 'Customers & suppliers', 'Keep business-party records available to support workflows.']
    ],
    localLabel: '03 / OPERATING PRINCIPLE', localTitle: 'Local First, not a promise of constant connectivity.',
    localText: 'The platform is being designed around a local server as the operational source of truth, with cloud sync as an extension when connectivity is available. Offline behavior and sync conflict handling remain under development and testing; they are not yet guaranteed production features.',
    faqLabel: '04 / FAQ', faqTitle: 'What should you know today?',
    faq: [
      ['Is HAOMA ONE available for commercial use?', 'No. The product is in development and this page is informational only. We will not announce a launch until operational preparation and testing are complete.'],
      ['Can I request a briefing or pilot?', 'You can contact us to discuss your needs or follow the product’s progress. Any future pilot will be limited in scope and subject to clearly defined terms.'],
      ['Are sync and offline operation ready?', 'They are design goals, but sync and offline behavior still require further testing and validation before they can be considered ready.']
    ],
    closingTitle: 'Working in wholesale or distribution?', closingText: 'Tell us about your operations. We will listen and keep you informed as HAOMA ONE develops.',
    footer: '© {year} HAOMA — Product information; in development.'
  }
};

const whatsapp = (lang) => `https://wa.me/218944924502?text=${encodeURIComponent(lang === 'ar' ? 'مرحباً HAOMA، أرغب في مناقشة احتياجي لمنصة إدارة الجملة والتوزيع.' : 'Hello HAOMA, I would like to discuss my wholesale and distribution software needs.')}`;

export default function ProductPage() {
  const [lang, setLang] = useState('ar');
  const t = content[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.direction;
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
      <button className="one-language" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}>{t.switch}</button>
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

      <section className="one-capabilities one-section">
        <div className="one-section-heading"><div className="one-section-label">{t.capabilitiesLabel}</div><h2>{t.capabilitiesTitle}</h2></div>
        <div className="one-capability-grid">{t.capabilities.map(([num, title, text]) => <article className="one-capability" key={num}><span>{num}</span><div><h3>{title}</h3><p>{text}</p></div><b aria-hidden="true">↗</b></article>)}</div>
      </section>

      <section className="one-local one-section"><div className="one-local-mark" aria-hidden="true">LOCAL<br/>FIRST<span> / PRINCIPLE</span></div><div><div className="one-section-label">{t.localLabel}</div><h2>{t.localTitle}</h2><p>{t.localText}</p></div></section>

      <section className="one-faq one-section"><div className="one-section-heading"><div className="one-section-label">{t.faqLabel}</div><h2>{t.faqTitle}</h2></div><div className="one-faq-list">{t.faq.map(([question, answer], index) => <details key={question}><summary><span>0{index + 1}</span>{question}<b aria-hidden="true">+</b></summary><p>{answer}</p></details>)}</div></section>

      <section className="one-closing"><div className="one-section-label">HAOMA ONE / NEXT</div><h2>{t.closingTitle}</h2><p>{t.closingText}</p><a className="one-button one-button-light" href={whatsapp(lang)} target="_blank" rel="noreferrer">{t.cta}<span aria-hidden="true">↗</span></a></section>
    </main>
    <footer className="one-footer"><a href="/"><img src="/assets/haoma_white_transparent.png" alt="HAOMA" /></a><span>{t.footer.replace('{year}', new Date().getFullYear())}</span><a href="https://www.haoma.ly/" target="_blank" rel="noreferrer">haoma.ly ↗</a></footer>
  </div>;
}
