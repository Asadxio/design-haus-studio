const fs = require('fs');
const path = require('path');
const cities = require('./locations-data');

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

const rootDir = path.resolve(__dirname, '..');
const projectsPath = path.join(rootDir, 'assets', 'projects.json');
const outDir = path.join(rootDir, 'locations');

const projects = JSON.parse(fs.readFileSync(projectsPath, 'utf8'));
const projectsById = new Map(projects.map((p) => [p.id, p]));
const citiesBySlug = new Map(cities.map((c) => [c.slug, c]));

if (cities.length !== 20) {
  throw new Error(`Expected 20 cities in locations-data.js, found ${cities.length}`);
}

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Validate every referenced image, project ID, and nearbySlug before writing
for (const c of cities) {
  const heroDisk = path.join(rootDir, c.heroBg);
  if (!fs.existsSync(heroDisk)) {
    throw new Error(`Missing heroBg image for ${c.slug}: ${c.heroBg}`);
  }
  if (!Array.isArray(c.projectIds) || c.projectIds.length !== 4) {
    throw new Error(`City ${c.slug} must specify 4 projectIds`);
  }
  for (const pid of c.projectIds) {
    const proj = projectsById.get(pid);
    if (!proj) {
      throw new Error(`Unknown projectId "${pid}" in city ${c.slug}`);
    }
    const imgDisk = path.join(rootDir, proj.image.replace(/^\/+/, ''));
    if (!fs.existsSync(imgDisk)) {
      throw new Error(`Missing project cover image for ${pid}: ${proj.image}`);
    }
  }
  for (const ns of c.nearbySlugs) {
    if (!citiesBySlug.has(ns)) {
      throw new Error(`Unknown nearbySlug "${ns}" in city ${c.slug}`);
    }
  }
}

function renderHeader(prefix = '../') {
  return `  <header class="site-header">
    <a class="wordmark" href="${prefix}index.html">
      <img src="${prefix}assets/brand/design-haus-logo.png" alt="DESIGN HAUS logo">
      <span>
        <strong>DESIGN HAUS</strong>
        <small data-i18n="brand_tagline">DESIGNING SPACE, DEFINING STYLE</small>
      </span>
    </a>
    <button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false"><span aria-hidden="true">☰</span><span class="sr-only">Menu</span></button>
    <nav class="main-nav">
      <a href="${prefix}index.html">Home</a>
      <a href="${prefix}services.html">Services</a>
      <a href="${prefix}projects.html">Portfolio</a>
      <a href="${prefix}contact.html">Contact</a>
    </nav>
  </header>`;
}

function renderFooter(waText, prefix = '../', areasHref = '../service-areas.html') {
  const encodedWa = encodeURIComponent(waText || 'Hello DESIGN HAUS, I would like to discuss a project.');
  return `  <footer class="site-footer rm-footer">
    <div class="rm-ft-grid">
      <div class="rm-ft-left">
        <div class="rm-ft-socials" aria-label="Official DESIGN HAUS Channels">
          <a href="https://wa.me/919036389529?text=${encodedWa}" target="_blank" rel="noopener" aria-label="WhatsApp" title="Chat on WhatsApp">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.79 14.07c-.24.67-1.39 1.3-1.92 1.38-.49.07-1.12.1-3.23-.77-2.69-1.11-4.41-3.83-4.54-4.01-.13-.18-1.09-1.45-1.09-2.76s.69-1.96.94-2.22c.24-.26.53-.33.71-.33.18 0 .36 0 .52.01.17.01.39-.06.61.46.23.53.79 1.93.86 2.07.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.16-.3.35-.43.47-.14.13-.29.28-.13.55.17.28.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.28.14.45.12.62-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.64-.15.26.1 1.65.78 1.93.92.28.14.47.21.54.33.07.12.07.7-.17 1.37z"/></svg>
          </a>
          <a href="https://www.instagram.com/design_haus__" target="_blank" rel="noopener" aria-label="Studio Instagram" title="DESIGN HAUS Instagram">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
          </a>
          <a href="https://share.google/r7AWYi6I2VgOyxBWh" target="_blank" rel="noopener" aria-label="Google Business Profile" title="Google Reviews &amp; Directions">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.35 11.1h-9.17v2.73h5.51c-.33 1.83-1.88 3.09-3.81 3.09-2.3 0-4.17-1.87-4.17-4.17s1.87-4.17 4.17-4.17c1.04 0 1.99.38 2.73 1.01l2.05-2.05C17.26 6.22 15.11 5.35 12.18 5.35 8.01 5.35 4.63 8.73 4.63 12.9s3.38 7.55 7.55 7.55c4.36 0 7.27-3.07 7.27-7.4 0-.66-.07-1.3-.2-1.95h.1z"/></svg>
          </a>
          <a href="tel:+919036389529" aria-label="Call DESIGN HAUS" title="Call +91 90363 89529">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
          </a>
        </div>
        <div class="rm-ft-meta-row">
          <a href="${prefix}studio.html" class="rm-ft-about" data-i18n="nav_about_plain">About Us</a>
          <span class="rm-ft-sep" aria-hidden="true">·</span>
          <a href="${areasHref}" class="rm-ft-about">Service Areas</a>
          <span class="rm-ft-sep" aria-hidden="true">·</span>
          <div class="lang-switch-wrap rm-lang-switch" role="group" aria-label="Language selector">
            <button class="lang-btn active" data-lang="en">EN</button>
            <span class="lang-divider">/</span>
            <button class="lang-btn" data-lang="kn">ಕನ್ನಡ</button>
          </div>
        </div>
        <p class="rm-ft-copy">© <span id="year">2026</span> <span data-i18n="footer_rights">DESIGN HAUS. All rights reserved.</span></p>
      </div>

      <div class="rm-ft-lab">
        <strong class="rm-ft-lab-title">OUR LAB</strong>
        <a href="tel:+919036389529">+91 90363 89529</a>
        <a href="mailto:nadeemkeli3938@gmail.com">nadeemkeli3938@gmail.com</a>
        <p class="rm-ft-address" data-i18n="footer_address_val">DESIGN HAUS Studio, Mundgod Cross,<br>Bankapur, Karnataka 581202</p>
      </div>

      <div class="rm-ft-form-wrap">
        <form class="rm-ft-form" onsubmit="return window.dhFooterInquiry ? window.dhFooterInquiry(event, this) : false;">
          <label for="footerInquiryInput" data-i18n="footer_inquire_lbl">Inquire about our design services</label>
          <input id="footerInquiryInput" type="text" placeholder="Enter your email address here" data-i18n-placeholder="footer_inquire_ph" autocomplete="email">
          <button type="submit" data-i18n="footer_inquire_btn">Submit</button>
        </form>
      </div>
    </div>
  </footer>

  <a class="wa-float" href="https://wa.me/919036389529?text=${encodedWa}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
  </a>

  <script src="${prefix}i18n.js?v=20261126-4"></script>
  <script src="${prefix}site.js?v=20261126-3"></script>`;
}

function renderCityPage(c) {
  const canonicalUrl = `https://designhauss.com/locations/${c.slug}`;
  const ogImg = `https://designhauss.com/${c.heroBg}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://designhauss.com/' },
      { '@type': 'ListItem', position: 2, name: 'Service Areas', item: 'https://designhauss.com/service-areas' },
      { '@type': 'ListItem', position: 3, name: `${c.city} Engineers & Architects`, item: canonicalUrl },
    ],
  };

  const areaServedEntries = c.alternateNames.map((name) => ({
    '@type': 'City',
    name,
  }));

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'ArchitecturalService',
    name: `DESIGN HAUS — ${c.displayTitle}`,
    url: canonicalUrl,
    image: ogImg,
    founder: {
      '@type': 'Person',
      name: 'Er. Nadeem Keli',
      jobTitle: 'Civil Engineer & Principal Architect',
    },
    description: c.metaDescription,
    telephone: '+919036389529',
    email: 'nadeemkeli3938@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Mundgod Cross, Bankapur',
      addressLocality: 'Bankapur',
      addressRegion: 'Karnataka',
      postalCode: '581202',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 14.9186,
      longitude: 75.2490,
    },
    areaServed: areaServedEntries,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${c.city} Engineering & Architecture Services`,
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: `Architecture & 3D Elevations in ${c.city}` } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: `Turnkey House Construction & RCC Engineering in ${c.city}` } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: `Bespoke Interiors in ${c.city}` } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: `Real Estate Layout Planning in ${c.city}` } },
      ],
    },
    sameAs: [
      'https://www.instagram.com/design_haus__',
      'https://www.instagram.com/er.nadeem_keli',
      'https://share.google/r7AWYi6I2VgOyxBWh',
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const projectCardsHtml = c.projectIds.map((pid) => {
    const p = projectsById.get(pid);
    const catLabel = p.typology || p.category;
    return `        <a href="../projects/${esc(p.id)}.html" class="mono-project-card">
          <div class="mono-project-visual">
            <img src="../${esc(p.image.replace(/^\/+/, ''))}" alt="${esc(p.title)} — ${esc(c.city)} Reference Study by DESIGN HAUS" loading="lazy" width="800" height="500">
            <span class="mono-project-code">${esc(p.location)}</span>
          </div>
          <div class="mono-project-body">
            <div class="mono-project-meta">
              <span class="mono-project-category">${esc(catLabel)}</span>
              <h3 class="mono-project-title">${esc(p.title)}</h3>
            </div>
            <span class="mono-project-arrow">↗</span>
          </div>
        </a>`;
  }).join('\n');

  const nearbyHtml = c.nearbySlugs.map((slug) => {
    const nc = citiesBySlug.get(slug);
    return `        <a href="${esc(nc.slug)}.html" class="loc-city-pill">
          <strong>${esc(nc.city)} Engineers &amp; Architects</strong>
          <small>${esc(nc.distanceFromHq)}</small>
        </a>`;
  }).join('\n');

  const allCitiesHtml = cities.map((ac) => {
    const currentCls = ac.slug === c.slug ? ' is-current' : '';
    return `        <a href="${esc(ac.slug)}.html" class="loc-city-pill${currentCls}">
          <strong>${esc(ac.city)}</strong>
          <small>${esc(ac.district)}</small>
        </a>`;
  }).join('\n');

  const waMessage = `Hello DESIGN HAUS, I need an Engineer / Architect consultation for my plot in ${c.city}.`;
  const encodedWa = encodeURIComponent(waMessage);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="google-site-verification" content="xxzaybwsbl3A7AvTYaK8qn4dEmZUmsP91LoGIrZkedw">
  <title>${esc(c.metaTitle)}</title>
  <meta name="description" content="${esc(c.metaDescription)}">
  <meta name="keywords" content="${esc(c.metaKeywords)}">
  <meta name="theme-color" content="#090a09">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="DESIGN HAUS">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="${esc(c.metaTitle)}">
  <meta property="og:description" content="${esc(c.metaDescription)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="${ogImg}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(c.metaTitle)}">
  <meta name="twitter:description" content="${esc(c.metaDescription)}">
  <meta name="twitter:image" content="${ogImg}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="icon" href="../assets/brand/design-haus-logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+Kannada:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../monolith.css?v=20261126-4">
  <link rel="stylesheet" href="locations.css">
  <script type="application/ld+json">
  ${JSON.stringify(breadcrumbSchema, null, 2)}
  </script>
  <script type="application/ld+json">
  ${JSON.stringify(serviceSchema, null, 2)}
  </script>
  <script type="application/ld+json">
  ${JSON.stringify(faqSchema, null, 2)}
  </script>
</head>
<body class="loc-page">
${renderHeader()}

  <main>
    <section class="loc-hero">
      <div class="loc-hero-bg" style="background-image:url('../${esc(c.heroBg)}')"></div>
      <div class="loc-hero-shade"></div>

      <nav class="loc-breadcrumb" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span aria-hidden="true">/</span>
        <a href="../service-areas.html">Service Areas</a>
        <span aria-hidden="true">/</span>
        <span>${esc(c.city)}</span>
      </nav>

      <div class="loc-hero-inner">
        <p class="loc-hero-kicker">${esc(c.heroEyebrow)}</p>
        <h1>${c.heroHeading}</h1>
        <p class="loc-hero-lead">${esc(c.heroLead)}</p>
        <div class="loc-hero-actions">
          <a class="loc-btn-gold" href="https://wa.me/919036389529?text=${encodedWa}" target="_blank" rel="noopener">Discuss ${esc(c.city)} Plot on WhatsApp ↗</a>
          <a class="loc-btn-ghost" href="../projects.html">Explore 50+ Projects ↗</a>
        </div>
      </div>

      <div class="loc-hero-foot">
        <span>${esc(c.district)}</span>
        <span>${esc(c.distanceFromHq)} · Er. Nadeem Keli</span>
      </div>
    </section>

    <section class="loc-band">
      <div class="loc-container">
        <div class="loc-head-row">
          <div>
            <span class="mono-sec-eyebrow">01 — LOCAL ENGINEERING BRIEF</span>
            <h2>${esc(c.engineeringProfile.heading)}</h2>
          </div>
          <p class="loc-head-sub">Every design by DESIGN HAUS pairs architectural creativity with calculated RCC structural integrity tailored to ${esc(c.city)} plots and regulations.</p>
        </div>

        <div class="loc-specs-grid">
          <article class="loc-spec-card">
            <span class="loc-spec-tag">01 / SOIL &amp; RCC STRUCTURE</span>
            <h3>Site Foundation &amp; Durability</h3>
            <p>${esc(c.engineeringProfile.soilAndStructure)}</p>
          </article>
          <article class="loc-spec-card">
            <span class="loc-spec-tag">02 / APPROVALS &amp; VASTU</span>
            <h3>Municipal &amp; Setback Planning</h3>
            <p>${esc(c.engineeringProfile.sanctionsAndVastu)}</p>
          </article>
          <article class="loc-spec-card">
            <span class="loc-spec-tag">03 / BUILDING TYPOLOGIES</span>
            <h3>Popular Builds in ${esc(c.city)}</h3>
            <p>${esc(c.engineeringProfile.popularBuilds)}</p>
          </article>
        </div>

        <div class="loc-studio-bar" aria-label="Studio Practice Credentials">
          <div class="loc-studio-stat">
            <strong>7 Years</strong>
            <span>Civil &amp; Architectural Practice</span>
          </div>
          <div class="loc-studio-stat">
            <strong>50+ Works</strong>
            <span>Curated Portfolio Studies</span>
          </div>
          <div class="loc-studio-stat">
            <strong>Bankapur HQ</strong>
            <span>Mundgod Cross, Karnataka 581202</span>
          </div>
          <div class="loc-studio-stat">
            <strong>EN / ಕನ್ನಡ</strong>
            <span>Fluent Client Consultation</span>
          </div>
        </div>

        <div class="loc-keyword-row" aria-label="${esc(c.city)} Search Focus">
${c.keywords.map((kw) => `          <span class="loc-keyword-chip">${esc(kw)}</span>`).join('\n')}
        </div>
      </div>
    </section>

    <section class="loc-band bg-ivory">
      <div class="loc-container">
        <div class="loc-head-row">
          <div>
            <span class="mono-sec-eyebrow">02 — FOUR CORE DISCIPLINES IN ${esc(c.city.toUpperCase())}</span>
            <h2>One practice for <em>design &amp; execution.</em></h2>
          </div>
          <a href="../services.html" class="mono-sec-link">All Service Specifications ↗</a>
        </div>

        <div class="mono-services-grid">
          <a href="../services.html#architecture" class="mono-service-card">
            <span class="svc-num">01 / ARCHITECTURE</span>
            <h3>Architecture in ${esc(c.city)}</h3>
            <p>${esc(c.disciplines.architecture)}</p>
          </a>
          <a href="../services.html#construction" class="mono-service-card">
            <span class="svc-num">02 / CONSTRUCTION</span>
            <h3>Civil Construction in ${esc(c.city)}</h3>
            <p>${esc(c.disciplines.construction)}</p>
          </a>
          <a href="../services.html#interiors" class="mono-service-card">
            <span class="svc-num">03 / INTERIORS</span>
            <h3>Bespoke Interiors in ${esc(c.city)}</h3>
            <p>${esc(c.disciplines.interiors)}</p>
          </a>
          <a href="../services.html#realestate" class="mono-service-card">
            <span class="svc-num">04 / REAL ESTATE</span>
            <h3>Layout &amp; Land Planning</h3>
            <p>${esc(c.disciplines.realestate)}</p>
          </a>
        </div>
      </div>
    </section>

    <section class="loc-band">
      <div class="loc-container">
        <div class="loc-head-row">
          <div>
            <span class="mono-sec-eyebrow">03 — PORTFOLIO REFERENCE WORKS</span>
            <h2>Architectural studies for <em>${esc(c.city)} plots.</em></h2>
          </div>
          <a href="../projects.html" class="mono-sec-link">Browse Full 50-Project Archive ↗</a>
        </div>

        <div class="mono-portfolio-grid">
${projectCardsHtml}
        </div>
      </div>
    </section>

    <section class="loc-band bg-ivory" id="faq">
      <div class="loc-container">
        <div class="faq-header">
          <p class="kicker">LOCAL PROJECT QUESTIONS</p>
          <h2>Frequently asked questions in <em>${esc(c.city)}.</em></h2>
          <p>Answers regarding site visits, structural engineering drawings, 3D elevation timelines, and turnkey execution for ${esc(c.city)} plots.</p>
        </div>
        <div class="faq-accordion-list">
${c.faqs.map((item) => `          <details class="mono-faq-item">
            <summary class="mono-faq-summary">
              <h3>${esc(item.q)}</h3>
              <span class="mono-faq-icon" aria-hidden="true">+</span>
            </summary>
            <div class="mono-faq-body">
              <p>${esc(item.a)}</p>
            </div>
          </details>`).join('\n')}
        </div>
      </div>
    </section>

    <section class="loc-band">
      <div class="loc-container">
        <div class="loc-head-row">
          <div>
            <span class="mono-sec-eyebrow">04 — NEARBY SERVICE CORRIDORS</span>
            <h2>Surrounding towns <em>nearby ${esc(c.city)}.</em></h2>
          </div>
          <a href="../service-areas.html" class="mono-sec-link">View All 20 Karnataka Cities ↗</a>
        </div>

        <div class="loc-cities-grid" style="margin-bottom: 40px;">
${nearbyHtml}
        </div>

        <div class="loc-head-row" style="margin-bottom: 20px;">
          <div>
            <span class="mono-sec-eyebrow">ALL 20 KARNATAKA CITIES WE SERVE</span>
          </div>
        </div>
        <div class="loc-cities-grid">
${allCitiesHtml}
        </div>
      </div>
    </section>

    <section class="contact-strip section-shell">
      <div>
        <p class="kicker">START YOUR ${esc(c.city.toUpperCase())} PROJECT</p>
        <h2>Ready to plan<br><em>your ${esc(c.city)} site?</em></h2>
        <p class="strip-subtext">Share your plot size and requirements with Er. Nadeem Keli via our structured enquiry form or WhatsApp (+91 90363 89529).</p>
      </div>
      <a class="circle-link" href="../contact.html">Discuss your<br>project <b>↗</b></a>
    </section>
  </main>

${renderFooter(waMessage)}
</body>
</html>
`;
}

function renderHubPage() {
  const canonicalUrl = 'https://designhauss.com/service-areas';
  const corridorGroups = [
    { key: 'haveri-core', label: 'Corridor 01 · Haveri District & Bankapur HQ Belt', countNote: '7 Towns & Taluks' },
    { key: 'dharwad-hubli', label: 'Corridor 02 · Hubli-Dharwad & Northwest Belt', countNote: '4 Cities & Taluks' },
    { key: 'uttara-kannada', label: 'Corridor 03 · Uttara Kannada & Malnad Edge', countNote: '3 Western Belt Towns' },
    { key: 'gadag-east', label: 'Corridor 04 · Gadag & Eastern Growth Belt', countNote: '2 Towns & District HQ' },
    { key: 'metro-north-south', label: 'Corridor 05 · Belagavi & Davanagere–Harihar Corridor', countNote: '4 Regional Growth Cities' },
  ];

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'DESIGN HAUS — 20 Karnataka Cities Service Directory',
    url: canonicalUrl,
    description: 'Engineers & Architects serving 20 cities across Haveri, Hubli-Dharwad, Belgaum, Davanagere, Mundgod, Gadag and Uttara Kannada from Mundgod Cross, Bankapur.',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: cities.length,
      itemListElement: cities.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.displayTitle,
        url: `https://designhauss.com/locations/${c.slug}`,
      })),
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://designhauss.com/' },
      { '@type': 'ListItem', position: 2, name: 'Service Areas', item: canonicalUrl },
    ],
  };

  const groupsHtml = corridorGroups.map((g) => {
    const groupCities = cities.filter((c) => c.corridor === g.key);
    return `      <div class="loc-corridor-group">
        <div class="loc-corridor-title">
          <h3>${esc(g.label)}</h3>
          <span>${esc(g.countNote)}</span>
        </div>
        <div class="loc-hub-grid">
${groupCities.map((c) => `          <a href="locations/${esc(c.slug)}.html" class="loc-hub-card">
            <div>
              <div class="loc-hub-card-top">
                <span>${esc(c.district)}</span>
                <span>${esc(c.distanceFromHq)}</span>
              </div>
              <h4>${esc(c.displayTitle)}</h4>
              <p>${esc(c.summaryBlurb)}</p>
            </div>
            <span class="loc-hub-link">View ${esc(c.city)} Engineering &amp; Architecture Page ↗</span>
          </a>`).join('\n')}
        </div>
      </div>`;
  }).join('\n');

  const metaDesc = 'DESIGN HAUS Engineers & Architects serve 20 Karnataka cities from Bankapur HQ — Haveri, Hubli/Hubali, Belgaum, Davanagere, Mundgod/Mundagod, Hangal, Savanur, Shiggaon & nearby towns.';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="google-site-verification" content="xxzaybwsbl3A7AvTYaK8qn4dEmZUmsP91LoGIrZkedw">
  <title>Service Areas Across 20 Karnataka Cities | Engineers &amp; Architects — DESIGN HAUS</title>
  <meta name="description" content="${esc(metaDesc)}">
  <meta name="keywords" content="Bankapur Engineers, Haveri Engineers, Haveri Architects, Hubali Engineers, Hubli Architects, Belgaum Engineers, Belgaum Architects, Davanagere Engineers, Davangere Architects, Mundagod Engineers, Hangal Engineers, Savanur Engineers, Shiggao Engineers">
  <meta name="theme-color" content="#090a09">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="DESIGN HAUS">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="20 Karnataka Cities Served | DESIGN HAUS Engineers &amp; Architects">
  <meta property="og:description" content="${esc(metaDesc)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="https://designhauss.com/assets/brand/og-default.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="20 Karnataka Cities Served | DESIGN HAUS Engineers &amp; Architects">
  <meta name="twitter:description" content="${esc(metaDesc)}">
  <meta name="twitter:image" content="https://designhauss.com/assets/brand/og-default.jpg">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="icon" href="assets/brand/design-haus-logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700;800&family=Noto+Sans+Kannada:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="monolith.css?v=20261126-4">
  <link rel="stylesheet" href="locations/locations.css">
  <script type="application/ld+json">
  ${JSON.stringify(breadcrumbSchema, null, 2)}
  </script>
  <script type="application/ld+json">
  ${JSON.stringify(itemListSchema, null, 2)}
  </script>
</head>
<body class="loc-page">
${renderHeader('')}

  <main>
    <section class="loc-hero">
      <div class="loc-hero-bg" style="background-image:url('assets/projects/exterior-01.webp')"></div>
      <div class="loc-hero-shade"></div>

      <nav class="loc-breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">Home</a>
        <span aria-hidden="true">/</span>
        <span>Service Areas (20 Cities)</span>
      </nav>

      <div class="loc-hero-inner">
        <p class="loc-hero-kicker">BANKAPUR HQ TO 20 KARNATAKA CITIES</p>
        <h1>Engineers &amp; Architects<br><em>across Karnataka.</em></h1>
        <p class="loc-hero-lead">Headquartered at Mundgod Cross, Bankapur, Er. Nadeem Keli and DESIGN HAUS deliver Vastu house planning, 3D exterior elevations, structural RCC engineering, bespoke interiors, and construction guidance across 20 nearby cities and district corridors.</p>
        <div class="loc-hero-actions">
          <a class="loc-btn-gold" href="https://wa.me/919036389529?text=${encodeURIComponent('Hello DESIGN HAUS, I would like to discuss a project in my city.')}" target="_blank" rel="noopener">Book Consultation on WhatsApp ↗</a>
          <a class="loc-btn-ghost" href="contact.html">Submit Project Brief ↗</a>
        </div>
      </div>

      <div class="loc-hero-foot">
        <span>20 Dedicated City Pages</span>
        <span>Haveri · Hubli-Dharwad · Belagavi · Davanagere · Uttara Kannada · Gadag</span>
      </div>
    </section>

    <section class="loc-band">
      <div class="loc-container">
        <div class="loc-head-row">
          <div>
            <span class="mono-sec-eyebrow">REGIONAL SERVICE DIRECTORY</span>
            <h2>Select your city or <em>nearest corridor.</em></h2>
          </div>
          <p class="loc-head-sub">Explore city-specific soil &amp; foundation practices, municipal sanction readiness, 4 core services, and nearby architectural portfolio studies.</p>
        </div>

${groupsHtml}
      </div>
    </section>

    <section class="contact-strip section-shell">
      <div>
        <p class="kicker">PLOT OUTSIDE THESE TOWNS?</p>
        <h2>We review sites<br><em>across Karnataka.</em></h2>
        <p class="strip-subtext">Reach Er. Nadeem Keli directly on WhatsApp (+91 90363 89529) with your site location for feasibility and 3D design scheduling.</p>
      </div>
      <a class="circle-link" href="contact.html">Contact<br>Studio <b>↗</b></a>
    </section>
  </main>

${renderFooter('Hello DESIGN HAUS, I found your service areas page and would like to discuss a project.', '', 'service-areas.html')}
</body>
</html>
`;
}

// Write all 20 city pages in locations/ + service-areas.html hub at root
cities.forEach((c) => {
  const html = renderCityPage(c);
  fs.writeFileSync(path.join(outDir, `${c.slug}.html`), html, 'utf8');
});

const staleHub = path.join(outDir, 'index.html');
if (fs.existsSync(staleHub)) fs.unlinkSync(staleHub);

fs.writeFileSync(path.join(rootDir, 'service-areas.html'), renderHubPage(), 'utf8');

console.log(`Generated ${cities.length} city landing pages in ${outDir} + service-areas.html hub`);
