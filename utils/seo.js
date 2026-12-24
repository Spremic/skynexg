const fs = require("fs");
const path = require("path");

// ==========================================================================
// Canonical Site Configuration (Overrideable via SITE_URL env variable)
// ==========================================================================
const SITE_URL = (process.env.SITE_URL || "https://skynexg.com").replace(
  /\/+$/,
  ""
);
const STATIC_DIR = path.join(__dirname, "..", "static");

const BRAND = {
  name: "Skynex Global",
  alternateNames: ["Skynex", "Skajneks Global", "skynexg.com"],
  tagline: "Generational Architecture of Education, Media & Technology",
  founder: "Nikola Vujičić",
  email: "info@skynexg.com",
  mediaEmail: "media@skynexg.com",
  careersEmail: "careers@skynexg.com",
  legalEmail: "legal@skynexg.com",
  telephone: "+381643999998",
  telephoneDisplay: "+381 64 399 9998",
  streetAddress: "Čolak Antina 11, Savski venac",
  city: "Belgrade",
  region: "Belgrade",
  postalCode: "11000",
  country: "RS",
  geo: { lat: 44.8125, lng: 20.4612 },
  logoUrl: `${SITE_URL}/brand/icon-512.png`,
  ogImageUrl: `${SITE_URL}/brand/og-cover.png`,
  sameAs: [
    "https://www.linkedin.com/company/skynexg/",
    "https://www.instagram.com/skynexglobal/",
  ],
};

const ECOSYSTEM_BRANCHES = [
  {
    id: "iris-education",
    name: "IRIS Education",
    url: "https://irissistema.com",
    anchor: "/#iris-education-block",
    image: "/img/irisEducation.webp",
    description:
      "Interdisciplinary educational model focused on adaptive thinking, critical reasoning, collaboration, and real-world problem solving.",
  },
  {
    id: "buzzy-global-media",
    name: "Buzzy Global Media",
    url: `${SITE_URL}/#buzzy-media-block`,
    anchor: "/#buzzy-media-block",
    image: "/img/media.webp",
    description:
      "Independent, responsible media ecosystem connecting knowledge, society, and technology through trustworthy journalism and information literacy.",
  },
  {
    id: "skynex-technologies",
    name: "Skynex Technologies",
    url: `${SITE_URL}/#skynex-tech-block`,
    anchor: "/#skynex-tech-block",
    image: "/img/tech.webp",
    description:
      "Applied technology and systems engineering serving educational, developmental, research, and long-term partner initiatives.",
  },
];

// ==========================================================================
// Utility Helpers
// ==========================================================================
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeXml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function toAbsoluteUrl(relOrAbs) {
  if (!relOrAbs) return SITE_URL;
  if (/^https?:\/\//i.test(relOrAbs)) return relOrAbs;
  const normalized = relOrAbs.startsWith("/") ? relOrAbs : `/${relOrAbs}`;
  return `${SITE_URL}${normalized}`;
}

function getCanonicalUrl(pathname) {
  if (!pathname || pathname === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${
    pathname.startsWith("/") ? pathname : `/${pathname}`
  }`.replace(/\/+$/, "");
}

function getFileLastMod(relPath) {
  try {
    const stat = fs.statSync(path.join(STATIC_DIR, relPath));
    return stat.mtime.toISOString().split("T")[0];
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

// In-memory template cache (0ms read latency in production)
const templateCache = new Map();
function readTemplate(filename) {
  if (process.env.NODE_ENV === "production" && templateCache.has(filename)) {
    return templateCache.get(filename);
  }
  const content = fs.readFileSync(path.join(STATIC_DIR, filename), "utf8");
  if (process.env.NODE_ENV === "production") {
    templateCache.set(filename, content);
  }
  return content;
}

// ==========================================================================
// Schema.org JSON-LD Entity Builders (Valid Google Rich Results)
// ==========================================================================
function buildOrganizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND.name,
    alternateName: BRAND.alternateNames,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: BRAND.logoUrl,
      contentUrl: BRAND.logoUrl,
      width: 512,
      height: 512,
      caption: BRAND.name,
    },
    image: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#primaryimage`,
      url: BRAND.ogImageUrl,
      contentUrl: BRAND.ogImageUrl,
      width: 1200,
      height: 630,
      caption: `${BRAND.name} — ${BRAND.tagline}`,
    },
    description:
      "Skynex Global is a next-generation strategic ecosystem integrating education (IRIS), responsible media (Buzzy Global Media), and applied technology (Skynex Technologies) into a long-term sustainable system.",
    founder: {
      "@type": "Person",
      name: BRAND.founder,
    },
    telephone: BRAND.telephone,
    email: BRAND.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: BRAND.streetAddress,
      addressLocality: BRAND.city,
      addressRegion: BRAND.region,
      postalCode: BRAND.postalCode,
      addressCountry: BRAND.country,
    },
    areaServed: [
      { "@type": "Country", name: "Serbia" },
      { "@type": "Place", name: "Europe" },
      { "@type": "Place", name: "Worldwide" },
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: BRAND.telephone,
        email: BRAND.email,
        contactType: "general inquiries",
        availableLanguage: ["English", "Serbian"],
      },
      {
        "@type": "ContactPoint",
        email: BRAND.mediaEmail,
        contactType: "media relations",
        availableLanguage: ["English", "Serbian"],
      },
      {
        "@type": "ContactPoint",
        email: BRAND.careersEmail,
        contactType: "human resources",
        availableLanguage: ["English", "Serbian"],
      },
      {
        "@type": "ContactPoint",
        email: BRAND.legalEmail,
        contactType: "legal",
        availableLanguage: ["English", "Serbian"],
      },
    ],
    sameAs: BRAND.sameAs,
    knowsAbout: [
      "Education Systems",
      "IRIS Learning Model",
      "Responsible Media",
      "Information Literacy",
      "Applied Technology",
      "Systems Thinking",
      "Strategic Ecosystems",
    ],
    subOrganization: ECOSYSTEM_BRANCHES.map((branch) => ({
      "@type": "Organization",
      name: branch.name,
      url: branch.url,
      description: branch.description,
    })),
  };
}

function buildWebSiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: BRAND.name,
    alternateName: "skynexg.com",
    inLanguage: ["en", "sr"],
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

function buildBreadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${items[items.length - 1].url}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// ==========================================================================
// SEO <head> Tag Block Generator
// ==========================================================================
function buildSeoHeadBlock({
  title,
  description,
  canonicalUrl,
  ogType = "website",
  ogImage = BRAND.ogImageUrl,
  ogImageWidth = 1200,
  ogImageHeight = 630,
  ogImageAlt = `${BRAND.name} — ${BRAND.tagline}`,
  robots = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  noindex = false,
  jsonLd = null,
  preloadImage = null,
}) {
  const lines = [];

  if (!noindex && canonicalUrl) {
    lines.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
    lines.push(
      `<link rel="alternate" hreflang="en" href="${escapeHtml(canonicalUrl)}" />`
    );
    lines.push(
      `<link rel="alternate" hreflang="sr" href="${escapeHtml(canonicalUrl)}" />`
    );
    lines.push(
      `<link rel="alternate" hreflang="x-default" href="${escapeHtml(
        canonicalUrl
      )}" />`
    );
  }

  lines.push(
    `<meta name="robots" content="${escapeHtml(
      noindex ? "noindex, nofollow" : robots
    )}" />`
  );
  lines.push(`<meta name="author" content="${escapeHtml(BRAND.name)}" />`);
  lines.push(`<meta name="theme-color" content="#000000" />`);
  lines.push(`<meta name="geo.region" content="RS-00" />`);
  lines.push(`<meta name="geo.placename" content="${escapeHtml(BRAND.city)}" />`);
  lines.push(
    `<meta name="geo.position" content="${BRAND.geo.lat};${BRAND.geo.lng}" />`
  );
  lines.push(
    `<meta name="ICBM" content="${BRAND.geo.lat}, ${BRAND.geo.lng}" />`
  );

  // Favicon & PWA Manifest Suite (Google Search 48px+ & Apple iOS compliant)
  lines.push(`<link rel="icon" type="image/x-icon" href="/favicon.ico" />`);
  lines.push(
    `<link rel="icon" type="image/png" sizes="48x48" href="/brand/favicon-48x48.png" />`
  );
  lines.push(
    `<link rel="icon" type="image/png" sizes="192x192" href="/brand/icon-192.png" />`
  );
  lines.push(
    `<link rel="apple-touch-icon" sizes="180x180" href="/brand/apple-touch-icon.png" />`
  );
  lines.push(`<link rel="manifest" href="/site.webmanifest" />`);

  if (preloadImage) {
    lines.push(
      `<link rel="preload" as="image" href="${escapeHtml(
        preloadImage
      )}" fetchpriority="high" />`
    );
  }

  if (!noindex) {
    // Open Graph
    lines.push(`<meta property="og:type" content="${escapeHtml(ogType)}" />`);
    lines.push(`<meta property="og:locale" content="en_US" />`);
    lines.push(`<meta property="og:locale:alternate" content="sr_RS" />`);
    lines.push(
      `<meta property="og:site_name" content="${escapeHtml(BRAND.name)}" />`
    );
    lines.push(`<meta property="og:title" content="${escapeHtml(title)}" />`);
    lines.push(
      `<meta property="og:description" content="${escapeHtml(description)}" />`
    );
    if (canonicalUrl) {
      lines.push(
        `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
      );
    }
    lines.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
    lines.push(
      `<meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />`
    );
    lines.push(
      `<meta property="og:image:width" content="${String(ogImageWidth)}" />`
    );
    lines.push(
      `<meta property="og:image:height" content="${String(ogImageHeight)}" />`
    );
    lines.push(
      `<meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}" />`
    );

    // Twitter / X Card
    lines.push(`<meta name="twitter:card" content="summary_large_image" />`);
    lines.push(`<meta name="twitter:title" content="${escapeHtml(title)}" />`);
    lines.push(
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`
    );
    lines.push(
      `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
    );
    lines.push(
      `<meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}" />`
    );
  }

  if (jsonLd) {
    lines.push(
      `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
    );
  }

  return lines.join("\n    ");
}

// ==========================================================================
// SSR Shared Header & Footer (1:1 markup parity with static/js/clone.js)
// Eliminates CLS and ensures 100% link crawlability in initial HTML response
// ==========================================================================
function renderHeaderHtml(activePath) {
  const isHome = activePath === "/";
  const anchorHref = (hash) => (isHome ? hash : `/${hash}`);

  return `<header class="wp-block-template-part" style="position: fixed; top: 0; left: 0; right: 0; z-index: 1000; background-color: #000; box-shadow: 0 2px 10px rgba(0,0,0,0.3);">
        <div
          class="wp-block-group alignfull has-background-color has-white-color has-black-background-color has-text-color has-background has-link-color wp-elements-6a2ea69f4f1f926da248ced00a8648c4 has-global-padding is-layout-constrained wp-container-core-group-is-layout-23b1a4dc wp-block-group-is-layout-constrained"
          style="
            padding-top: var(--wp--preset--spacing--30);
            padding-right: var(--wp--preset--spacing--30);
            padding-bottom: var(--wp--preset--spacing--30);
            padding-left: var(--wp--preset--spacing--30);
          "
        >
          <div
            class="wp-block-group alignwide is-content-justification-space-between is-layout-flex wp-container-core-group-is-layout-b585a4aa wp-block-group-is-layout-flex"
          >
            <div
              class="wp-block-group is-layout-flex wp-block-group-is-layout-flex"
            >
              <div class="wp-block-site-logo">
                <a href="/" class="custom-logo-link" rel="home" aria-label="Skynex Global Home"
                  ><img
                    width="100"
                    height="100"
                    src="/img/logo-beli-edited.webp"
                    class="custom-logo"
                    alt="Skynex Global Logo"
                    decoding="async"
                    fetchpriority="high"
                /></a>
              </div>
            </div>

            <div
              class="wp-block-group is-layout-flex wp-block-group-is-layout-flex"
            >
              <nav
                class="is-responsive wp-block-navigation is-layout-flex wp-block-navigation-is-layout-flex"
                aria-label="Primary navigation"
              >
                <div
                  class="wp-block-navigation__responsive-container"
                  id="modal-1"
                  tabindex="-1"
                >
                  <div
                    class="wp-block-navigation__responsive-close"
                    tabindex="-1"
                  >
                    <div class="wp-block-navigation__responsive-dialog">
                      <div
                        class="wp-block-navigation__responsive-container-content"
                        id="modal-1-content"
                      >
                        <ul
                          class="wp-block-navigation__container is-responsive wp-block-navigation"
                        >
                          <li class="wp-block-navigation-item wp-block-navigation-link">
                            <a class="wp-block-navigation-item__content" href="${anchorHref("#wlcmBcg")}"
                              ><span class="wp-block-navigation-item__label">Home</span></a
                            >
                          </li>
                          <li class="wp-block-navigation-item wp-block-navigation-link">
                            <a class="wp-block-navigation-item__content" href="${anchorHref("#aboutUsContainer")}"
                              ><span class="wp-block-navigation-item__label">About</span></a
                            >
                          </li>
                          <li class="wp-block-navigation-item wp-block-navigation-link">
                            <a class="wp-block-navigation-item__content" href="${anchorHref("#sta-radimo-section")}"
                              ><span class="wp-block-navigation-item__label">Ecosystem</span></a
                            >
                          </li>
                          <li class="wp-block-navigation-item wp-block-navigation-link">
                            <a class="wp-block-navigation-item__content" href="${anchorHref("#partnerWhy")}"
                              ><span class="wp-block-navigation-item__label">Network</span></a
                            >
                          </li>
                          <li class="wp-block-navigation-item wp-block-navigation-link">
                            <a class="wp-block-navigation-item__content" href="${anchorHref("#contactForm")}"
                              ><span class="wp-block-navigation-item__label">Contact</span></a
                            >
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </nav>

              <!-- Language dropdown - shown on desktop -->
              <div class="language-dropdown">
                <div class="language-selector">
                  <select id="languageSelect" class="language-select" aria-label="Select language">
                    <option value="en">EN</option>
                    <option value="sr">SR</option>
                  </select>
                </div>
              </div>

              <!-- Mobile menu container -->
              <div class="mobile-menu-container">
                <div class="language-dropdown mobile-language">
                  <div class="language-selector">
                    <select id="mobileLanguageSelect" class="language-select" aria-label="Select language">
                      <option value="en">EN</option>
                      <option value="sr">SR</option>
                    </select>
                  </div>
                </div>

                <div class="hamburger-menu">
                  <button
                    class="hamburger-btn"
                    id="hamburgerBtn"
                    aria-label="Toggle navigation menu"
                    aria-expanded="false"
                    aria-controls="mobileMenu"
                    type="button"
                    style="pointer-events: auto !important; cursor: pointer !important;"
                  >
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                    <span class="hamburger-line"></span>
                  </button>
                </div>
              </div>

              <!-- Mobile menu overlay -->
              <div class="mobile-menu" id="mobileMenu">
                <ul>
                  <li><a href="${anchorHref("#wlcmBcg")}">Home</a></li>
                  <li><a href="${anchorHref("#aboutUsContainer")}">About</a></li>
                  <li><a href="${anchorHref("#sta-radimo-section")}">Ecosystem</a></li>
                  <li><a href="${anchorHref("#partnerWhy")}">Network</a></li>
                  <li><a href="${anchorHref("#contactForm")}">Contact</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </header>`;
}

function renderFooterHtml(activePath) {
  const isHome = activePath === "/";
  const anchorHref = (hash) => (isHome ? hash : `/${hash}`);

  return `<footer class="skynex-footer">
        <div class="footer-container">
          <div class="footer-top">
            <div class="footer-brand">
              <a href="${anchorHref("#wlcmBcg")}" class="footer-logo-link" aria-label="Skynex Global Top">
                <img src="/img/logo-beli-edited.webp" alt="Skynex Global Logo" class="footer-logo" width="120" height="120" loading="lazy" decoding="async" />
              </a>

              <div class="footer-newsletter">
                <p class="newsletter-label">Newsletter</p>
                <form class="newsletter-form" id="newsletterForm">
                  <input
                    type="email"
                    class="newsletter-input"
                    placeholder="Your email"
                    aria-label="Email address for newsletter subscription"
                  />
                  <button type="submit" class="newsletter-submit" aria-label="Subscribe">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </form>
              </div>

              <p class="footer-created-text" id="footerCreatedText">Created in Serbia.<br />Designed for the world.</p>
              <div class="footer-contact-info">
                <p class="footer-location" id="footerLocation">Belgrade, Serbia</p>
                <a href="mailto:info@skynexg.com" class="footer-email" id="footerContactEmail">info@skynexg.com</a>
              </div>
            </div>

            <div class="footer-links">
              <div class="footer-column">
                <h4 id="footerExplore">EXPLORE</h4>
                <ul>
                  <li><a href="${anchorHref("#iris-education-block")}" id="footerLinkIRIS">IRIS Education</a></li>
                  <li><a href="${anchorHref("#buzzy-media-block")}" id="footerLinkBuzzy">Buzzy Global Media</a></li>
                  <li><a href="${anchorHref("#skynex-tech-block")}" id="footerLinkSkynex">Skynex Technologies</a></li>
                </ul>
              </div>

              <div class="footer-column">
                <h4 id="footerContact">CONTACT / INFO</h4>
                <ul>
                  <li><a href="${anchorHref("#contactForm")}" id="footerLinkContactUs">Contact Us</a></li>
                  <li><a href="/careers" id="footerLinkCareers">Careers</a></li>
                  <li><a href="/media" id="footerLinkMedia">Media</a></li>
                  <li><a href="/legal" id="footerLinkLegal">Legal</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <div class="footer-accent-line"></div>
            <div class="footer-bottom-content">
              <p class="footer-copyright">
                <span id="footerCopyright">© 2026 Skynex Global. All rights reserved.</span>
              </p>
              <div class="footer-social-icons">
                <a href="https://www.linkedin.com/company/skynexg/posts/?feedView=all" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" class="footer-social-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                  </svg>
                </a>
                <a href="https://www.instagram.com/skynexglobal/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="footer-social-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube" class="footer-social-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>
            <p class="footer-developed-by" style="text-align: center; margin-top: 16px; font-size: 0.85rem; opacity: 0.8;">
              developed by <a href="https://spremicdev.com/" target="_blank" rel="noopener noreferrer" style="color: #fcb900; font-weight: 500; text-decoration: none; border-bottom: 1px solid rgba(252,185,0,0.45); padding-bottom: 1px;">spremic dev</a>
            </p>
          </div>
        </div>
      </footer>`;
}

function injectLayout(html, activePath) {
  let out = html;
  if (out.includes("<!-- SSR:HEADER -->")) {
    out = out.replace("<!-- SSR:HEADER -->", renderHeaderHtml(activePath));
  }
  if (out.includes("<!-- SSR:FOOTER -->")) {
    out = out.replace("<!-- SSR:FOOTER -->", renderFooterHtml(activePath));
  }
  return out;
}

// ==========================================================================
// Full SSR Page Renderers
// ==========================================================================
function renderHomePage() {
  const canonicalUrl = getCanonicalUrl("/");
  const title = "Skynex Global | Education, Media & Technology Ecosystem";
  const description =
    "Skynex Global is a next-generation strategic ecosystem uniting IRIS Education, Buzzy Global Media, and Skynex Technologies to build long-term systems for society.";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        primaryImageOfPage: { "@id": `${SITE_URL}/#primaryimage` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      buildBreadcrumbSchema([{ name: "Home", url: canonicalUrl }]),
      {
        "@type": "ItemList",
        "@id": `${canonicalUrl}#ecosystem`,
        name: "Skynex Global Ecosystem Pillars",
        numberOfItems: ECOSYSTEM_BRANCHES.length,
        itemListElement: ECOSYSTEM_BRANCHES.map((b, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: b.name,
          description: b.description,
          url: b.url,
          image: toAbsoluteUrl(b.image),
        })),
      },
    ],
  };

  const seoHead = buildSeoHeadBlock({
    title,
    description,
    canonicalUrl,
    ogType: "website",
    jsonLd,
    preloadImage: "/img/wlcmBcg.webp",
  });

  let html = readTemplate("index.html");
  html = html.replace("<!-- SSR:HEAD_SEO -->", seoHead);
  html = injectLayout(html, "/");
  return { html, canonicalUrl };
}

function renderMediaPage() {
  const canonicalUrl = getCanonicalUrl("/media");
  const title = "Media Inquiries & Press Releases | Skynex Global";
  const description =
    "Official Skynex Global media inquiries, press guidelines, IT Logs interview, and community initiatives including the IDO World Dance Championships 2026 support drive.";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: toAbsoluteUrl("/img/initiative-dancers.webp"),
          width: 1000,
          height: 750,
        },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      buildBreadcrumbSchema([
        { name: "Home", url: getCanonicalUrl("/") },
        { name: "Media", url: canonicalUrl },
      ]),
      {
        "@type": "NewsArticle",
        "@id": `${canonicalUrl}#itlogs-feature`,
        headline:
          "Skynex Global in IT Logs: Education for an Unpredictable Future",
        description:
          "International technology media outlet IT Logs featured Skynex Global and founder Nikola Vujičić on connecting education, media, and technology via the IRIS Learning Model.",
        datePublished: "2026-09-09",
        inLanguage: ["en", "sr"],
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        image: BRAND.ogImageUrl,
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
      },
      {
        "@type": "NewsArticle",
        "@id": `${canonicalUrl}#ido-2026-initiative`,
        headline: "15 Girls. One World Championship. — Official Support Initiative",
        description:
          "Skynex Global donation and partner support initiative helping 15 young dancers from Belgrade, Novi Sad, and Vršac compete at the IDO World Championships 2026 in Poland.",
        datePublished: "2026-10-01",
        inLanguage: ["en", "sr"],
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        image: toAbsoluteUrl("/img/initiative-dancers.webp"),
        mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
      },
    ],
  };

  const seoHead = buildSeoHeadBlock({
    title,
    description,
    canonicalUrl,
    ogType: "website",
    jsonLd,
    preloadImage: "/img/initiative-dancers.webp",
  });

  let html = readTemplate("media.html");
  html = html.replace("<!-- SSR:HEAD_SEO -->", seoHead);
  html = injectLayout(html, "/media");
  return { html, canonicalUrl };
}

function renderCareersPage() {
  const canonicalUrl = getCanonicalUrl("/careers");
  const title = "Careers & Collaboration | Skynex Global";
  const description =
    "Explore long-term collaboration opportunities within the Skynex Global ecosystem across IRIS Education, Buzzy Global Media, and Skynex Technologies.";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      buildBreadcrumbSchema([
        { name: "Home", url: getCanonicalUrl("/") },
        { name: "Careers", url: canonicalUrl },
      ]),
    ],
  };

  const seoHead = buildSeoHeadBlock({
    title,
    description,
    canonicalUrl,
    ogType: "website",
    jsonLd,
  });

  let html = readTemplate("careers.html");
  html = html.replace("<!-- SSR:HEAD_SEO -->", seoHead);
  html = injectLayout(html, "/careers");
  return { html, canonicalUrl };
}

function renderLegalPage() {
  const canonicalUrl = getCanonicalUrl("/legal");
  const title = "Legal Information, GDPR Privacy & Terms | Skynex Global";
  const description =
    "Consolidated legal information for skynexg.com: GDPR Privacy Policy, Cookie Policy, Terms of Use, Media Policy, and Intellectual Property rights of Skynex Global.";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      buildBreadcrumbSchema([
        { name: "Home", url: getCanonicalUrl("/") },
        { name: "Legal", url: canonicalUrl },
      ]),
    ],
  };

  const seoHead = buildSeoHeadBlock({
    title,
    description,
    canonicalUrl,
    ogType: "website",
    jsonLd,
  });

  let html = readTemplate("legal.html");
  html = html.replace("<!-- SSR:HEAD_SEO -->", seoHead);
  html = injectLayout(html, "/legal");
  return { html, canonicalUrl };
}

function renderProductsPage() {
  const title = "Products | Skynex Global";
  const description = "Skynex Global products archive.";

  const seoHead = buildSeoHeadBlock({
    title,
    description,
    canonicalUrl: null,
    noindex: true,
  });

  let html = readTemplate("products.html");
  html = html.replace("<!-- SSR:HEAD_SEO -->", seoHead);
  html = injectLayout(html, "/products");
  return { html, canonicalUrl: null, noindex: true };
}

function renderNotFoundPage() {
  const title = "404 — Page Not Found | Skynex Global";
  const description =
    "The requested page could not be found. Return to the Skynex Global homepage.";

  const seoHead = buildSeoHeadBlock({
    title,
    description,
    canonicalUrl: null,
    noindex: true,
  });

  let html = readTemplate("404.html");
  html = html.replace("<!-- SSR:HEAD_SEO -->", seoHead);
  return { html, canonicalUrl: null, noindex: true };
}

// ==========================================================================
// Dynamic Sitemap XML (with Google Image Sitemap Extension)
// ==========================================================================
function generateSitemapXml() {
  const entries = [
    {
      loc: getCanonicalUrl("/"),
      lastmod: getFileLastMod("index.html"),
      changefreq: "weekly",
      priority: "1.0",
      images: [
        {
          loc: BRAND.ogImageUrl,
          title: "Skynex Global — Education, Media & Technology Ecosystem",
        },
        {
          loc: toAbsoluteUrl("/img/wlcmBcg.webp"),
          title: "Skynex Global Connected Strategic Ecosystem Architecture",
        },
        {
          loc: toAbsoluteUrl("/img/irisEducation.webp"),
          title: "IRIS Education — Human-centered Educational Model",
        },
        {
          loc: toAbsoluteUrl("/img/media.webp"),
          title: "Buzzy Global Media — Independent Responsible Media System",
        },
        {
          loc: toAbsoluteUrl("/img/tech.webp"),
          title: "Skynex Technologies — Applied Technology & Future Systems",
        },
      ],
    },
    {
      loc: getCanonicalUrl("/media"),
      lastmod: getFileLastMod("media.html"),
      changefreq: "weekly",
      priority: "0.9",
      images: [
        {
          loc: toAbsoluteUrl("/img/initiative-dancers.webp"),
          title:
            "15 Girls. One World Championship. — IDO World Championships 2026 Initiative",
        },
      ],
    },
    {
      loc: getCanonicalUrl("/careers"),
      lastmod: getFileLastMod("careers.html"),
      changefreq: "monthly",
      priority: "0.75",
      images: [],
    },
    {
      loc: getCanonicalUrl("/legal"),
      lastmod: getFileLastMod("legal.html"),
      changefreq: "monthly",
      priority: "0.5",
      images: [],
    },
  ];

  const urlsXml = entries
    .map((entry) => {
      const imgXml = (entry.images || [])
        .map(
          (img) =>
            `    <image:image>\n      <image:loc>${escapeXml(
              img.loc
            )}</image:loc>\n      <image:title>${escapeXml(
              img.title
            )}</image:title>\n    </image:image>`
        )
        .join("\n");

      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(
        entry.lastmod
      )}</lastmod>\n    <changefreq>${escapeXml(
        entry.changefreq
      )}</changefreq>\n    <priority>${escapeXml(entry.priority)}</priority>${
        imgXml ? `\n${imgXml}` : ""
      }\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlsXml}\n</urlset>\n`;
}

// ==========================================================================
// Dynamic robots.txt
// ==========================================================================
function generateRobotsTxt() {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /products",
    "",
    "User-agent: Googlebot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /products",
    "",
    "User-agent: Googlebot-Image",
    "Allow: /img/",
    "Allow: /brand/",
    "",
    "User-agent: Bingbot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /products",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /products",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /products",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /products",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

// ==========================================================================
// Dynamic llms.txt (AI Search / GEO Discovery Index)
// ==========================================================================
function generateLlmsTxt() {
  return `# Skynex Global

> Next-generation strategic ecosystem based in Belgrade, Serbia, integrating education (IRIS Education), independent media (Buzzy Global Media), and applied technology (Skynex Technologies) into a long-term sustainable system architecture.

## Core Information
- Official Website: ${SITE_URL}/
- Founder: ${BRAND.founder}
- Headquarters: ${BRAND.streetAddress}, ${BRAND.postalCode} ${BRAND.city}, Serbia
- General Inquiries: ${BRAND.email}
- Media Relations: ${BRAND.mediaEmail}
- Careers & Collaboration: ${BRAND.careersEmail}
- Legal & GDPR: ${BRAND.legalEmail}
- Phone: ${BRAND.telephoneDisplay}
- LinkedIn: https://www.linkedin.com/company/skynexg/
- Instagram: https://www.instagram.com/skynexglobal/

## Key Pages
- [Home](${getCanonicalUrl("/")}): Overview of the Skynex Global ecosystem, purpose, three branches, partner network, and contact form
- [Media & Press Releases](${getCanonicalUrl("/media")}): Media inquiry guidelines, IT Logs interview with founder Nikola Vujičić, and official social support initiatives
- [Careers](${getCanonicalUrl("/careers")}): Organic collaboration model and long-term contribution opportunities
- [Legal & Privacy (GDPR)](${getCanonicalUrl("/legal")}): Data controller info, GDPR privacy policy, cookie policy, terms of use, and IP rights

## Ecosystem Pillars
- **IRIS Education** (https://irissistema.com): Interdisciplinary educational model developing adaptive thinking, responsibility, teamwork, and real-world problem-solving skills.
- **Buzzy Global Media**: Responsible, independent media ecosystem advancing information literacy, trustworthy journalism, and societal dialogue.
- **Skynex Technologies**: Applied technology and systems thinking supporting educational, developmental, research, and partner projects.

## Featured Media & Initiatives
- **IT Logs Feature (Sep 2026)**: Interview with founder Nikola Vujičić on preparing youth for an unpredictable future through the IRIS Learning Model.
- **15 Girls. One World Championship. (Oct 2026)**: Official donation & partnership initiative supporting 15 young Serbian dancers from Belgrade, Novi Sad, and Vršac competing at the IDO World Championships 2026 in Poland.
`;
}

module.exports = {
  SITE_URL,
  BRAND,
  ECOSYSTEM_BRANCHES,
  getCanonicalUrl,
  renderHomePage,
  renderMediaPage,
  renderCareersPage,
  renderLegalPage,
  renderProductsPage,
  renderNotFoundPage,
  generateSitemapXml,
  generateRobotsTxt,
  generateLlmsTxt,
};
