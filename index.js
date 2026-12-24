const express = require("express");
const path = require("path");
const compression = require("compression");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const nodemailer = require("nodemailer");
require("dotenv").config();

const { getEmailTemplate } = require("./emailTemplates");
const {
  SITE_URL,
  renderHomePage,
  renderMediaPage,
  renderCareersPage,
  renderLegalPage,
  renderProductsPage,
  renderNotFoundPage,
  generateSitemapXml,
  generateRobotsTxt,
  generateLlmsTxt,
} = require("./utils/seo");

// ==========================================
// Init app
// ==========================================
const app = express();
app.set("trust proxy", 1);

let PRIMARY_HOST = "skynexg.com";
try {
  PRIMARY_HOST = new URL(SITE_URL).hostname.toLowerCase();
} catch (_) {}

// ==========================================
// COMPRESSION + SECURITY & SEO HTTP HEADERS
// ==========================================
app.use(compression({ threshold: 1024 }));

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  })
);
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );
  next();
});

// ==========================================
// CANONICAL URL NORMALIZATION (301 REDIRECTS)
// Prevents www / trailing-slash / .html duplicate indexing
// ==========================================
const HTML_DUPLICATE_MAP = {
  "/index.html": "/",
  "/static/index.html": "/",
  "/media.html": "/media",
  "/static/media.html": "/media",
  "/careers.html": "/careers",
  "/static/careers.html": "/careers",
  "/legal.html": "/legal",
  "/static/legal.html": "/legal",
  "/products.html": "/products",
  "/static/products.html": "/products",
};

app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();

  // 1. Canonical host: www.skynexg.com -> https://skynexg.com
  const host = (req.hostname || "").toLowerCase();
  if (host === `www.${PRIMARY_HOST}`) {
    return res.redirect(301, `${SITE_URL}${req.originalUrl}`);
  }

  // 2. Block direct access to 404.html as 200 OK
  if (req.path === "/404.html" || req.path === "/static/404.html") {
    const { html } = renderNotFoundPage();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Content-Language", "en");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "no-store");
    return res.status(404).send(html);
  }

  // 3. Redirect legacy/direct .html paths to clean canonical URLs
  const lowerPath = req.path.toLowerCase();
  if (HTML_DUPLICATE_MAP[lowerPath]) {
    return res.redirect(301, HTML_DUPLICATE_MAP[lowerPath]);
  }

  // 4. Normalize trailing slashes on non-root routes (except static asset paths)
  if (
    req.path.length > 1 &&
    req.path.endsWith("/") &&
    !req.path.startsWith("/static/")
  ) {
    const cleanPath = req.path.replace(/\/+$/, "");
    const qsIndex = req.originalUrl.indexOf("?");
    const qs = qsIndex !== -1 ? req.originalUrl.slice(qsIndex) : "";
    return res.redirect(301, `${cleanPath}${qs}`);
  }

  next();
});

// ==========================================
// RATE LIMITING & API NOINDEX
// ==========================================
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please slow down." },
});

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "You have submitted too many requests in a short period. Please try again in 15 minutes.",
  },
});

app.use("/api", (req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});
app.use("/api/contact", formLimiter);
app.use("/api/newsletter", formLimiter);
app.use("/api", apiLimiter);

// ==========================================
// SEO TECHNICAL ENDPOINTS (robots.txt, sitemap.xml, llms.txt, manifest)
// ==========================================
app.get("/robots.txt", (req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400"
  );
  res.send(generateRobotsTxt());
});

app.get("/sitemap.xml", (req, res) => {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400"
  );
  res.send(generateSitemapXml());
});

app.get("/llms.txt", (req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400"
  );
  res.send(generateLlmsTxt());
});

app.get("/site.webmanifest", (req, res) => {
  res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400"
  );
  res.sendFile(path.join(__dirname, "static", "site.webmanifest"));
});

// ==========================================
// STATIC FILE SERVING (index: false so SSR always renders HTML routes)
// ==========================================
const staticCacheOptions = {
  maxAge: "7d",
  etag: true,
  index: false,
  setHeaders(res, filePath) {
    if (/\.(webp|avif|png|jpe?g|svg|ico|woff2?)$/i.test(filePath)) {
      res.setHeader(
        "Cache-Control",
        "public, max-age=604800, s-maxage=604800, stale-while-revalidate=86400"
      );
    } else {
      res.setHeader(
        "Cache-Control",
        "public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400"
      );
    }
  },
};

const staticRoot = path.join(__dirname, "static");
app.use("/css", express.static(path.join(staticRoot, "css"), staticCacheOptions));
app.use("/img", express.static(path.join(staticRoot, "img"), staticCacheOptions));
app.use("/js", express.static(path.join(staticRoot, "js"), staticCacheOptions));
app.use("/brand", express.static(path.join(staticRoot, "brand"), staticCacheOptions));
app.use("/static", express.static(staticRoot, staticCacheOptions));
app.use(express.static(staticRoot, staticCacheOptions));

// ==========================================
// BODY PARSING
// ==========================================
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(express.json({ limit: "2mb" }));

// ==========================================
// SSR HTML RESPONSE HELPER
// ==========================================
function sendSeoHtml(res, { html, canonicalUrl, noindex }, status = 200) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Language", "en");
  if (status === 200 && canonicalUrl && !noindex) {
    res.setHeader("Link", `<${canonicalUrl}>; rel="canonical"`);
    res.setHeader(
      "Cache-Control",
      "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400"
    );
  } else {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "no-store");
  }
  return res.status(status).send(html);
}

// ==========================================
// PUBLIC SSR ROUTES — Skynex Global
// ==========================================
app.get("/", (req, res) => sendSeoHtml(res, renderHomePage()));
app.get("/media", (req, res) => sendSeoHtml(res, renderMediaPage()));
app.get("/careers", (req, res) => sendSeoHtml(res, renderCareersPage()));
app.get("/legal", (req, res) => sendSeoHtml(res, renderLegalPage()));
app.get("/products", (req, res) => sendSeoHtml(res, renderProductsPage()));

// ==========================================
// EMAIL HELPERS & PUBLIC API
// ==========================================
const escapeEmailHtml = (val) =>
  String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const getRecipientForCategory = (category) => {
  const normalized = (category || "").trim().toLowerCase();
  const map = {
    "careers": "careers@skynexg.com",
    "media & press": "media@skynexg.com",
    "media": "media@skynexg.com",
    "legal & ip": "legal@skynexg.com",
    "other": "info@skynexg.com",
    "other / general inquiry": "info@skynexg.com",
  };
  return map[normalized] || "info@skynexg.com";
};

// Contact form submission endpoint
app.post("/api/contact", async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      subject, // phone field
      f_0, // email field
      f_1, // company name
      f_3, // country
      purpose_inquiry,
      message,
      language,
    } = req.body;

    if (!first_name || !last_name || !f_0 || !purpose_inquiry || !message) {
      return res.status(400).json({
        success: false,
        message: "Molimo popunite sva obavezna polja.",
      });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const emailData = {
      first_name,
      last_name,
      email: f_0,
      phone: subject,
      company_name: f_1,
      country: f_3,
      message,
    };

    const { subject: emailSubject, html: emailHtml } = getEmailTemplate(
      purpose_inquiry,
      emailData,
      language || "sr"
    );

    const userMailOptions = {
      from: `"Skynex Global" <${process.env.EMAIL_USER}>`,
      to: f_0,
      subject: emailSubject,
      html: emailHtml,
    };

    const companyMailOptions = {
      from: `"Skynex Global Contact Form" <${process.env.EMAIL_USER}>`,
      to: getRecipientForCategory(purpose_inquiry),
      subject: `New Contact Form Submission - ${purpose_inquiry}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #000; color: #FDB913; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #000; }
            .value { margin-top: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>New Contact Form Submission</h2>
            </div>
            <div class="content">
              <div class="field">
                <div class="label">Category:</div>
                <div class="value">${escapeEmailHtml(purpose_inquiry)}</div>
              </div>
              <div class="field">
                <div class="label">Name:</div>
                <div class="value">${escapeEmailHtml(first_name)} ${escapeEmailHtml(last_name)}</div>
              </div>
              <div class="field">
                <div class="label">E-mail:</div>
                <div class="value">${escapeEmailHtml(f_0)}</div>
              </div>
              <div class="field">
                <div class="label">Phone:</div>
                <div class="value">${escapeEmailHtml(subject || "N/A")}</div>
              </div>
              <div class="field">
                <div class="label">Company:</div>
                <div class="value">${escapeEmailHtml(f_1 || "N/A")}</div>
              </div>
              <div class="field">
                <div class="label">Country:</div>
                <div class="value">${escapeEmailHtml(f_3 || "N/A")}</div>
              </div>
              <div class="field">
                <div class="label">Message:</div>
                <div class="value">${escapeEmailHtml(message)}</div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await Promise.all([
      transporter.sendMail(userMailOptions),
      transporter.sendMail(companyMailOptions),
    ]);

    res.status(200).json({
      success: true,
      message: "Vaša poruka je uspešno poslata!",
    });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({
      success: false,
      message:
        "Došlo je do greške pri slanju poruke. Molimo pokušajte ponovo.",
    });
  }
});

// Newsletter subscription endpoint
app.post("/api/newsletter", async (req, res) => {
  try {
    const { email, language } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message:
          language === "en"
            ? "Email address is required."
            : "Email adresa je obavezna.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message:
          language === "en"
            ? "Please enter a valid email address."
            : "Molimo unesite validnu email adresu.",
      });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const lang = language === "en" ? "en" : "sr";

    const userMailOptions = {
      from: `"Skynex Global" <${process.env.EMAIL_USER}>`,
      to: email.trim(),
      subject:
        lang === "en"
          ? "Thank You for Subscribing to Skynex Global Newsletter"
          : "Hvala vam što ste se pretplatili na Skynex Global Newsletter",
      html: `
        <!DOCTYPE html>
        <html lang="${lang}">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4; }
            .email-container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
            .header { background-color: #000000; padding: 40px 30px; text-align: center; }
            .logo { font-size: 28px; font-weight: 700; color: #FDB913; letter-spacing: 1px; margin: 0; }
            .tagline { font-size: 11px; color: #ffffff; margin-top: 8px; letter-spacing: 2px; text-transform: uppercase; }
            .content { padding: 40px 30px; color: #333333; line-height: 1.6; }
            .greeting { font-size: 16px; margin-bottom: 20px; color: #000000; }
            .message-text { font-size: 15px; color: #333333; margin-bottom: 15px; }
            .signature { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; }
            .signature-name { font-weight: 600; color: #000000; margin-bottom: 5px; }
            .signature-tagline { font-size: 12px; color: #666666; font-style: italic; }
            .footer { background-color: #f8f8f8; padding: 30px; text-align: center; border-top: 3px solid #FDB913; }
            .footer-text { font-size: 12px; color: #666666; margin: 5px 0; }
            .footer-link { color: #FDB913; text-decoration: none; }
            .divider { height: 2px; background: linear-gradient(to right, transparent, #FDB913, transparent); margin: 25px 0; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h1 class="logo">SKYNEX GLOBAL</h1>
              <p class="tagline">Education • Media • Technology</p>
            </div>
            <div class="content">
              <p class="greeting">${lang === "en" ? "Dear Subscriber," : "Poštovani,"}</p>
              <p class="message-text">
                ${
                  lang === "en"
                    ? "Thank you for subscribing to the Skynex Global newsletter and becoming part of our community."
                    : "Hvala vam što ste se prijavili na Skynex Global newsletter i postali deo naše zajednice."
                }
              </p>
              <p class="message-text">
                ${
                  lang === "en"
                    ? "Through this channel, you will receive updates, insights, and key developments across education, media, and technology, as well as initiatives shaping the future of knowledge and innovation."
                    : "Kroz ovaj kanal delićemo sa vama važne novosti, uvide i razvojne korake iz oblasti obrazovanja, medija i tehnologije, kao i projekte koji oblikuju budućnost znanja i inovacija."
                }
              </p>
              <p class="message-text">
                ${
                  lang === "en"
                    ? "We're glad to have you with us on this journey."
                    : "Drago nam je što ste sa nama na ovom putu."
                }
              </p>
              <p class="message-text">
                ${
                  lang === "en"
                    ? 'If you have any questions or would like to learn more, feel free to contact us at <a href="mailto:info@skynexg.com" style="color: #FDB913;">info@skynexg.com</a>'
                    : 'Za sva pitanja ili dodatne informacije, slobodno nam se obratite na <a href="mailto:info@skynexg.com" style="color: #FDB913;">info@skynexg.com</a>'
                }
              </p>
              <div class="divider"></div>
              <div class="signature">
                <p class="signature-name">${lang === "en" ? "Kind regards," : "Srdačan pozdrav,"}<br>Skynex Global Team</p>
                <p class="signature-tagline">Education • Media • Technology</p>
              </div>
            </div>
            <div class="footer">
              <p class="footer-text"><strong>Skynex Global</strong></p>
              <p class="footer-text">Belgrade, Serbia</p>
              <p class="footer-text">
                <a href="mailto:info@skynexg.com" class="footer-link">info@skynexg.com</a>
              </p>
              <p class="footer-text" style="margin-top: 15px; font-size: 11px;">
                © 2026 Skynex Global. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const companyMailOptions = {
      from: `"Skynex Global Newsletter" <${process.env.EMAIL_USER}>`,
      to: "info@skynexg.com",
      subject: `New Newsletter Subscription - ${email.trim()}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #000; color: #FDB913; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #000; }
            .value { margin-top: 5px; color: #333; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>New Newsletter Subscription</h2>
            </div>
            <div class="content">
              <div class="field">
                <div class="label">Email Address:</div>
                <div class="value">${escapeEmailHtml(email.trim())}</div>
              </div>
              <div class="field">
                <div class="label">Subscription Date:</div>
                <div class="value">${new Date().toLocaleString("sr-RS", {
                  timeZone: "Europe/Belgrade",
                })}</div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await Promise.all([
      transporter.sendMail(userMailOptions),
      transporter.sendMail(companyMailOptions),
    ]);

    res.status(200).json({
      success: true,
      message:
        lang === "en"
          ? "Thank you for subscribing! Please check your email for confirmation."
          : "Hvala vam na pretplati! Molimo proverite vašu email adresu za potvrdu.",
    });
  } catch (error) {
    console.error("Error sending newsletter email:", error);
    res.status(500).json({
      success: false,
      message:
        req.body.language === "en"
          ? "An error occurred while processing your subscription. Please try again."
          : "Došlo je do greške pri obradi vaše pretplate. Molimo pokušajte ponovo.",
    });
  }
});

// ==========================================
// 404 HANDLER (Real HTTP 404 + noindex)
// ==========================================
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    return res.status(404).json({
      success: false,
      message: "Endpoint not found.",
    });
  }
  return sendSeoHtml(res, renderNotFoundPage(), 404);
});

// ==========================================
// SERVER START
// ==========================================
const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Skynex Global server listening on port ${PORT}`);
  });
}

module.exports = app;
