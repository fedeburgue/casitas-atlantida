/**
 * Casitas Atlántida · SEO (posicionamiento en Google)
 *
 * - Agrega a la portada: título, descripción, URL canónica, idiomas (es/en/pt),
 *   vista previa para WhatsApp/Facebook (Open Graph) y datos para Google (JSON-LD).
 * - Publica /robots.txt y /sitemap.xml.
 * - Todo sale de la misma configuración que editás en el panel ⚙, así que no hay
 *   nada que mantener a mano.
 *
 * Dominio propio: cuando conectes casitasatlantida.com, agregá en Render la variable
 *   SITE_URL = https://casitasatlantida.com
 * Mientras no exista, usa la dirección con la que entra el visitante.
 */
const fs = require("fs");
const path = require("path");

const TEXTOS = {
  es: {
    title: "Alquiler de casas en Atlántida, Uruguay | Casitas Atlántida",
    desc: "Cuatro casitas para 4 personas a pocas cuadras de la playa en Atlántida, Canelones. Jardín con parrillero, aire, Wi-Fi y mascota bienvenida. Reservá por WhatsApp.",
    reserveTitle: "Reservas online | Casitas Atlántida",
    reserveDesc: "Consultá disponibilidad y precios de las cuatro casitas de alquiler en Atlántida, Uruguay, y reservá directo por WhatsApp.",
    og: "es_UY",
  },
  en: {
    title: "Vacation rentals in Atlántida, Uruguay | Casitas Atlántida",
    desc: "Four cottages for 4 guests a few blocks from the beach in Atlántida, Uruguay. Private garden with grill, A/C, Wi-Fi, parking, pets welcome. Book on WhatsApp.",
    reserveTitle: "Book online | Casitas Atlántida",
    reserveDesc: "Check availability and prices for our four vacation cottages in Atlántida, Uruguay, and book directly on WhatsApp.",
    og: "en_US",
  },
  pt: {
    title: "Aluguel de casas em Atlántida, Uruguai | Casitas Atlántida",
    desc: "Quatro casinhas para 4 pessoas a poucas quadras da praia em Atlántida, Uruguai. Jardim com churrasqueira, ar, Wi-Fi e pet bem-vindo. Reserve pelo WhatsApp.",
    reserveTitle: "Reservas online | Casitas Atlántida",
    reserveDesc: "Consulte disponibilidade e preços das quatro casinhas de aluguel em Atlántida, Uruguai, e reserve direto pelo WhatsApp.",
    og: "pt_BR",
  },
};
const LANGS = ["es", "en", "pt"];

// Páginas internas que existen también como archivo .html: no deben aparecer en Google.
const PRIVADAS_HTML = ["/reservas.html", "/registrar.html", "/gastos.html", "/plan.html", "/disponibilidad.html"];

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function num(s) { const m = String(s || "").match(/\d+/); return m ? Number(m[0]) : undefined; }
function limpio(s) { return String(s || "").replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").trim(); }

module.exports = function seo(app, { readConfig, PUBLIC_DIR, DATA_FILE }) {
  const INDEX = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf-8");

  function baseUrl(req) {
    const env = String(process.env.SITE_URL || "").trim().replace(/\/+$/, "");
    if (/^https?:\/\//.test(env)) return env;
    return req.protocol + "://" + req.get("host");
  }
  function abs(base, u) {
    if (!u) return "";
    if (/^https?:\/\//.test(u)) return u;
    return base + (u.startsWith("/") ? u : "/" + u);
  }
  function langOf(req) {
    const l = String(req.query.lang || "").toLowerCase();
    return LANGS.includes(l) ? l : "es";
  }
  function urlFor(base, pagina, l) {
    return base + pagina + (l === "es" ? "" : "?lang=" + l);
  }

  // Dos ubicaciones, cada una con su ficha en Google Maps.
  const UBICACIONES = {
    principal: { calle: "Calle Este y Calle 10", mapa: "https://maps.app.goo.gl/Y8D9KdmTWemfYGeB8" },
    casa3: { calle: "Calle 10 y Calle 1B", mapa: "https://maps.app.goo.gl/vn74adaZoTarEUCCA" },
  };
  function ubicacionDe(c) {
    const n = String(c.name || "");
    const esCasa3 = /casa\s*3\b/i.test(n) || (!/casa\s*\d/i.test(n) && Number(c.id) === 3);
    return esCasa3 ? UBICACIONES.casa3 : UBICACIONES.principal;
  }
  function direccion(partes, calle) {
    return {
      "@type": "PostalAddress",
      streetAddress: calle,
      addressLocality: partes[0] || "Atlántida",
      addressRegion: partes[1] || "Canelones",
      postalCode: "15200",
      addressCountry: "UY",
    };
  }

  function datosGoogle(cfg, base, desc) {
    const b = cfg.business || {};
    const casitas = cfg.casitas || [];
    const precios = (cfg.seasons || []).map(s => Number(s.usd)).filter(n => n > 0);
    const partes = String(b.location || "Atlántida, Canelones, Uruguay").split(",").map(s => s.trim());
    const ig = String(b.instagram || "").replace(/^@/, "").trim();
    const sameAs = [UBICACIONES.principal.mapa, UBICACIONES.casa3.mapa];
    if (ig) sameAs.push("https://www.instagram.com/" + ig + "/");
    const comod = [].concat(b.comodidades || [], b.exterior || []).map(limpio).filter(Boolean);
    const imagenes = [b.heroImage].concat(casitas.map(c => c.mainPhoto)).filter(Boolean).map(u => abs(base, u));
    const data = {
      "@context": "https://schema.org",
      "@type": "LodgingBusiness",
      "@id": base + "/#negocio",
      name: b.name || "Casitas Atlántida",
      url: base + "/",
      description: desc,
      image: imagenes,
      address: direccion(partes, UBICACIONES.principal.calle),
      hasMap: UBICACIONES.principal.mapa,
      numberOfRooms: casitas.length || undefined,
      petsAllowed: true,
      checkinTime: "14:00",
      checkoutTime: "10:00",
      currenciesAccepted: "USD, UYU",
      amenityFeature: comod.map(n => ({ "@type": "LocationFeatureSpecification", name: n, value: true })),
      containsPlace: casitas.map(c => {
        const p = {
          "@type": "Accommodation",
          name: limpio(c.name),
          numberOfBedrooms: num(c.bedrooms),
          numberOfBathroomsTotal: num(c.bathrooms),
          occupancy: num(c.capacity) ? { "@type": "QuantitativeValue", maxValue: num(c.capacity) } : undefined,
          image: c.mainPhoto ? abs(base, c.mainPhoto) : undefined,
          address: direccion(partes, ubicacionDe(c).calle),
          hasMap: ubicacionDe(c).mapa,
        };
        if (c.airbnbUrl) p.sameAs = c.airbnbUrl;
        return p;
      }),
    };
    if (b.whatsappNumber) data.telephone = "+" + String(b.whatsappNumber).replace(/\D/g, "");
    if (b.logoUrl && !/^data:/.test(b.logoUrl)) data.logo = abs(base, b.logoUrl);
    if (precios.length) data.priceRange = "USD " + Math.min(...precios) + " - " + Math.max(...precios) + " por noche";
    if (sameAs.length) data.sameAs = sameAs;
    return JSON.stringify(data).replace(/</g, "\\u003c");
  }

  function renderPagina(req, res, pagina) {
    let cfg = {};
    try { cfg = readConfig(); } catch (e) { cfg = {}; }
    const b = cfg.business || {};
    const base = baseUrl(req);
    const l = langOf(req);
    const T = TEXTOS[l];
    const esReserva = pagina === "/reservar";
    const title = esReserva ? T.reserveTitle : T.title;
    const desc = esReserva ? T.reserveDesc : T.desc;
    const canon = urlFor(base, pagina === "/" ? "/" : pagina, l);
    const img = abs(base, b.heroImage || ((cfg.casitas || [])[0] || {}).mainPhoto || "/icon-512.png");

    const head = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(desc)}">`,
      `<link rel="canonical" href="${esc(canon)}">`,
      ...LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${esc(urlFor(base, pagina, x))}">`),
      `<link rel="alternate" hreflang="x-default" href="${esc(urlFor(base, pagina, "es"))}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="${esc(b.name || "Casitas Atlántida")}">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(desc)}">`,
      `<meta property="og:url" content="${esc(canon)}">`,
      `<meta property="og:image" content="${esc(img)}">`,
      `<meta property="og:locale" content="${T.og}">`,
      ...LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${TEXTOS[x].og}">`),
      `<meta name="twitter:card" content="summary_large_image">`,
      `<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">`,
      `<link rel="apple-touch-icon" href="/icon-180.png">`,
      `<script type="application/ld+json">${datosGoogle(cfg, base, TEXTOS.es.desc)}</script>`,
    ].join("\n");

    const html = INDEX
      .replace(/<html lang="[^"]*">/, `<html lang="${l}">`)
      .replace(/<link rel="icon"[^>]*href="data:[^"]*">\n?/, "")
      .replace(/<title>[\s\S]*?<\/title>/, head);
    res.set("Cache-Control", "no-cache");
    res.type("html").send(html);
  }

  // /index.html es la misma portada: se manda a "/" para no duplicar en Google.
  app.get("/index.html", (req, res) => {
    const q = req.originalUrl.indexOf("?");
    res.redirect(301, "/" + (q >= 0 ? req.originalUrl.slice(q) : ""));
  });
  // Copias .html de páginas internas: fuera de Google.
  app.use((req, res, next) => {
    if (PRIVADAS_HTML.includes(req.path)) res.set("X-Robots-Tag", "noindex, nofollow");
    next();
  });

  app.get("/", (req, res) => renderPagina(req, res, "/"));
  app.get("/reservar", (req, res) => renderPagina(req, res, "/reservar"));

  app.get("/robots.txt", (req, res) => {
    const base = baseUrl(req);
    res.type("text/plain").send([
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/admin/",
      "Disallow: /wa-",
      "Disallow: /webhook/",
      "",
      "Sitemap: " + base + "/sitemap.xml",
      "",
    ].join("\n"));
  });

  app.get("/sitemap.xml", (req, res) => {
    const base = baseUrl(req);
    let lastmod = new Date().toISOString().slice(0, 10);
    try { lastmod = fs.statSync(DATA_FILE).mtime.toISOString().slice(0, 10); } catch (e) {}
    const urls = [];
    ["/", "/reservar"].forEach(p => {
      LANGS.forEach(l => {
        const alts = LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${esc(urlFor(base, p, x))}"/>`)
          .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(urlFor(base, p, "es"))}"/>`);
        urls.push(`  <url>\n    <loc>${esc(urlFor(base, p, l))}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alts.join("\n")}\n  </url>`);
      });
    });
    urls.push(`  <url>\n    <loc>${esc(base + "/privacidad")}</loc>\n  </url>`);
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`
    );
  });
};
