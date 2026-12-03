import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const copy = {
  ar: {
    nav: { about: 'من نحن', services: 'خدماتنا', products: 'منتجاتنا', labs: 'المختبر', technology: 'التقنية', contact: 'تواصل معنا' },
    hero: {
      eyebrow: 'هندسة برمجيات وحلول رقمية',
      title: 'نحوّل الأفكار إلى أنظمة تصنع المستقبل.',
      text: 'نطوّر البرمجيات، ونبني الأنظمة الذكية، ونقدم حلولاً تقنية متكاملة تساعد المؤسسات والأعمال على العمل بكفاءة أعلى، واتخاذ قرارات أفضل، ومواكبة المستقبل الرقمي.',
      primary: 'اكتشف حلولنا', secondary: 'ابدأ محادثة', stat1: 'منتجات رقمية', stat2: 'حلول قابلة للتوسع', stat3: 'مدن نخدمها',
      scroll: 'استكشف HAOMA'
    },
    about: { label: '01 / من نحن', title: 'التكنولوجيا ليست مجرد أدوات. إنها بنية تصنع فرصاً جديدة.', text1: 'HAOMA | هاوما شركة متخصصة في هندسة البرمجيات وتطوير الأنظمة الإلكترونية والحلول التقنية المتكاملة.', text2: 'نعمل على ابتكار وتطوير حلول رقمية تجمع بين قوة التكنولوجيا، ودقة التصميم، وذكاء إدارة العمليات، بهدف مساعدة المؤسسات والشركات على تطوير أعمالها وتحسين كفاءتها التشغيلية.', quote: 'نبني الحلول التقنية، ونصمم إمكانات المستقبل.' },
    services: { label: '02 / خدماتنا', title: 'حلول تقنية مصممة حول احتياجاتك الحقيقية.', intro: 'من الفكرة إلى التشغيل، نربط الاستراتيجية بالهندسة لنصنع أنظمة عملية، آمنة، وقابلة للنمو.', items: [
      ['01', 'هندسة وتطوير البرمجيات', 'أنظمة وبرامج مخصصة تبدأ بتحليل المتطلبات وتنتهي بتجربة موثوقة قابلة للتوسع.'],
      ['02', 'الأنظمة الإدارية والمؤسسية', 'حلول ERP لإدارة الموارد والعمليات والمبيعات والمخزون والموظفين والبيانات.'],
      ['03', 'تطبيقات الهواتف والمنصات الرقمية', 'تجارب Android وiOS ومنصات إلكترونية سريعة لخدمات رقمية أكثر قرباً من عملائك.'],
      ['04', 'الذكاء الاصطناعي والأتمتة', 'تحليل البيانات وأتمتة المهام المتكررة لدعم القرار ورفع الإنتاجية.'],
      ['05', 'البنية التقنية وأمن المعلومات', 'قواعد بيانات، تخزين، صلاحيات، حماية ونسخ احتياطي مبنية على أسس متينة.'],
      ['06', 'الاستشارات والتحول الرقمي', 'هندسة الحلول وتحديث الأنظمة وتحويل الإجراءات التقليدية إلى عمليات رقمية.']
    ] },
    products: { label: '03 / محفظتنا', title: 'منتجات تحمل اسم HAOMA إلى قطاعات مختلفة.', intro: 'منظومات متخصصة، لكل منها وظيفة واضحة وتأثير قابل للقياس. نعرض حالة كل منتج بوضوح.', available: 'متاح', beta: 'تجريبي', building: 'قيد التطوير', items: [
      ['HAOMA EDU', 'أنظمة التعليم والإدارة المدرسية', 'إدارة الطلاب والمعلمين والفصول والجداول والامتحانات والتقارير من مساحة واحدة.', 'متاح', 'edu'],
      ['HAOMA OIL', 'الأنظمة الصناعية والتجارية', 'نظام متكامل لمراكز تغيير الزيوت وقطع الغيار، من نقطة البيع حتى التقارير التشغيلية.', 'متاح', 'oil'],
      ['HAOMA FINANCE', 'الحلول المالية', 'إدارة المصروفات والإيرادات والميزانيات والتقارير والتحليلات المالية.', 'تجريبي', 'finance'],
      ['HAOMA NEXUS', 'المنصات الرقمية والتجارة', 'منظومة منصات مترابطة للتجارة والخدمات والتوصيل والتنقل وإدارة الأعمال.', 'قيد التطوير', 'nexus'],
      ['HAOMA INDUSTRIAL', 'الحلول الصناعية', 'إدارة الخزانات والمخزون والعمليات الصناعية وتحليل المؤشرات التشغيلية.', 'قيد التطوير', 'industrial'],
      ['HAOMA MOBILITY', 'الموقع والتنقل الذكي', 'خرائط وملاحة وخدمات مواقع وحلول رقمية مرتبطة بالتنقل والخدمات الميدانية.', 'تجريبي', 'mobility']
    ] },
    why: { label: '04 / لماذا HAOMA', title: 'هندسة مدروسة. أثر واضح.', items: [['01', 'هندسة برمجية مدروسة', 'معمارية قابلة للصيانة والتوسع، لا حلول مؤقتة.'], ['02', 'أتمتة ذكية', 'نبسّط الإجراءات ونقلل الأعمال اليدوية ونرفع كفاءة التشغيل.'], ['03', 'الخصوصية وأمن البيانات', 'حماية المعلومات والتحكم في الوصول جزء من التصميم منذ البداية.'], ['04', 'حلول مصممة حسب الاحتياج', 'لا نؤمن بحل واحد للجميع؛ نبني ما يناسب طبيعة نشاطك.'], ['05', 'دعم وتطوير مستمر', 'نرافقك بعد الإطلاق بالتحديثات والتحسينات والمساندة التقنية.']] },
    vision: { label: '05 / توجهنا', visionTitle: 'رؤيتنا', vision: 'أن نكون من الشركات التقنية الرائدة في تطوير الأنظمة الإلكترونية والحلول الرقمية، وأن نساهم في بناء مستقبل أكثر ذكاءً وكفاءة للأعمال والمؤسسات في ليبيا والمنطقة.', missionTitle: 'رسالتنا', mission: 'تقديم حلول تقنية مبتكرة وعملية، تجمع بين الجودة الهندسية والابتكار وسهولة الاستخدام، وتساعد عملاءنا على تحقيق أهدافهم من خلال التكنولوجيا.', valuesTitle: 'قيمنا', values: ['الابتكار والتطوير', 'الجودة والموثوقية', 'الخصوصية والأمان', 'الشفافية والاحترافية', 'التركيز على احتياجات العملاء', 'الاستدامة والتوسع التقني'] },
    labs: { label: '04 / HAOMA LABS', title: 'مساحة للأفكار قبل أن تصبح منتجات.', text: 'نستكشف الذكاء الاصطناعي، الرؤية الحاسوبية، الأتمتة والحوسبة العلمية عبر تجارب صغيرة تقود إلى حلول أكبر.', items: [['AI','ذكاء اصطناعي عملي','نماذج وأدوات تضيف قيمة واضحة إلى سير العمل.'],['CV','رؤية حاسوبية','فهم الصور والفيديو لبناء عمليات أكثر دقة.'],['AUTO','أتمتة','تقليل التكرار وتحويل الخطوات اليدوية إلى أنظمة قابلة للقياس.']] },
    technology: { label: '05 / TECHNOLOGY', title: 'نبني الأنظمة من الداخل إلى الخارج.', text: 'اختياراتنا التقنية ليست قائمة أسماء؛ إنها مبادئ تساعد المنتج على أن يكون سريعاً، آمناً، قابلاً للصيانة ومستعداً للنمو.', items: [['Architecture','معمارية مرنة','أنظمة modular قابلة للتوسع والتكامل دون تعقيد غير ضروري.'],['Privacy','الخصوصية أولاً','تقليل البيانات، وضوح الصلاحيات، وحماية المعلومات منذ التصميم.'],['Offline','جاهزية العمل','دعم التشغيل المرن والأنظمة التي لا تعتمد كلياً على اتصال مستمر.'],['Security','أمان مدمج','ضوابط الوصول والنسخ الاحتياطي والمراقبة جزء من دورة البناء.']] },
    contact: { label: '08 / تواصل معنا', title: 'لنبنِ معاً ما هو قادم.', text: 'هل لديك فكرة أو مشروع أو تحتاج إلى تطوير نظام تقني لأعمالك؟ يسعدنا التواصل معك ودراسة احتياجاتك وتقديم الحل المناسب.', phoneLabel: 'الهاتف', webLabel: 'الموقع الإلكتروني', areaLabel: 'نطاق العمل', area: 'ليبيا — بنغازي، طرابلس، سبها، ومختلف المدن الليبية', cta: 'تحدث مع فريقنا' },
    footer: 'Technology. Engineered for Progress.'
  },
  en: {
    nav: { about: 'About', services: 'Services', products: 'Products', labs: 'Labs', technology: 'Technology', contact: 'Contact' },
    hero: { eyebrow: 'Software engineering & digital solutions', title: 'We turn ideas into systems that shape what’s next.', text: 'We build software, intelligent systems and integrated technology solutions that help organizations work smarter, make better decisions and move confidently into the digital future.', primary: 'Explore solutions', secondary: 'Start a conversation', stat1: 'Digital products', stat2: 'Scalable solutions', stat3: 'Cities we serve', scroll: 'Explore HAOMA' },
    about: { label: '01 / About us', title: 'Technology is more than tools. It is an architecture for opportunity.', text1: 'HAOMA is a software engineering company focused on electronic systems and integrated digital solutions.', text2: 'We combine the power of technology, the precision of design and the intelligence of operations to help organizations grow and operate better.', quote: 'We build technical solutions and design the potential of tomorrow.' },
    services: { label: '02 / Services', title: 'Technology shaped around the reality of your business.', intro: 'From idea to operation, we connect strategy with engineering to build practical, secure and scalable systems.', items: [['01','Software engineering','Custom systems that begin with requirements and end with a trusted, scalable experience.'],['02','Enterprise systems','ERP solutions for resources, operations, sales, inventory, people and data.'],['03','Mobile apps & platforms','Fast Android, iOS and web experiences that bring digital services closer to customers.'],['04','AI & automation','Data intelligence and automated workflows that support decisions and increase productivity.'],['05','Infrastructure & security','Databases, storage, access control, protection and backup built on solid foundations.'],['06','Consulting & digital transformation','Solution architecture, system modernization and the shift from manual to digital operations.']] },
    products: { label: '03 / Our portfolio', title: 'Products carrying the HAOMA name into new sectors.', intro: 'Focused systems, each with a clear job and measurable impact. Every product has a transparent status.', available: 'Available', beta: 'Pilot', building: 'In development', items: [['HAOMA EDU','Education & school administration','Manage students, teachers, classes, schedules, exams and reports from one place.','Available','edu'],['HAOMA OIL','Industrial & commercial systems','An end-to-end platform for oil-change centers and parts, from POS to operations reporting.','Available','oil'],['HAOMA FINANCE','Financial solutions','Manage expenses, revenue, budgets, reporting and financial analysis.','Pilot','finance'],['HAOMA NEXUS','Digital platforms & commerce','Connected platforms for commerce, services, delivery, mobility and business operations.','In development','nexus'],['HAOMA INDUSTRIAL','Industrial solutions','Tank, inventory and industrial operations management with live performance insight.','In development','industrial'],['HAOMA MOBILITY','Smart mobility & location','Maps, navigation, location services and digital tools for field operations.','Pilot','mobility']] },
    why: { label: '04 / Why HAOMA', title: 'Thoughtful engineering. Visible impact.', items: [['01','Engineered with intent','Maintainable, scalable architecture—not temporary fixes.'],['02','Intelligent automation','We simplify workflows, reduce manual work and improve operational efficiency.'],['03','Privacy & data security','Information protection and access control are designed in from the start.'],['04','Built around your needs','There is no one-size-fits-all answer. We build for your context.'],['05','Continuous support','We stay with you after launch through updates, improvements and technical care.']] },
    vision: { label: '05 / Our direction', visionTitle: 'Vision', vision: 'To become a leading technology company in electronic systems and digital solutions, contributing to a smarter, more efficient future for businesses and institutions in Libya and the region.', missionTitle: 'Mission', mission: 'To deliver innovative, practical technology that brings together engineering quality, creativity and ease of use—helping our clients reach their goals through technology.', valuesTitle: 'Values', values: ['Innovation & growth','Quality & reliability','Privacy & security','Transparency & professionalism','Customer focus','Sustainable scale'] },
    labs: { label: '04 / HAOMA LABS', title: 'A space for ideas before they become products.', text: 'We explore AI, computer vision, automation and scientific computing through focused experiments that lead to bigger solutions.', items: [['AI','Practical AI','Models and tools that add clear value to real workflows.'],['CV','Computer vision','Understanding images and video to build more precise operations.'],['AUTO','Automation','Reducing repetition and turning manual steps into measurable systems.']] },
    technology: { label: '05 / TECHNOLOGY', title: 'We build systems from the inside out.', text: 'Our technology choices are not a list of names. They are principles that keep products fast, secure, maintainable and ready to grow.', items: [['Architecture','Flexible architecture','Modular systems that scale and integrate without unnecessary complexity.'],['Privacy','Privacy by design','Less data, clear permissions and protected information from the start.'],['Offline','Ready to operate','Flexible systems that do not depend entirely on a constant connection.'],['Security','Security built in','Access control, backups and observability are part of the build cycle.']] },
    contact: { label: '08 / Contact', title: 'Let’s build what’s next.', text: 'Have an idea, a project or a business system in mind? We would be glad to understand your needs and shape the right solution.', phoneLabel: 'Phone', webLabel: 'Website', areaLabel: 'Working across', area: 'Libya — Benghazi, Tripoli, Sabha and cities across the country', cta: 'Talk to our team' },
    footer: 'Technology. Engineered for Progress.'
  }
};

function Arrow() { return <span className="arrow">↗</span>; }
function WhatsAppIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.08 0C5.55 0 .24 5.31.24 11.84c0 2.09.55 4.13 1.59 5.93L.13 24l6.38-1.67a11.8 11.8 0 0 0 5.57 1.41h.01c6.52 0 11.83-5.31 11.83-11.84 0-3.16-1.23-6.13-3.42-8.4Zm-8.42 18.2h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.22-3.78.99 1.01-3.68-.24-.38a9.82 9.82 0 1 1 8.38 4.66Zm5.38-7.36c-.29-.15-1.71-.84-1.98-.93-.27-.1-.46-.15-.66.15-.19.29-.75.93-.92 1.12-.17.2-.34.22-.63.07-.29-.15-1.2-.44-2.29-1.41-.85-.76-1.42-1.7-1.59-1.99-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.19-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.58-.9-2.17-.24-.57-.48-.49-.66-.5h-.56c-.2 0-.52.07-.8.37-.27.29-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.06.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.62.72.23 1.38.2 1.9.12.58-.09 1.71-.7 1.95-1.37.24-.68.24-1.26.17-1.38-.07-.12-.26-.19-.55-.34Z"/></svg>; }

function App() {
  const [lang, setLang] = useState('ar');
  const [menuOpen, setMenuOpen] = useState(false);
  const t = copy[lang];
  const rtl = lang === 'ar';
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = rtl ? 'rtl' : 'ltr'; }, [lang, rtl]);
  useEffect(() => {
    const items = document.querySelectorAll('.reveal-on-scroll');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -48px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [lang]);
  const jump = (id) => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

  return <div className="site-shell">
    <div className="topline"><span>HAOMA / هاوما</span><span>{rtl ? 'شركة هاوما للأنظمة الإلكترونية والحلول التقنية.' : 'Electronic systems & technology solutions.'}</span></div>
    <header className="navbar">
      <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); jump('top'); }}><img src="/assets/haoma_purple_transparent.png" alt="HAOMA" width="112" height="53" /></a>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label={rtl ? 'التنقل الرئيسي' : 'Main navigation'}>
        <a href="#about" onClick={() => jump('about')}>{t.nav.about}</a><a href="#services" onClick={() => jump('services')}>{t.nav.services}</a><a href="#products" onClick={() => jump('products')}>{t.nav.products}</a><a href="#labs" onClick={() => jump('labs')}>{t.nav.labs}</a><a href="#technology" onClick={() => jump('technology')}>{t.nav.technology}</a><a href="#contact" onClick={() => jump('contact')}>{t.nav.contact}</a>
      </nav>
      <div className="nav-actions"><button className="lang-toggle" onClick={() => setLang(rtl ? 'en' : 'ar')}>{rtl ? 'EN' : 'عربي'}</button><button className="menu-btn" aria-label={menuOpen ? (rtl ? 'إغلاق القائمة' : 'Close menu') : (rtl ? 'فتح القائمة' : 'Open menu')} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span></span><span></span></button></div>
    </header>

    <main id="top">
      <section className="hero section-pad">
        <div className="hero-grid"><div className="hero-copy reveal"><div className="eyebrow"><span className="dot"></span>{t.hero.eyebrow}</div><h1>{t.hero.title}</h1><p className="hero-text">{t.hero.text}</p><div className="hero-actions"><button className="btn btn-primary" onClick={() => jump('services')}>{t.hero.primary}<Arrow /></button><button className="text-btn" onClick={() => jump('contact')}>{t.hero.secondary} <Arrow /></button></div></div><div className="hero-mark reveal-delay"><div className="hero-orbit orbit-1"></div><div className="hero-orbit orbit-2"></div><div className="hero-orbit orbit-3"></div><img src="/assets/haoma_purple_transparent.png" alt="HAOMA mark" className="hero-logo" width="310" height="147" fetchPriority="high" decoding="async" /><span className="hero-index">01</span><span className="hero-caption">{t.footer}</span></div></div>
        <div className="hero-bottom"><div className="stats"><div><strong>06</strong><span>{t.hero.stat1}</span></div><div><strong>∞</strong><span>{t.hero.stat2}</span></div><div><strong>05</strong><span>{t.hero.stat3}</span></div></div><button className="scroll-cue" onClick={() => jump('about')}><span>{t.hero.scroll}</span><span className="scroll-line"></span></button></div>
      </section>

      <section id="about" className="about section-pad section-line reveal-on-scroll"><div className="section-kicker">{t.about.label}</div><div className="about-grid"><h2>{t.about.title}</h2><div className="about-body"><p className="lead">{t.about.text1}</p><p>{t.about.text2}</p><div className="quote">“{t.about.quote}”</div></div></div></section>

      <section id="services" className="services section-pad dark-section reveal-on-scroll"><div className="section-head"><div className="section-kicker">{t.services.label}</div><div><h2>{t.services.title}</h2><p>{t.services.intro}</p></div></div><div className="service-list">{t.services.items.map(([num,title,desc]) => <article className="service-row reveal-item" key={num}><span className="row-num">{num}</span><h3>{title}</h3><p>{desc}</p><span className="row-arrow"><Arrow /></span></article>)}</div></section>

      <section id="products" className="products section-pad section-line reveal-on-scroll"><div className="section-head"><div className="section-kicker">{t.products.label}</div><div><h2>{t.products.title}</h2><p>{t.products.intro}</p></div></div><div className="product-grid">{t.products.items.map(([name,category,desc,status,accent]) => <article className={`product-card ${accent} reveal-item`} key={name}><div className="product-visual"><span className="product-number">/{String(t.products.items.findIndex(item => item[0] === name) + 1).padStart(2,'0')}</span><span className="product-glyph">{accent === 'edu' ? 'ED' : accent === 'oil' ? 'OI' : accent === 'finance' ? 'FN' : accent === 'nexus' ? 'NX' : accent === 'industrial' ? 'IN' : 'MO'}</span></div><div className="product-info"><div className="product-meta"><span>{category}</span><span className={`status ${status === t.products.available ? 'available' : status === t.products.beta ? 'beta' : 'building'}`}>{status}</span></div><h3>{name}</h3><p>{desc}</p><a href="#contact" onClick={() => jump('contact')}>{rtl ? 'اعرف المزيد' : 'Learn more'} <Arrow /></a></div></article>)}</div></section>

      <section id="why" className="why section-pad reveal-on-scroll"><div className="why-intro"><div className="section-kicker">{t.why.label}</div><h2>{t.why.title}</h2></div><div className="why-list">{t.why.items.map(([num,title,desc]) => <article key={num} className="why-item reveal-item"><span>{num}</span><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div></section>

      <section className="direction section-pad reveal-on-scroll"><div className="section-kicker">{t.vision.label}</div><div className="direction-grid"><div className="direction-card accent-card reveal-item"><span className="card-label">01</span><h3>{t.vision.visionTitle}</h3><p>{t.vision.vision}</p></div><div className="direction-card reveal-item"><span className="card-label">02</span><h3>{t.vision.missionTitle}</h3><p>{t.vision.mission}</p></div><div className="values-card reveal-item"><span className="card-label">03</span><h3>{t.vision.valuesTitle}</h3><div className="value-tags">{t.vision.values.map(value => <span key={value}>{value}</span>)}</div></div></div></section>

      <section id="labs" className="labs section-pad dark-section reveal-on-scroll"><div className="section-head"><div className="section-kicker">{t.labs.label}</div><div><h2>{t.labs.title}</h2><p>{t.labs.text}</p></div></div><div className="lab-grid">{t.labs.items.map(([code,title,desc]) => <article className="lab-card reveal-item" key={code}><span className="lab-code">{code}</span><h3>{title}</h3><p>{desc}</p><span className="lab-line"></span></article>)}</div></section>

      <section id="technology" className="technology section-pad section-line reveal-on-scroll"><div className="section-head"><div className="section-kicker">{t.technology.label}</div><div><h2>{t.technology.title}</h2><p>{t.technology.text}</p></div></div><div className="technology-list">{t.technology.items.map(([code,title,desc]) => <article className="technology-item reveal-item" key={code}><span>{code}</span><div><h3>{title}</h3><p>{desc}</p></div><Arrow /></article>)}</div></section>

      <section id="contact" className="contact section-pad"><div className="contact-top"><div className="section-kicker">{t.contact.label}</div><h2>{t.contact.title}</h2><p>{t.contact.text}</p><div className="contact-actions"><a className="btn btn-light" href="tel:+218944924502">{t.contact.cta}<Arrow /></a><a className="whatsapp-link" href={`https://wa.me/218944924502?text=${encodeURIComponent(rtl ? 'مرحباً HAOMA، أرغب في الاستفسار عن خدماتكم.' : 'Hello HAOMA, I would like to learn more about your services.')}`} target="_blank" rel="noreferrer"><span className="social-icon"><WhatsAppIcon /></span>{rtl ? 'واتساب مباشر' : 'WhatsApp chat'}<Arrow /></a></div></div><div className="contact-details"><div><span>{t.contact.phoneLabel}</span><a className="phone-number" dir="ltr" href="tel:+218944924502">+218 94 492 4502</a></div><div><span>{t.contact.webLabel}</span><a href="https://www.haoma.ly" target="_blank" rel="noreferrer">www.haoma.ly</a></div><div><span>{t.contact.areaLabel}</span><p>{t.contact.area}</p></div></div></section>
    </main>
    <footer className="footer"><div><img src="/assets/haoma_white_transparent.png" alt="HAOMA" width="75" height="36" loading="lazy" decoding="async" /><span>{t.footer}</span></div><div className="footer-right"><a className="footer-whatsapp" href={`https://wa.me/218944924502?text=${encodeURIComponent(rtl ? 'مرحباً HAOMA، أرغب في التواصل معكم.' : 'Hello HAOMA, I would like to contact you.')}`} target="_blank" rel="noreferrer" aria-label={rtl ? 'تواصل مع HAOMA عبر واتساب' : 'Contact HAOMA on WhatsApp'}><WhatsAppIcon /></a><span>© {new Date().getFullYear()} HAOMA</span></div></footer>
    <a className="floating-whatsapp" href={`https://wa.me/218944924502?text=${encodeURIComponent(rtl ? 'مرحباً HAOMA، أرغب في الاستفسار عن خدماتكم.' : 'Hello HAOMA, I would like to learn more about your services.')}`} target="_blank" rel="noreferrer" aria-label={rtl ? 'فتح محادثة واتساب مع HAOMA' : 'Open WhatsApp chat with HAOMA'}><WhatsAppIcon /></a>
  </div>
}

createRoot(document.getElementById('root')).render(<App />);
