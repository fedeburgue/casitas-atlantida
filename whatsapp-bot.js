/**
 * Asistente de reservas por WhatsApp (API oficial de Meta).
 * Lleva al cliente paso a paso con botones y listas: fechas -> personas -> casa ->
 * fotos -> mascota -> carga eléctrica -> playa -> precio -> reservar/seña.
 * Usa la disponibilidad real del sitio (/api/disponibilidad).
 *
 * Variables de entorno (se cargan en Render, nunca en el código):
 *   WA_TOKEN         token de acceso de Meta (permanente)
 *   WA_PHONE_ID      Phone Number ID del número que atiende
 *   WA_VERIFY_TOKEN  texto que elegís vos; se pega también en Meta al configurar el webhook
 *   WA_APP_SECRET    (recomendado) clave secreta de la app, para validar que los mensajes vienen de Meta
 *   OWNER_WA         tu número con código de país, solo dígitos (ej. 59899123456), para los avisos
 *   SITE_URL         dirección pública del sitio (ej. https://casitas-atlantida.onrender.com)
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { AsyncLocalStorage } = require("async_hooks");
const IDIOMAS = require("./whatsapp-idiomas");
const phoneCtx = new AsyncLocalStorage(); // número de WhatsApp que recibió el mensaje (se responde desde el mismo)

module.exports = function mountWhatsApp(app, { readConfig, writeConfig, DATA_DIR, PORT, checkAuth, today, external }) {
  const TOKEN = process.env.WA_TOKEN || "";
  const PHONE_ID = process.env.WA_PHONE_ID || "";
  const VERIFY = process.env.WA_VERIFY_TOKEN || "";
  const APP_SECRET = process.env.WA_APP_SECRET || "";
  const OWNER = String(process.env.OWNER_WA || "").replace(/\D/g, "");
  const IGNORAR = new Set(String(process.env.WA_IGNORAR || "").split(/[,\s]+/).map(x => x.replace(/\D/g, "")).filter(Boolean));
  const SITE = (process.env.SITE_URL || "https://casitas-atlantida.onrender.com").replace(/\/$/, "");
  const graphUrl = () => "https://graph.facebook.com/v25.0/" + (phoneCtx.getStore() || PHONE_ID) + "/messages";

  const SESS_FILE = path.join(DATA_DIR, "wa-sessions.json");
  const LEADS_FILE = path.join(DATA_DIR, "wa-leads.json");
  let sessions = {};
  try { sessions = JSON.parse(fs.readFileSync(SESS_FILE, "utf-8")); } catch (e) {}
  let saveT = null;
  const save = () => {
    clearTimeout(saveT);
    saveT = setTimeout(() => { try { fs.writeFileSync(SESS_FILE, JSON.stringify(sessions)); } catch (e) {} }, 1500);
  };
  const addLead = (lead) => {
    let a = [];
    try { a = JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8")); } catch (e) {}
    a.push(Object.assign({ fecha: new Date().toISOString() }, lead));
    try { fs.writeFileSync(LEADS_FILE, JSON.stringify(a.slice(-500), null, 2)); } catch (e) {}
  };

  /* ---------- envío ---------- */
  const cut = (s, n) => { s = String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
  let lastSendError = "";
  async function send(body) {
    if (!TOKEN || !PHONE_ID) { console.error("[wa] faltan WA_TOKEN o WA_PHONE_ID"); return; }
    try {
      const r = await fetch(graphUrl(), {
        method: "POST",
        headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ messaging_product: "whatsapp" }, body)),
      });
      if (!r.ok) { const tx = (await r.text()).slice(0, 300); console.error("[wa] error al enviar desde", phoneCtx.getStore() || PHONE_ID, r.status, tx); lastSendError = tx; return false; }
      return true;
    } catch (e) { console.error("[wa] fallo de red", e.message); lastSendError = e.message; return false; }
  }
  const LANG = to => { const x = sessions && sessions[to]; return (x && x.lang) || "es"; };
  const tr = (to, t) => IDIOMAS.traducir(t, LANG(to));
  const text = (to, body) => send({ to, type: "text", text: { body: cut(tr(to, body), 3900), preview_url: true } });
  const buttons = (to, body, btns) => send({
    to, type: "interactive",
    interactive: {
      type: "button", body: { text: cut(tr(to, body), 1000) },
      action: { buttons: btns.slice(0, 3).map(b => ({ type: "reply", reply: { id: b[0], title: cut(tr(to, b[1]), 20) } })) },
    },
  });
  const list = (to, body, btnText, rows) => send({
    to, type: "interactive",
    interactive: {
      type: "list", body: { text: cut(tr(to, body), 1000) },
      action: {
        button: cut(tr(to, btnText), 20),
        sections: [{ title: tr(to, "Opciones"), rows: rows.slice(0, 10).map(r => ({ id: r[0], title: cut(tr(to, r[1]), 24), description: r[2] ? cut(tr(to, r[2]), 72) : undefined })) }],
      },
    },
  });

  /* ---------- utilidades ---------- */
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const MESES = { enero: 1, ene: 1, febrero: 2, feb: 2, marzo: 3, mar: 3, abril: 4, abr: 4, mayo: 5, may: 5, junio: 6, jun: 6, julio: 7, jul: 7, agosto: 8, ago: 8, septiembre: 9, setiembre: 9, sept: 9, sep: 9, set: 9, octubre: 10, oct: 10, noviembre: 11, nov: 11, diciembre: 12, dic: 12 };
  const MON = Object.keys(MESES).sort((a, b) => b.length - a.length).join("|");
  const pad = n => String(n).padStart(2, "0");
  const valid = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
  const key = (y, m, d) => y + "-" + pad(m) + "-" + pad(d);
  const MES_CORTO = ["", "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const fmt = k => { const [, m, d] = k.split("-").map(Number); return d + " " + MES_CORTO[m]; };
  const fmtLargo = k => { if (!k) return "?"; const [y, m, d] = k.split("-").map(Number); return d + " " + MES_CORTO[m] + " " + y; };

  function parseDates(raw) {
    let t = norm(raw).replace(/[,;]/g, " ");
    t = t.replace(/\b(desde|del|dia|dias|los|las|entre|llegamos|llego|llegaria|ingreso|ingresamos|salimos|salgo|salida|entrada|check ?in|check ?out)\b/g, " ")
      .replace(/\bhasta (?:el )?/g, " al ").replace(/\b(?:y|e) (?:el )?(?=\d)/g, " al ").replace(/\s+/g, " ").trim();
    const hoy = today(), yHoy = Number(hoy.slice(0, 4));
    let d1, m1, y1, d2, m2, y2, m;
    m = t.match(/(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?\s*(?:al|a|hasta(?: el)?|-)\s*(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?/);
    if (m) {
      d1 = +m[1]; m1 = +m[2]; y1 = m[3] ? +m[3] : null; d2 = +m[4]; m2 = +m[5]; y2 = m[6] ? +m[6] : null;
      if (y1 && y1 < 100) y1 += 2000; if (y2 && y2 < 100) y2 += 2000;
    } else if ((m = t.match(/\b(\d{1,2})\s*(?:al|a|-)\s*(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?\b/))) {
      d1 = +m[1]; d2 = +m[2]; m1 = m2 = +m[3]; y1 = y2 = m[4] ? (+m[4] < 100 ? 2000 + +m[4] : +m[4]) : null;
    } else {
      m = t.match(new RegExp("(\\d{1,2})(?:\\s*de)?\\s*(" + MON + ")?\\s*(?:al|a|hasta el|hasta|-)\\s*(\\d{1,2})(?:\\s*de)?\\s*(" + MON + ")(?:\\s*(?:de|del)?\\s*(\\d{4}))?"));
      if (!m) return null;
      d1 = +m[1]; d2 = +m[3]; m2 = MESES[m[4]]; m1 = m[2] ? MESES[m[2]] : m2; y1 = y2 = m[5] ? +m[5] : null;
    }
    let ya = y1 || y2 || yHoy;
    if (!valid(ya, m1, d1)) return null;
    let entrada = key(ya, m1, d1);
    if (!y1 && !y2 && entrada < hoy) { ya++; if (!valid(ya, m1, d1)) return null; entrada = key(ya, m1, d1); }
    let yb = y2 || ya;
    if (!valid(yb, m2, d2)) return null;
    let salida = key(yb, m2, d2);
    if (salida <= entrada && !y2) { yb++; if (!valid(yb, m2, d2)) return null; salida = key(yb, m2, d2); }
    if (salida <= entrada) return null;
    if (entrada < hoy) return { error: "pasado" };
    return { entrada, salida };
  }

  // ---- Fiestas y temporadas por nombre: se propone un rango típico y el cliente lo confirma ----
  function periodoNombrado(t) {
    const hoy = today(), y0 = +hoy.slice(0, 4);
    const proxima = (m1, d1, m2, d2) => {
      for (let y = y0; y <= y0 + 1; y++) {
        const e = key(y, m1, d1), sy = m2 < m1 ? y + 1 : y, sa = key(sy, m2, d2);
        if (e >= hoy) return { entrada: e, salida: sa };
      }
      return null;
    };
    const temporada = (label, def) => {
      try {
        const se = (readConfig().seasons || []).find(x => norm(x.label) === norm(label));
        if (se) { const [m1, d1] = se.from.split("-").map(Number), [m2, d2] = se.to.split("-").map(Number); return proxima(m1, d1, m2, d2); }
      } catch (e) {}
      return proxima(...def);
    };
    if (/\bnavidad(es)?\b/.test(t)) return Object.assign({ nombre: "Navidad" }, proxima(12, 23, 12, 28));
    if (/(fin de a[nñ]o|nochevieja|reveillon|ano nuevo.*fin|fin de ano)/.test(t) || /\bfin de ano\b/.test(t)) return Object.assign({ nombre: "Fin de año" }, proxima(12, 28, 1, 2));
    if (/\ba[nñ]o nuevo\b|\bano nuevo\b/.test(t)) return Object.assign({ nombre: "Año Nuevo" }, proxima(12, 30, 1, 4));
    if (/\bcarnaval(es)?\b/.test(t)) return Object.assign({ nombre: "Carnaval" }, temporada("Carnaval", [2, 5, 2, 10]));
    if (/(semana de turismo|semana santa)/.test(t)) return Object.assign({ nombre: "Semana de Turismo" }, temporada("Semana de Turismo", [3, 22, 3, 28]));
    return null;
  }

  // ---- Fechas dichas "a lo vago": noches en vez de salida, un solo día, o sin mes ----
  const NUMP = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, catorce: 14, quince: 15 };
  function nochesDe(t) {
    if (/\bquincena\b/.test(t)) return 14;
    let m = t.match(/\b(\d{1,2}|un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|catorce|quince)\s*(noches?|dias?|semanas?)\b/);
    if (!m) return 0;
    const n = /^\d/.test(m[1]) ? +m[1] : NUMP[m[1]];
    if (/semana/.test(m[2])) return n * 7;
    if (/dia/.test(m[2])) return Math.max(1, n - 1); // "5 días" = llegan y se van al 5º día
    return n;
  }
  function entenderFechas(raw, abierto) {
    const p = parseDates(raw);
    if (p) return p;
    const t = norm(raw);
    const uno = parseUna(t), n = nochesDe(t);
    if (!uno && abierto) { const pn = periodoNombrado(t); if (pn && pn.entrada) return { sugerida: pn }; }
    if (uno && n) { const sal = dia(uno, n); return uno < today() ? { error: "pasado" } : { entrada: uno, salida: sal, deNoches: n }; }
    if (uno) { // "llegamos el 3 de febrero y salimos el 12"
      const k = t.match(/(?:salimos|salgo|salida|nos vamos|me voy|volvemos|hasta)\b(.*)$/);
      if (k) { const c = completar({ pendSalida: uno }, k[1]); if (c) return uno < today() ? { error: "pasado" } : c; }
    }
    if (uno && abierto) return uno < today() ? { error: "pasado" } : { pendSalida: uno };
    // "del 3 al 12" sin mes
    const sm = t.replace(/\b(desde|del|el|los|dias|dia)\b/g, " ").match(/^\s*(\d{1,2})\s*(?:al|a|hasta|-|y)\s*(\d{1,2})\s*$/);
    if (sm && abierto && +sm[2] > +sm[1] && +sm[1] <= 31 && +sm[2] <= 31) return { pendMes: { d1: +sm[1], d2: +sm[2] } };
    return null;
  }
  // Completa lo que faltaba (la salida, o el mes) con el mensaje siguiente
  function completar(d, raw) {
    const t = norm(raw);
    if (d.pendSalida) {
      const E = d.pendSalida, n = nochesDe(t);
      let sal = null;
      if (n) sal = dia(E, n);
      else {
        const u = parseUna(t);
        if (u && u > E) sal = u;
        else {
          const dm = t.match(/^\D*?(\d{1,2})\D*$/);
          if (dm) {
            const dd = +dm[1], [y, mo, de] = E.split("-").map(Number);
            let yy = y, mm = mo;
            if (dd <= de) { mm++; if (mm > 12) { mm = 1; yy++; } }
            if (valid(yy, mm, dd)) sal = key(yy, mm, dd);
          }
        }
      }
      return sal ? { entrada: E, salida: sal } : null;
    }
    if (d.pendMes) {
      const mm = t.match(new RegExp("\\b(" + MON + ")\\b(?:\\s*(?:de|del)?\\s*(\\d{4}))?"));
      if (!mm) return null;
      return parseDates(d.pendMes.d1 + " al " + d.pendMes.d2 + " de " + mm[1] + (mm[2] ? " " + mm[2] : ""));
    }
    return null;
  }

  async function disp(entrada, salida, personas) {
    const r = await fetch("http://127.0.0.1:" + PORT + "/api/disponibilidad?entrada=" + entrada + "&salida=" + salida + "&personas=0");
    return r.json();
  }

  /* ---------- textos ---------- */
  const REGLAS_MASCOTA =
    "🐾 Se acepta *una* mascota por unidad. Recordá las normas de estadía:\n" +
    "• Tiene que traer su propia camita y recipientes de comida y agua.\n" +
    "• No puede subirse a camas, colchones ni sillones.\n" +
    "• Si deja pelos, olores o manchas que requieran limpieza especial, se cobra una multa de USD 100.";
  const textoCarga = (enTemp) =>
    "⚡ Potencia: 1,8 a 2,2 kW (carga lenta).\n" +
    (enTemp ? "En verano la carga es gratuita." : "Fuera de verano cuesta $400 UYU por carga completa.") +
    "\nHay que coordinarla con nosotros antes de la estadía.";

  function resumen(s, from) {
    const d = s.d, r = d.r || {};
    return [
      "📋 Consulta nueva por WhatsApp",
      "Cliente: https://wa.me/" + from,
      "Fechas: " + fmtLargo(d.entrada) + " al " + fmtLargo(d.salida) + " (" + (r.noches || "?") + " noches)",
      "Personas: " + (d.personas || "?") + (d.menores ? " (" + d.menores + " menores/bebés)" : "") + (d.excepcion ? " ⚠️ supera las 4 personas: confirmar" : "") + (d.multi ? " ⚠️ necesita " + d.multi + " casas" : ""),
      "Casa: " + (d.casaNombre || "sin elegir"),
      "Mascota: " + ({ no: "no", una: "una", mas: "más de una" }[d.mascota] || "sin dato"),
      "Carga eléctrica: " + (d.carga === "si" ? "sí" : d.carga === "no" ? "no" : "sin dato"),
      "Playa: " + (d.playa === "si" ? "sí, " + (d.sillas || "?") + " sillas" : d.playa === "no" ? "no" : "no aplica"),
      "Precio informado: " + (r.precioTotal ? "USD " + r.precioTotal.usd + " / $" + r.precioTotal.uyu : "a confirmar"),
    ].join("\n");
  }
  const NTFY = String(process.env.NTFY_TOPIC || "").trim();
  async function notificar(titulo, msg, click) {
    if (!NTFY) return;
    try {
      await fetch("https://ntfy.sh/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: NTFY, title: titulo, message: cut(msg, 3500), priority: 4, tags: ["house"], click: click || undefined }),
      });
    } catch (e) { console.error("[wa] no se pudo enviar la notificación", e.message); }
  }
  async function avisarDueno(msg, click, titulo) {
    await Promise.all([
      OWNER ? text(OWNER, msg + (click ? "\n" + click : "")) : null,
      notificar(titulo || "Casitas Atlántida", msg, click),
    ]);
  }

  /* ---------- bloqueo de fechas y confirmación por enlace ---------- */
  const dia = (k, n) => { const d = new Date(k + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const casasIds = d => (d.casas && d.casas.length ? d.casas : [d.casa]);
  const numCasa = n => (String(n || "").match(/\d+/) || [String(n)])[0];
  // Deja la reserva confirmada por el asistente en la misma lista que las que cargás a mano (recordatorios, resumen diario)
  function registrarDesdeBot(d, tel) {
    try {
      const K = d.multi > 1 ? d.multi : 1, r = d.r || {};
      const arr = leerRes();
      if (arr.some(x => x.telefono === tel && x.entrada === d.entrada && x.salida === d.salida)) return;
      arr.push({ id: Date.now().toString(36), casas: casasIds(d), entrada: d.entrada, salida: d.salida,
        total: r.precioTotal ? "USD " + (r.precioTotal.usd * K) : "", cliente: "+" + tel, telefono: tel,
        personas: d.personas || null, origen: "asistente de WhatsApp", plataforma: "WHATS", autoElec: d.carga === "si" ? "si" : "no", sillas: d.playa === "si" ? "si" : "no",
        obs: [d.mascota === "una" ? "mascota" : "", d.excepcion ? "4 adultos + menor" : "", d.menores ? d.menores + " menores/bebés" : ""].filter(Boolean).join(", "), creada: new Date().toISOString() });
      guardarRes(arr);
    } catch (e) { console.error("[wa] no se pudo registrar la reserva", e.message); }
  }
  function bloquearTodas(d) { casasIds(d).forEach(id => bloquearFechas(id, d.entrada, d.salida)); }
  function bloquearFechas(casaId, entrada, salida) {
    const cfg = readConfig();
    cfg.availability = cfg.availability || {};
    const set = new Set(cfg.availability[casaId] || []);
    for (let k = entrada; k < salida; k = dia(k, 1)) set.add(k);
    cfg.availability[casaId] = [...set].sort();
    writeConfig(cfg);
  }
  const firma = c => crypto.createHmac("sha256", VERIFY || "sin-clave").update("confirmar:" + c).digest("hex").slice(0, 24);
  const urlConfirmar = c => SITE + "/wa-confirmar?c=" + c + "&k=" + firma(c);
  const CONF_FILE = path.join(DATA_DIR, "wa-confirmadas.json");
  const leerConf = () => { try { return JSON.parse(fs.readFileSync(CONF_FILE, "utf-8")); } catch (e) { return {}; } };

  const INTENCION = /(navidad|fin de a[nñ]o|a[nñ]o nuevo|nochevieja|carnaval|semana de turismo|semana santa|disponib|reserv|fecha|alquil|casita|precio|tarifa|libre|estad[ií]a|noches|cuanto sale|cuanto cuesta|semana|quincena)/;


  const envT = k => String(process.env[k] || "").replace(/\\n/g, "\n").trim();
  const NORMAS = "https://drive.google.com/file/d/1z5brQCMkLuB8cXDV9EDTqHZg4zdmCIAw/view";
  const MAPA_CASA3 = "https://maps.app.goo.gl/fVVYPUD3sChMaahK8?g_st=ic";
  const MAPA_OTRAS = "https://maps.app.goo.gl/Lpq2exrukpxQosmH7";

  function textoPago(tipo, d) {
    const falta = "Te enviamos los datos enseguida por acá.";
    if (tipo === "pay_brou") return "🏦 *Transferencia BROU*\n" + (envT("WA_PAGO_BROU") || falta);
    if (tipo === "pay_prex") return "🌎 *Prex* (Uruguay / Argentina / exterior)\n" + (envT("WA_PAGO_PREX") || falta);
    if (tipo === "pay_abitab") return "🏪 *Red de Cobranzas (Abitab o Redpagos)*\n" + (envT("WA_PAGO_ABITAB") || falta);
    const linkCasa = d.multi > 1 ? "" : envT("WA_AIRBNB_CASA" + d.casa);
    const link = linkCasa || envT("WA_AIRBNB_LINK");
    return "💳 *Tarjeta de crédito vía Airbnb*\n" +
      (linkCasa ? "Publicación de *" + (d.casaNombre || "la casa") + "* en Airbnb:\n" : "Perfil de Casitas Atlántida en Airbnb:\n") + (link || "(te lo enviamos enseguida)") + "\n\n" +
      "⚠️ El precio en Airbnb puede ser distinto al precio directo, porque incluye la comisión de servicio de la plataforma (15,5% + IVA).\n\n" +
      "Pasos:\n" +
      "1️⃣ Si todavía no tenés cuenta: descargá la app de Airbnb (App Store o Google Play) o entrá a airbnb.com.\n" +
      "2️⃣ Tocá *Registrarte* y creá tu usuario con email, teléfono, Google o Apple. Completá tu nombre y fecha de nacimiento, y confirmá tu email o teléfono.\n" +
      (linkCasa ? "3️⃣ Abrí el enlace de arriba: te lleva directo a la casa que elegiste.\n" : "3️⃣ Abrí el perfil de Casitas Atlántida con el enlace de arriba y elegí *" + (d.casaNombre || "la casa") + "*.\n") +
      "4️⃣ Seleccioná las fechas " + fmtLargo(d.entrada) + " al " + fmtLargo(d.salida) + " y pagá con tarjeta dentro de Airbnb.\n" +
      "5️⃣ Mandame por acá una captura de la reserva en Airbnb." + (d.multi > 1 ? "\n\n🏡 Como son *" + d.multi + " casas*, en Airbnb se hace una reserva por cada casa (" + (d.casaNombre || "") + "), con las mismas fechas." : "");
  }
  const CIERRE_PAGO = "\n\n📌 *Para confirmar tu reserva, mandame por acá 2 fotos:*\n*1)* El *comprobante* del pago (o la captura de la reserva en Airbnb).\n*2)* El *documento de identidad* (cédula o pasaporte) del huésped principal.\n\n📎 Para enviarlas tocá el *clip* o el *+* al lado de donde escribís, y elegí *Cámara* o *Galería*. Cuando lleguen las dos, la reserva queda confirmada ✅";

  function detallesReserva(d) {
    const r = d.r || {};
    const K = d.multi > 1 ? d.multi : 1;
    const num = casasIds(d).map(id => { const c = (r.casas || []).find(x => x.id === id); return numCasa(c ? c.nombre : id); }).join(" y ");
    const total = r.precioTotal ? "USD " + (r.precioTotal.usd * K) + (K > 1 ? " por las " + K + " casas" : "") : "a confirmar";
    return [
      "¡Gracias por elegir Casitas Atlántida! 🏡", "",
      "✅ *DETALLES DE LA RESERVA*", "",
      "🏠 " + (K > 1 ? "Casas: " : "Casa: ") + num,
      "📅 Entrada: " + fmtLargo(d.entrada) + " – desde 14:00 h",
      "📅 Salida: " + fmtLargo(d.salida) + " – hasta 10:00 h",
      "💰 Total: " + total, "",
      "🛏️ Incluye ropa de cama.",
      "🧴 Traer toallas personales.", "",
      "🚫 *CONDICIONES IMPORTANTES*", "",
      "• Alojamiento exclusivo para las personas declaradas.",
      "• No se permiten fiestas, eventos ni actividades comerciales. En Navidad y Fin de Año no hace falta coordinar con nosotros. Para un festejo excepcional (por ejemplo un cumpleaños con un par de invitados), coordiná antes con la administración indicando la cantidad de invitados.",
      "• Las visitas requieren autorización previa de la administración, aunque no pernocten.", "",
      "✅ *ACEPTACIÓN:* El huésped declara conocer, aceptar y comprometerse a cumplir estas condiciones durante toda su estadía.", "",
      "💬 La ubicación de la casa y las normas de estadía te las enviamos en el siguiente mensaje, para que las tengas a mano.",
    ].join("\n");
  }
  // Mensaje aparte con botones: el cliente toca y ve la ubicación de su casa o las normas cuando las necesite
  const infoBotones = (to) => buttons(to, "📌 Cuando lo necesites, tocá un botón para ver la ubicación de tu casa o las normas de estadía:", [["info_ubi", "📍 Ubicación"], ["info_normas", "📖 Normas"]]);
  async function infoRespuesta(from, id) {
    if (id === "info_normas") return text(from, "📖 Normas de estadía completas:\n" + NORMAS);
    const r = leerRes().filter(x => x.telefono === from).sort((a, b) => b.entrada.localeCompare(a.entrada))[0];
    const cs = r && r.casas && r.casas.length ? r.casas : null;
    if (!cs) return text(from, "📍 Casas 1, 2 y 4: " + MAPA_OTRAS + "\n📍 Casa 3: " + MAPA_CASA3);
    const otras = cs.filter(c => c !== 3);
    const L = [];
    if (otras.length) L.push("📍 Ubicación de " + (otras.length > 1 ? "las Casas " + otras.join(" y ") : "la Casa " + otras[0]) + ":\n" + MAPA_OTRAS);
    if (cs.includes(3)) L.push("📍 Ubicación de la Casa 3:\n" + MAPA_CASA3);
    return text(from, L.join("\n\n"));
  }

  /* ---------- preguntas frecuentes (respuestas basadas en el reglamento de estadía) ---------- */
  const FAQ = [
    { id: "faq_normas", titulo: "Normas completas", desc: "Reglamento de estadía", re: /(normas|reglamento|reglas)/,
      r: "📖 Normas de estadía completas:\n" + NORMAS },
    { id: "faq_ubicacion", titulo: "Ubicación y playa", desc: "Dónde estamos y qué tan cerca está la playa", re: /(ubicaci|direccion|donde (queda|esta|estan)|como (llego|llegar|se llega)|mapa|eden rock|(distancia|cerca|lejos|metros|cuadras).{0,30}playa|playa.{0,30}(cerca|lejos|distancia|metros|cuadras))/,
      r: "📍 *Ubicación* (Atlántida, Canelones)\n🏖️ Estamos a 300 metros de la playa, a pasitos de la playa Eden Rock, la más linda.\n• Casa 3: " + MAPA_CASA3 + "\n• Casas 1, 2 y 4: " + MAPA_OTRAS },
    { id: "faq_checkin", titulo: "Check-in e ingreso", desc: "Horarios, llaves e instrucciones de acceso", re: /(check.?in|check.?out|a que hora|horario de (llegada|salida|entrada|ingreso)|hora de (llegada|salida|entrada|ingreso)|ingreso|llaves|como entro|instrucciones de acceso)/,
      r: "🕑 *Check-in y check-out*\n• Check-in: desde las 14:00 h.\n• Check-out: hasta las 10:00 h.\nSi necesitás otro horario, consultanos antes y lo coordinamos. Quedarse después del horario de salida sin autorización puede generar cargos adicionales.\n\n🔑 *Ingreso*\nUnos días antes de tu llegada te enviamos las instrucciones de acceso a la casa, siempre que la seña esté paga. Si el pago se hace al ingresar, coordinamos la entrega de las llaves contra el pago." },
    { id: "faq_mascotas", titulo: "Mascotas", desc: "Qué normas hay", re: /(mascota|perro|gato|perrito)/,
      r: "🐾 *Mascotas*\nSe acepta *una* mascota por unidad, avisando al reservar.\n• Tiene que traer su propia camita y recipientes de comida y agua.\n• No puede subirse a camas, colchones ni sillones.\n• Si deja pelos, olores o manchas que requieran limpieza especial, se cobra una multa de USD 100." },
    { id: "faq_equipamiento", titulo: "Equipamiento", desc: "Wifi, aire, cocina y parrillero", re: /(wifi|wi-fi|internet|\baire\b|climatizacion|calefaccion|cocina|heladera|microondas|tostadora|utensilios|vajilla|parrillero|parrilla|barbacoa|horno de le)/,
      r: "🏡 *Equipamiento*\n• Wifi de alta velocidad.\n• Aire acondicionado en todas las casas. Son casas modernas que aíslan muy bien la temperatura exterior.\n• Cocina equipada: cocina a gas, heladera, tostadora, microondas y todos los utensilios necesarios para cocinar.\n• Parrillero independiente en cada casa.\n• La Casa 3 además tiene barbacoa cerrada con horno de leña.\n\n❄️ Pedimos usar el aire con responsabilidad: en invierno entre 21 y 23 °C, en verano entre 21 y 24 °C, con puertas y ventanas cerradas." },
    { id: "faq_cancelaciones", titulo: "Cancelaciones y cambios", desc: "Reprogramación de la reserva", re: /(cancel|reprogram|reembols|devoluc|devuelven|no puedo viajar|imprevisto)/,
      r: "🔄 *Cancelaciones y cambios*\n• Avisanos con la mayor anticipación posible.\n• En casos de fuerza mayor se puede *reprogramar* la reserva, según disponibilidad.\n• La seña no se reembolsa, pero se ofrece la reprogramación.\nCualquier cambio de fechas o de cantidad de huéspedes se comunica y se autoriza antes." },
    { id: "faq_incluye", titulo: "Qué incluye", desc: "Ropa de cama, playa, carga eléctrica", re: /(que incluye|incluye|cargos? extra|costos? extra|gastos? extra|se cobra|cobran|ropa de cama|sabanas|toalla|sombrilla|sillas de playa|servicio de playa|carga (de )?(auto|vehiculo)|estacion de carga|auto electrico)/,
      r: "🛏️ *Qué incluye*\n• Ropa de cama.\n• ✅ Luz, agua, internet y limpieza *sin costo extra* (con uso razonable y respetando las normas de estadía). En otros alojamientos suelen cobrarse aparte 😉\n• 🏖️ Servicio de playa *gratis* en verano: hasta 4 sillas y una sombrilla por casa.\n🧴 Traé tus toallas personales.\n⚡ Estación de carga para autos eléctricos 🇺🇾🇦🇷: sirve para autos uruguayos y argentinos. 1,8 a 2,2 kW (carga lenta). En verano es gratuita; fuera de verano cuesta $400 UYU por carga completa. Se coordina con nosotros antes de la estadía." },
    { id: "faq_estacionamiento", titulo: "Estacionamiento", desc: "Dónde dejar el auto", re: /(estacionamiento|cochera|garage|parking|donde (dejo|estaciono))/,
      r: "🚗 *Estacionamiento*\nHay estacionamiento privado para los huéspedes y los vehículos informados. No se pueden bloquear accesos ni usar espacios de otras unidades. No nos hacemos responsables por objetos dejados dentro de los vehículos." },
    { id: "faq_ruidos", titulo: "Ruidos, visitas y fumar", desc: "Normas de convivencia", re: /(fiesta|evento|ruido|visita|fumar|cigarr|horario de descanso|silencio)/,
      r: "🤫 *Convivencia*\n• Horario de descanso: de 23:00 a 08:00 h.\n• No se permiten fiestas, eventos ni actividades comerciales. En Navidad y Fin de Año no hace falta coordinar con nosotros. Para un festejo excepcional (por ejemplo un cumpleaños con un par de invitados), coordiná antes con la administración indicando la cantidad de invitados.\n• Solo se alojan las personas declaradas en la reserva; las visitas requieren autorización previa, aunque no pernocten.\n• Se agradece fumar afuera de las viviendas." },
    { id: "faq_pago", titulo: "Seña y formas de pago", desc: "Cómo se confirma la reserva", re: /(sena|medios? de pago|formas? de pago|como (pago|abono)|transferencia|cuenta bancaria|tarjeta)/,
      r: "💳 *Seña y formas de pago*\nLa seña equivale al valor de *una noche*. Podés pagarla con:\n• Tarjeta de crédito vía Airbnb (el precio en Airbnb puede ser distinto al directo por la comisión de la plataforma).\n• Transferencia BROU.\n• Prex (Uruguay, Argentina y exterior).\n• Abitab o Redpagos.\nLa reserva queda confirmada al enviar el comprobante y la foto del documento del huésped principal. Para empezar, escribí *reservar*." },
  ];
  const FAQ_MENU = /^(preguntas( frecuentes)?|ayuda|info|informacion|menu de preguntas)$/;
  const responderFaq = async (to, f) => {
    await text(to, f.r);
    await buttons(to, "¿Te ayudo con algo más?", [["faq_menu", "Más preguntas"], ["consultar", "Consultar fechas"], ["humano", "Hablar con alguien"]]);
  };
  const menuFaq = (to) => list(to, "Estas son las consultas más frecuentes. ¿Sobre qué querés saber?", "Ver preguntas", FAQ.map(f => [f.id, f.titulo, f.desc]));

  /* ---------- conversación ---------- */
  // Cuando el cliente responde algo que no entendemos: explicamos qué hacer y repetimos la pregunta.
  // Si se traba dos veces seguidas en el mismo paso, ofrecemos hablar con una persona.
  const AYUDA = {
    fechas: "No pude entender las fechas 😅\nEscribilas así, con *día de entrada* y *día de salida*:\n• *3 al 12 de diciembre*\n• *03/12 al 12/12*\n(El día de salida es el día que se van.)",
    personas: "Necesito saber cuántas personas se alojarán 🙂\nTocá el botón *Elegir cantidad* y elegí un número de la lista, o escribí solo el número (por ejemplo: *4*). Contá adultos y niños.",
    menores: "Tocá el botón *Elegir cantidad* y elegí cuántos son menores o bebés (o *Ninguno* si son todos adultos). También podés escribir solo el número.",
    multi: "Tocá uno de los botones de abajo 👇: *Sí, seguir* para continuar con esas casas, o *Cambiar personas* si querés modificar la cantidad.",
    casa: "Para seguir, tocá el botón *Elegir casa* y elegí la que más te guste 🏡",
    fotos: "Tocá uno de los botones de abajo 👇 para ver las fotos o para seguir sin verlas.",
    mascota: "Tocá uno de los botones de abajo 👇 para decirme si viajás con mascota.",
    m_mas: "Tocá uno de los botones de abajo 👇 para continuar.",
    carga: "Tocá uno de los botones de abajo 👇 para decirme si necesitás cargar un auto eléctrico.",
    playa: "Tocá uno de los botones de abajo 👇 para decirme si querés el servicio de playa.",
    sillas: "Tocá el botón *Elegir sillas* y elegí cuántas necesitás.",
    precio: "Tocá uno de los botones de abajo 👇 para reservar o para consultar una duda.",
    pago: "Tocá el botón *Elegir forma de pago* y elegí cómo preferís pagar la seña.",
  };
  // Si el cliente escribe en vez de tocar un botón, intentamos entender qué quiso elegir.
  const NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
  function numeroDe(low) {
    const m = low.match(/\b(\d{1,2})\b/);
    if (m) return +m[1];
    const w = low.split(/\s+/).find(x => NUM[x] && x !== "un" && x !== "una" || x === "uno");
    return w ? NUM[w] : 0;
  }
  const SI = /^(si|sii+|sí|dale|ok|okey|oka|claro|por supuesto|obvio|bueno|de una|listo|perfecto|quiero|me interesa|mostrame|mostrarme|ver|vamos|adelante|seguir|sigamos|continuar)\b/;
  const NO = /^(no|nop|nope|ninguno|ninguna|nada|gracias no|ahora no|no gracias|sin)\b/;
  function interpretar(step, low, d, r) {
    if (!low) return "";
    if (d.sugerida && (step === "inicio" || step === "fechas" || step === "alternativas")) { if (SI.test(low)) return "fe_si"; if (NO.test(low)) return "fe_otras"; }
    switch (step) {
      case "fotos": return NO.test(low) ? "fotos_no" : (SI.test(low) || /foto|ver|mostr/.test(low)) ? "fotos_si" : "";
      case "mascota": case "m_mas":
        if (NO.test(low) || /sin mascota|no tengo|no llevo|no traigo/.test(low)) return "m_no";
        if (/(mas de una|varias|dos|tres|2|3)/.test(low)) return "m_mas";
        if (SI.test(low) || /(perro|perra|gato|gata|mascota|una)/.test(low)) return "m_una";
        return "";
      case "carga": return NO.test(low) ? "ev_no" : (SI.test(low) || /(auto|electric|cargar|carga|enchuf)/.test(low)) ? "ev_si" : "";
      case "playa": return NO.test(low) ? "pl_no" : (SI.test(low) || /(sillas|sombrilla|playa|incluir)/.test(low)) ? "pl_si" : "";
      case "sillas": { const n = numeroDe(low); return n >= 1 && n <= 4 ? "s_" + n : ""; }
      case "precio":
        if (/(duda|pregunta|consulta|consultar|hablar|persona)/.test(low)) return "duda";
        if (/(ahora no|despues|mas tarde|lo pienso|pensar|no gracias|^no\b)/.test(low)) return "ahora_no";
        if (SI.test(low) || /(reserv|confirm|avanz)/.test(low)) return "reservar";
        return "";
      case "pago":
        if (/(airbnb|air bnb|tarjeta|credito|visa|master)/.test(low)) return "pay_airbnb";
        if (/(brou|transfer|banco|cuenta|deposito)/.test(low)) return "pay_brou";
        if (/prex/.test(low)) return "pay_prex";
        if (/(abitab|redpagos|red pagos|cobranza|efectivo)/.test(low)) return "pay_abitab";
        return "";
      case "motivo":
        if (/(caro|precio|plata|costoso|presupuesto|barato|mucho)/.test(low)) return "mo_precio";
        if (/(fecha|otra semana|otro mes|otros dias|otras fechas)/.test(low)) return "mo_fechas";
        if (/(comparo|comparando|viendo|mirando|otras opciones|otros lugares)/.test(low)) return "mo_compara";
        if (/(todo bien|lo pienso|pensar|nada|ninguno|no gracias)/.test(low)) return "mo_ok";
        return "";
      case "multi": return SI.test(low) ? "mc_si" : "";
      case "menores": { if (/(ninguno|ninguna|todos adultos|adultos|no hay|no)$/.test(low) || NO.test(low)) return "mn_0"; const n = numeroDe(low); return n >= 1 && n < d.personas ? "mn_" + n : ""; }
      case "casa": {
        const mc = low.match(/^(?:la |el |casa |la casa |numero |n )?(\d)$/) || low.match(/\bcasa (?:numero |n )?(\d)\b/);
        const n = mc ? +mc[1] : 0;
        const c = (r.casas || []).find(x => x.libre && x.id === n);
        if (c) return "c_" + c.id;
        const por = (r.casas || []).find(x => x.libre && low.includes(norm(String(x.nombre || "")).replace(/^casa \d+\s*/, "")) && norm(String(x.nombre || "")).replace(/^casa \d+\s*/, "").length > 2);
        return por ? "c_" + por.id : "";
      }
    }
    return "";
  }
  async function reintento(to, s) {
    s.errPaso = s.errPaso === s.step ? (s.errN || 0) : 0;
    s.errN = s.errPaso + 1; s.errPaso = s.step;
    // Una sola cosa por vez: en fechas la ayuda ya es la pregunta; en los demás pasos se repite solo la pregunta.
    if (s.step === "fechas") await text(to, AYUDA.fechas);
    else await preguntar(to, s);
    if (s.errN >= 2) await buttons(to, "Si preferís, te atiende una persona del equipo 🙌", [["humano", "Hablar con alguien"], ["reiniciar", "Empezar de nuevo"]]);
  }

  async function preguntar(to, s) {
    const d = s.d, r = d.r || {};
    switch (s.step) {
      case "fechas":
        return text(to, "📅 ¿Para qué fechas buscás?\nEscribime el *día que llegan* y el *día que se van*, por ejemplo:\n• *3 al 12 de diciembre*\n• *03/12 al 12/12*");
      case "personas":
        return list(to, "👥 Elegiste *" + (d.casaNombre || "la casa") + "*. ¿Cuántas personas se van a alojar? (contá adultos y niños)\nTocá el botón de abajo y elegí un número, o escribilo.", "Elegir cantidad",
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ["p_" + n, n + (n === 1 ? " persona" : " personas")]));
      case "menores":
        return list(to, "Las casas están pensadas para *4 personas* 🏡. Para ver cómo acomodarlos: de las " + d.personas + " personas, ¿cuántos son *menores o bebés*?", "Elegir cantidad",
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => n < d.personas).map(n => ["mn_" + n, n === 0 ? "Ninguno, todos adultos" : n + (n === 1 ? " menor/bebé" : " menores/bebés")]));
      case "multi":
        return buttons(to, d.multiMsg, [["mc_si", "Sí, seguir"], ["humano", "Hablar con alguien"], ["reiniciar", "Cambiar personas"]]);
      case "casa": {
        const libres = (r.casas || []).filter(c => c.libre && c.entraLaGente);
        return list(to, "¡Buenas noticias! Para " + fmt(d.entrada) + " al " + fmt(d.salida) + " hay " + (libres.length === 1 ? "1 casa libre" : libres.length + " casas libres") + ". ¿Cuál querés ver?",
          "Elegir casa", libres.map(c => ["c_" + c.id, c.nombre, "Hasta 4 personas" + (c.dormitorios ? " · " + c.dormitorios + " dorm." : "")]));
      }
      case "fotos":
        return buttons(to, "¿Querés ver las fotos y comodidades de " + d.casaNombre + "?", [["fotos_si", "Sí, mostrame"], ["fotos_no", "Ahora no"]]);
      case "mascota":
        return buttons(to, "¿Venís con mascota? 🐾 (se acepta una sola)", [["m_no", "No"], ["m_una", "Sí, una"], ["m_mas", "Más de una"]]);
      case "m_mas":
        return buttons(to, "Solo aceptamos *una* mascota por unidad. ¿Cómo seguimos?", [["m_ok", "Vengo con una"], ["humano", "Hablar con alguien"]]);
      case "carga":
        return buttons(to, "⚡ Tenemos *estación de carga* para autos eléctricos 🔌 Sirve para autos *uruguayos* 🇺🇾 y *argentinos* 🇦🇷. ¿La vas a usar?", [["ev_si", "Sí, voy a usarla"], ["ev_no", "No, gracias"]]);
      case "playa":
        return buttons(to, "🏖️ En verano el *servicio de playa es gratis* 🎁: hasta 4 sillas y una sombrilla por casa. ¿Lo querés incluir?", [["pl_si", "Sí"], ["pl_no", "No"]]);
      case "sillas":
        return list(to, "¿Cuántas sillas necesitás?", "Elegir sillas", [1, 2, 3, 4].map(n => ["s_" + n, n + (n === 1 ? " silla" : " sillas")]));
      case "precio": {
        const L = ["✅ *Resumen*", d.casaNombre + " · " + fmt(d.entrada) + " al " + fmt(d.salida) + " (" + r.noches + " noches) · " + d.personas + " personas"];
        const K = d.multi > 1 ? d.multi : 1;
        if (r.precioTotal) L.push("💰 Total: *USD " + (r.precioTotal.usd * K) + "*" + (K > 1 ? " por las " + K + " casas (USD " + r.precioTotal.usd + " cada una)" : ""));
        else L.push("💰 El precio para esas fechas te lo confirmamos enseguida.");
        if (d.playa === "si") L.push("🏖️ Servicio de playa gratis (" + d.sillas + " sillas y sombrilla).");
        if (d.carga === "si") L.push(r.enTemporada ? "⚡ Carga eléctrica: gratuita en verano." : "⚡ Carga eléctrica: $400 UYU por carga completa, aparte.");
        L.push("✅ *Sin cargos extra*: luz, agua, internet y limpieza incluidos (respetando las normas de estadía). En otros alojamientos suelen cobrarse aparte 😉");
        L.push("\n¿Querés reservar ahora?");
        return buttons(to, L.join("\n"), [["reservar", "Reservar ahora"], ["duda", "Tengo una duda"], ["ahora_no", "Ahora no"]]);
      }
      case "motivo":
        return list(to, "¡Gracias por consultar! 🙌 Para mejorar, ¿nos contás qué pasó? (es opcional)", "Contanos", [
          ["mo_precio", "💰 Me parece caro"], ["mo_fechas", "📅 Busco otras fechas"], ["mo_compara", "🤔 Sigo comparando"], ["mo_ok", "👍 Todo bien, lo pienso"]]);
      case "pago": {
        const se = r.sena, K = d.multi > 1 ? d.multi : 1;
        return list(to, "Para confirmar la reserva solicitamos seña del valor de una noche" + (K > 1 ? " por casa" : "") + (se ? ": *USD " + (se.usd * K) + "*" : "") + ".\n\n¿Cómo preferís pagarla?", "Elegir forma de pago", [
          ["pay_airbnb", "Tarjeta (Airbnb)", "Tarjeta de crédito vía Airbnb"],
          ["pay_brou", "Transferencia BROU", "Cuenta en pesos o dólares"],
          ["pay_prex", "Prex", "Uruguay, Argentina y exterior"],
          ["pay_abitab", "Abitab o Redpagos", "Giro por Red de Cobranzas"],
        ]);
      }
      default:
        return text(to, "Escribí *hola* para empezar. 🙂");
    }
  }

  async function calcular(to, s) {
    const d = s.d;
    const r = await disp(d.entrada, d.salida, d.personas);
    if (r.error) { s.step = "fechas"; await text(to, r.error); return preguntar(to, s); }
    d.r = { noches: r.noches, enTemporada: r.enTemporada, precioTotal: r.precioTotal, sena: r.sena, casas: r.casas, minimo: r.minimoNoches };
    if (!r.cumpleMinimo) {
      s.step = "fechas";
      await text(to, "Para esas fechas la estadía mínima es de *" + r.minimoNoches + " noches*. ¿Querés probar con otras fechas?");
      return preguntar(to, s);
    }
    const libres = r.casas.filter(c => c.libre && c.entraLaGente);
    if (libres.length) { s.step = "casa"; return preguntar(to, s); }
    d.alts = r.alternativas || [];
    if (d.alts.length) {
      s.step = "alternativas";
      const rows = d.alts.map((a, i) => ["a_" + i, fmt(a.entrada) + " al " + fmt(a.salida), a.casasLibres.join(", ")]);
      rows.push(["otras", "Probar otras fechas"], ["humano", "Hablar con alguien"]);
      return list(to, "Para esas fechas no tenemos casas libres 😕. Pero estas fechas cercanas sí tienen lugar:", "Ver fechas", rows);
    }
    s.step = "fechas";
    await text(to, "Para esas fechas no tenemos disponibilidad 😕. Probá con otras fechas o escribí *hablar con alguien*.");
    return preguntar(to, s);
  }

  async function derivar(to, s) {
    s.step = "humano";
    await text(to, "Perfecto, te paso con una persona del equipo. Te escribe a la brevedad. 🙌");
    await avisarDueno("🙋 Un cliente pidió hablar con una persona\n" + resumen(s, to), "https://wa.me/" + to, "Pidió hablar con vos");
    addLead({ tipo: "humano", cliente: to, d: s.d });
  }

  /* ---------- registro de reservas que cargás vos + avisos diarios ---------- */
  const RES_FILE = path.join(DATA_DIR, "wa-reservas.json");
  const leerRes = () => { try { return JSON.parse(fs.readFileSync(RES_FILE, "utf-8")); } catch (e) { return []; } };
  const guardarRes = a => { try { fs.writeFileSync(RES_FILE, JSON.stringify(a, null, 2)); } catch (e) { console.error("[wa] no se pudo guardar reservas", e.message); } };
  const hoyUY = () => new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10); // Uruguay = UTC-3
  const horaUY = () => new Date(Date.now() - 3 * 3600 * 1000).getUTCHours();

  // Una sola fecha: 3/2/27, 03-02-2027, "3 de febrero 2027", "sábado 3 feb". Sin año: la próxima que venga.
  function parseUna(raw) {
    const t = norm(String(raw || "")), hoy = hoyUY(), yHoy = +hoy.slice(0, 4);
    let d, m, y = null, x = t.match(/(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?/);
    if (x) { d = +x[1]; m = +x[2]; y = x[3] ? +x[3] : null; }
    else {
      x = t.match(new RegExp("(\\d{1,2})(?:\\s*de)?\\s*(" + MON + ")(?:\\s*(?:de|del)?\\s*(\\d{2,4}))?"));
      if (!x) return null;
      d = +x[1]; m = MESES[x[2]]; y = x[3] ? +x[3] : null;
    }
    if (y && y < 100) y += 2000;
    let ya = y || yHoy;
    if (!valid(ya, m, d)) return null;
    let k = key(ya, m, d);
    if (!y && k < hoy) { ya++; if (!valid(ya, m, d)) return null; k = key(ya, m, d); }
    return k;
  }
  function telUY(raw) {
    let n = String(raw || "").replace(/\D/g, "");
    if (!n) return "";
    if (n.startsWith("00")) n = n.slice(2);
    if (n.startsWith("0")) n = n.slice(1);
    if (n.length === 8 && n.startsWith("9")) n = "598" + n;
    return n;
  }
  const linea = (t, etiqueta) => { const m = String(t).match(new RegExp("^[^\\n]*?" + etiqueta + "[^\\S\\n]*:[^\\S\\n]*([^\\n]*)", "im")); return m ? m[1].trim() : ""; };

  // Lo que escribís vos al bot: la confirmación pegada + "Cliente: nombre teléfono"
  async function handleDueno(txt) {
    const low = norm(txt);
    const enviar = m => text(OWNER, m);
    if (/^\/?bot\s+\S+/.test(low)) {
      const n = telUY(txt.replace(/^\/?bot/i, ""));
      if (n) { sessions[n] = { step: "inicio", d: {}, ts: Date.now() }; save(); return enviar("🤖 Listo: el asistente vuelve a atender a +" + n + "."); }
    }
    if (/^\/?(reservas|proximas|agenda)$/.test(low)) {
      const hoy = hoyUY(), a = leerRes().filter(r => r.salida >= hoy).sort((x, y) => x.entrada.localeCompare(y.entrada)).slice(0, 12);
      if (!a.length) return enviar("No tengo reservas próximas registradas.");
      return enviar("📋 *Próximas reservas*\n" + a.map(r => "• " + fmt(r.entrada) + " → " + fmt(r.salida) + " · Casa " + r.casas.join("+") + " · " + (r.cliente || "s/nombre") + (r.total ? " · " + r.total : "")).join("\n"));
    }
    if (/detalles de la reserva/.test(low)) return registrarReserva(txt, enviar);
    return enviar("👋 Hola. Para *registrar una reserva*, pegá acá los detalles que le mandaste al cliente y agregá una línea:\n*Cliente: Nombre 099123456*\n\nOtros comandos:\n• *reservas* → próximas reservas\n• *bot 099123456* → el asistente vuelve a atender a ese cliente");
  }
  async function registrarReserva(txt, enviar, opts) {
    const casaTxt = linea(txt, "casas?"), entTxt = linea(txt, "entrada"), salTxt = linea(txt, "salida"), total = linea(txt, "total").replace(/\s*\(.*$/, "");
    const cli = linea(txt, "cliente");
    const casas = [...new Set((casaTxt.match(/\d/g) || []).map(Number))].filter(n => n >= 1 && n <= 4);
    const entrada = parseUna(entTxt.split(/[–—]| - /)[0]), salida = parseUna(salTxt.split(/[–—]| - /)[0]);
    const tel = telUY(cli.replace(/[^\d+()\s-]/g, " ").trim().match(/[\d+][\d\s()-]{6,}/) ? cli.match(/[\d+][\d\s()-]{6,}/)[0] : "");
    const nombre = cli.replace(/[\d+()-]{1,}[\d\s()-]*/g, "").replace(/\s+/g, " ").trim();
    const faltan = [];
    if (!casas.length) faltan.push("la *casa* (ej. 🏠 Casa: 2)");
    if (!entrada) faltan.push("la *fecha de entrada* (ej. 📅 Entrada: 3/2/2027)");
    if (!salida) faltan.push("la *fecha de salida*");
    if (entrada && salida && salida <= entrada) faltan.push("fechas válidas (la salida es anterior a la entrada)");
    if (!cli) faltan.push("la línea *Cliente: Nombre 099123456*");
    else if (!tel) faltan.push("el *teléfono* del cliente en esa línea");
    if (faltan.length) return enviar("⚠️ No registré nada. Me falta entender:\n• " + faltan.join("\n• ") + "\n\nCorregilo y mandámelo de nuevo.");
    // ¿ya estaba?
    const arr = leerRes();
    const dup = arr.find(r => r.telefono === tel && r.entrada === entrada && r.salida === salida);
    // ¿hay choque con otra reserva?
    let aviso = "";
    try {
      const r2 = await disp(entrada, salida, 0);
      const ocup = casas.filter(id => { const c = (r2.casas || []).find(x => x.id === id); return c && !c.libre; });
      if (ocup.length && !dup) aviso = "\n⚠️ Ojo: Casa " + ocup.join(" y ") + " ya figuraba ocupada en esas fechas (puede ser que ya la hubieras bloqueado). Revisá que no se superponga con otra reserva.";
    } catch (e) {}
    const reg = { id: dup ? dup.id : Date.now().toString(36), casas, entrada, salida, total, cliente: nombre || tel, telefono: tel, origen: "cargada por el dueño", creada: dup ? dup.creada : new Date().toISOString() };
    const pendiente = !!(opts && opts.sinBloquear); if (pendiente) reg.pendiente = true;
    if (dup) arr[arr.indexOf(dup)] = reg; else arr.push(reg);
    guardarRes(arr);
    if (!pendiente) { try { casas.forEach(id => bloquearFechas(id, entrada, salida)); } catch (e) { aviso += "\n⚠️ No pude bloquear las fechas automáticamente."; } }
    const noches = Math.round((new Date(salida) - new Date(entrada)) / 86400000);
    return enviar((dup ? "♻️ Ya la tenía: la actualicé." : "✅ *Reserva registrada*") + "\n🏠 Casa " + casas.join(" y ") + "\n📅 " + fmtLargo(entrada) + " → " + fmtLargo(salida) + " (" + noches + " noches)" + (total ? "\n💰 " + total : "") + "\n👤 " + reg.cliente + " (+" + tel + ")" + (pendiente ? "\n\n⏳ *Pendiente de seña*: todavía NO bloqueé las fechas. Cuando recibas la seña, tocá «Recibí la seña» en /registrar." : "\n\nFechas bloqueadas. Te aviso la mañana de la llegada y de la salida. 🔔") + aviso);
  }
  function resumenDelDia(forzar) {
    const hoy = hoyUY(), man = dia(hoy, 1), res = leerRes().filter(r => !r.pendiente), pend = leerRes().filter(r => r.pendiente && r.salida >= hoy);
    const wa = r => "https://wa.me/" + r.telefono;
    const lin = r => "• " + r.cliente + " (Casa " + r.casas.join("+") + ")" + (r.total ? " · " + r.total : "") + "\n  " + wa(r);
    const llegan = res.filter(r => r.entrada === hoy), van = res.filter(r => r.salida === hoy), manana = res.filter(r => r.entrada === man);
    let leads = []; try { leads = JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8")); } catch (e) {}
    const desde = Date.now() - 24 * 3600 * 1000, ult = leads.filter(l => Date.parse(l.fecha) >= desde);
    const q = t => new Set(ult.filter(l => l.tipo === t).map(l => l.cliente)).size;
    const L = [];
    if (llegan.length) L.push("🟢 *Hoy llegan*", ...llegan.map(lin));
    if (van.length) L.push("🔴 *Hoy se van*", ...van.map(lin));
    if (pend.length) L.push("⏳ *Pendientes de seña (fechas sin bloquear)*", ...pend.map(r => lin(r) + "\n  " + fmt(r.entrada) + " al " + fmt(r.salida)));
    if (manana.length) L.push("🕑 *Mañana llegan*", ...manana.map(lin));
    const a = q("reservar"), b = q("humano"), c = q("documentacion");
    if (a || b || c) L.push("📊 Últimas 24 h: " + a + " quisieron reservar, " + c + " mandaron documentación, " + b + " pidieron hablar con vos.");
    const mot = {}; ult.filter(l => l.tipo === "no_reserva").forEach(l => { mot[l.cliente] = String(l.motivo || "").replace(/^otro:.*/, "otro motivo"); });
    const nm = Object.values(mot);
    if (nm.length) { const cnt = {}; nm.forEach(m => { cnt[m] = (cnt[m] || 0) + 1; }); L.push("🙋 No reservaron (últimas 24 h): " + Object.keys(cnt).map(k => cnt[k] + " " + k).join(", ") + "."); }
    if (!L.length) return forzar ? "Sin movimientos hoy: no hay llegadas ni salidas, ni consultas nuevas." : "";
    return L.join("\n");
  }
  async function enviarResumen(forzar) {
    const m = resumenDelDia(forzar);
    if (!m) return false;
    await notificar("Casitas: resumen de hoy", m);
    return true;
  }
  const RES_DIA_FILE = path.join(DATA_DIR, "wa-resumen-dia.txt");
  /* ---------- instrucciones de acceso: mensaje listo para enviar con un toque ---------- */
  // Los datos privados (claves, wifi, videos) viven en la variable de Render WA_ACCESO (JSON), nunca en el código.
  let ACCESO = {};
  try { ACCESO = JSON.parse(process.env.WA_ACCESO || "{}"); } catch (e) { console.error("[wa] WA_ACCESO no es un JSON válido"); }
  const CLAVES_ANTES = String(process.env.WA_CLAVES_ANTES || "").toLowerCase() === "si";
  const DIAS_SEM = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MESES_L = ["", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const fechaLinda = k => { const [y, m, d] = k.split("-").map(Number); return DIAS_SEM[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] + " " + d + " de " + MESES_L[m]; };
  const primerNombre = c => { const n = String(c || "").trim(); return !n || n.startsWith("+") || /^\d/.test(n) ? "" : n.split(/\s+/)[0]; };
  const ALARMA = {
    ctrl12: "🔔 *Alarma*\n• *Para entrar:* frente a la puerta principal, presioná *una vez* el botón del medio del control. Cuando la *luz roja* junto a la puerta se apague, la alarma está desactivada y ya podés ingresar.\n• *Al salir:* cerrá todas las aberturas y la puerta principal, presioná *una vez* el botón del medio y fijate que se *encienda la luz roja* junto a la puerta.",
    casa3: "🔔 *Alarma*\n• *Para entrar:* presioná *una vez* el botón del medio del control (candado abierto 🔓). Vas a escuchar un sonido como de *pajarito* dentro de la casa: la alarma quedó desactivada.\n• *Al salir:* cerrá todas las aberturas y presioná el botón de arriba del control (candado cerrado 🔒). Vas a escuchar un *doble chiflido de pajarito*: alarma activada.",
    casa4: "🔔 *Alarma*\n• *Para entrar:* al abrir la puerta principal tenés *20 segundos* para ingresar la clave en el tablero (arriba del sillón, del lado izquierdo mirando de frente; levantá la tapita). Vas a escuchar un conteo bien notorio. Ingresá solo la clave y listo.\n• *Al salir:* cerrá puertas y aberturas, ingresá la clave en el tablero y tenés *20 segundos* para salir y trancar la puerta principal.",
  };
  const CASA4_ORDEN = "🚪 *Para entrar, en este orden:*\n1️⃣ El *portón corredizo* está abierto: corrélo hacia el costado, de izquierda a derecha.\n2️⃣ Andá a la *barbacoa*: debajo del parrillero está la *caja de seguridad* donde colocás el código para sacar el juego de llaves.\n3️⃣ Con las llaves abrí la *puerta principal* y desactivá la alarma (20 segundos).\n(Hay llaves de la reja de la puerta ventana lateral, del portón corredizo, de la puerta ventana lateral —solo si hace falta— y de habitaciones y baño.)";
  const CASA3_ORDEN = "🚪 *Para entrar, en este orden:*\n1️⃣ Sacá todo lo que hay en la *caja de seguridad*.\n2️⃣ Abrí el *portón chico* de enfrente con su llave.\n3️⃣ *Desactivá la alarma* (botón del medio del control, candado abierto 🔓).\n4️⃣ Abrí la *puerta principal* con la llave *azul*.\n5️⃣ El *control del portón del coche* está *dentro de la casa, sobre la mesa principal*.\n6️⃣ ¡Disfrutá tu estadía! 🌴\n🎞️ Te envío también un video corto con estos pasos 👇";
  const CASA3_CAJA = "📦 *En la caja de seguridad vas a encontrar:*\n• Llave de la *puerta principal* (la *azul*)\n• *Control de la alarma*\n• Llave de la *barbacoa*\n• Llave del *portón chico* de enfrente\n(El control del portón del coche *no* está en la caja: lo encontrás dentro de la casa, sobre la mesa principal.)";
  /* ---------- videos: privados por reserva (casas) y públicos (guía general) ---------- */
  // Videos de acceso: carpeta videos-privados/casa1, casa2, casa3, casa4 (NO se sirve como archivos del sitio).
  // Cada reserva recibe un link firmado que solo funciona para su casa y hasta el día siguiente al check-out.
  const VID_DIR = path.join(__dirname, "videos-privados");
  const GUIA_DIR = path.join(__dirname, "public", "guia");
  const GUIA = [["aberturas.mp4", "Cómo abrir y cerrar ventanas y puertas corredizas"], ["normas.mp4", "Normas de estadía (lo más importante)"], ["playa-carga.mp4", "Servicio de playa y carga de autos eléctricos"]];
  const tituloVideo = f => { const s = f.replace(/\.[^.]+$/, "").replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ").trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Video"; };
  const videosCasa = id => { try { return fs.readdirSync(path.join(VID_DIR, "casa" + id)).filter(f => /\.(mp4|mov|m4v)$/i.test(f)).sort(); } catch (e) { return []; } };
  const firmaVid = (rid, casa, f) => crypto.createHmac("sha256", VERIFY || "sin-clave").update("video:" + rid + ":" + casa + ":" + f).digest("hex").slice(0, 24);
  const urlVideo = (r, casa, f) => SITE + "/v/" + casa + "/" + encodeURIComponent(f) + "?r=" + r.id + "&k=" + firmaVid(r.id, casa, f);
  const videosSalida = id => { try { return fs.readdirSync(path.join(VID_DIR, "casa" + id, "salida")).filter(f => /\.(mp4|mov|m4v)$/i.test(f)).sort(); } catch (e) { return []; } };
  const urlSalida = (r, casa, f) => SITE + "/s/" + casa + "/" + encodeURIComponent(f) + "?r=" + r.id + "&k=" + firmaVid(r.id, "s" + casa, f);
  const guiaTexto = () => { const L = GUIA.filter(([f]) => fs.existsSync(path.join(GUIA_DIR, f))).map(([f, t]) => "• " + t + ":\n" + SITE + "/guia/" + f); return L.length ? "🎬 *Videos útiles para tu estadía*\n" + L.join("\n") : ""; };
  function bloqueCasa(id, tipo, conClaves, r) {
    const a = ACCESO[String(id)] || {}, L = [];
    const claveAlarma = a.alarma ? "\n🔐 *Clave de alarma:* " + a.alarma : "";
    if (tipo === "A") {
      const vids = r && r.id ? videosCasa(id) : [];
      const vid = envT("WA_VIDEO_CASA" + id) || a.video;
      if (vids.length) L.push("🎥 *Cómo acceder a la casa* (mirá " + (vids.length > 1 ? "estos videos" : "este video") + " antes de llegar):\n" + vids.map(f => (vids.length > 1 ? "• " + tituloVideo(f) + ":\n" : "") + urlVideo(r, id, f)).join("\n"));
      else L.push(vid ? "🎥 *Cómo acceder a la casa* (mirá este video):\n" + vid : "🎥 *Cómo acceder a la casa:* a continuación te envío un video 👇");
      if (id === 3) L.push(CASA3_ORDEN, CASA3_CAJA);
      if (id === 4) L.push(CASA4_ORDEN);
      L.push(id === 3 ? ALARMA.casa3 : id === 4 ? ALARMA.casa4 : ALARMA.ctrl12);
      if (conClaves) L.push(accesoClaves(id, a));
    } else L.push(accesoClaves(id, a));
    return L.filter(Boolean).join("\n\n");
  }
  function accesoClaves(id, a) {
    const L = [];
    if (id === 1 || id === 2) { if (a.candado) L.push("🔑 *Portón lateral:* candado con código *" + a.candado + "*"); }
    else if (a.caja) L.push("🔑 *Caja de seguridad* (llaves): código *" + a.caja + "*");
    if (a.alarma) L.push("🔐 *Clave de alarma:* *" + a.alarma + "*");
    return L.join("\n");
  }
  function mensajeAcceso(r, tipo) {
    const nombre = primerNombre(r.cliente), casas = r.casas || [];
    if (!casas.some(id => ACCESO[String(id)])) return "";
    const wifi = ACCESO.wifi && ACCESO.wifi.clave ? "📶 *Wifi*\nUsuario: *" + ACCESO.wifi.usuario + "*\nContraseña: *" + ACCESO.wifi.clave + "*" : "";
    const porCasa = casas.map(id => (casas.length > 1 ? "🏠 *Casa " + id + "*\n" : "") + bloqueCasa(id, tipo, tipo === "A" && CLAVES_ANTES, r)).join("\n\n");
    const seg = "⚠️ *Importante:* antes de entrar a la casa desactivá la alarma. *Cada vez que salgas, aunque sea por un rato, activala* para cuidar tus pertenencias y las nuestras.";
    if (tipo === "A") {
      return ["¡Hola" + (nombre ? " " + nombre : "") + "! 👋 Tu llegada a *Casitas Atlántida* es el *" + fechaLinda(r.entrada) + "* 🏡", "Te dejo todo lo que necesitás para ingresar sin problemas:", porCasa, wifi, seg, guiaTexto(),
        "🕑 Check-in desde las 14:00 h.", (CLAVES_ANTES ? "" : "🔑 El día de tu llegada te envío por acá los códigos de acceso."), "¡Cualquier duda me escribís! 🌴"].filter(Boolean).join("\n\n");
    }
    return ["¡Hola" + (nombre ? " " + nombre : "") + "! 🎉 Hoy es el día: ¡bienvenidos a *Casitas Atlántida*! 🏖️", "Estos son los códigos de acceso:", porCasa, seg, "¡Que disfruten la estadía! Cualquier cosa me escribís por acá. 🌴"].filter(Boolean).join("\n\n");
  }
  const firmaEnv = (id, t) => crypto.createHmac("sha256", VERIFY || "sin-clave").update("enviar:" + id + ":" + t).digest("hex").slice(0, 24);
  const urlEnviar = (id, t) => SITE + "/wa-enviar?r=" + id + "&t=" + t + "&k=" + firmaEnv(id, t);
  // Si no hay link de video cargado, el video lo adjuntás vos a mano después del mensaje: el aviso te lo recuerda
  const videoManual = r => { const f = (r.casas || []).filter(id => !(envT("WA_VIDEO_CASA" + id) || (ACCESO[String(id)] || {}).video || videosCasa(id).length)); return (f.length ? "\n🎥 Después adjuntá el video de la Casa " + f.join(" y de la Casa ") + "." : "") + ((r.casas || []).includes(3) && !videosCasa(3).length ? "\n🎞️ Casa 3: adjuntá también el video corto «Cómo acceder» (paso a paso)." : ""); };
  // Avisa 3 días antes de la llegada. Si la reserva se cargó con menos de 3 días de anticipación, avisa igual (una sola vez).
  async function recordatoriosAcceso() {
    const hoy = hoyUY(), en3 = dia(hoy, 3), res = leerRes();
    let cambio = false;
    for (const r of res) {
      if (!r.telefono || !r.entrada || r.pendiente) continue;
      if (r.entrada >= hoy && r.entrada <= en3 && !r.avisoA && mensajeAcceso(r, "A")) {
        const falta = r.entrada === hoy ? "HOY" : r.entrada === dia(hoy, 1) ? "mañana" : "en " + (r.entrada === en3 ? 3 : 2) + " días";
        await notificar("Instrucciones de acceso: llega " + falta, "Llega " + falta + " " + (r.cliente || r.telefono) + " (Casa " + r.casas.join("+") + "). Tocá para abrir WhatsApp con el mensaje listo y apretá Enviar." + videoManual(r), urlEnviar(r.id, "A"));
        r.avisoA = true; cambio = true;
      }
      if (r.entrada === hoy && !CLAVES_ANTES && !r.avisoB && mensajeAcceso(r, "B")) {
        await notificar("Códigos de acceso: llegan hoy", "Hoy llega " + (r.cliente || r.telefono) + " (Casa " + r.casas.join("+") + "). Tocá para enviarle los códigos de acceso.", urlEnviar(r.id, "B"));
        r.avisoB = true; cambio = true;
      }
    }
    if (cambio) guardarRes(res);
  }

  /* ---------- salida: instrucciones de check-out la noche anterior + oferta de noches extra ---------- */
  // Cuántas noches seguidas (hasta 3) están libres justo después de la salida, en todas las casas de la reserva
  async function extraSalida(r) {
    const casas = r.casas || []; let n = 0, tabla = 0;
    for (let i = 1; i <= 3 && casas.length; i++) {
      let j; try { j = await disp(r.salida, dia(r.salida, i), 0); } catch (e) { break; }
      if (!casas.every(id => { const c = (j.casas || []).find(x => Number(x.id) === Number(id)); return !!(c && c.libre); })) break;
      n = i; tabla = j.precioTotal ? j.precioTotal.usd : 0;
    }
    // Precio sugerido por noche y por casa: lo menor entre lo que pagaron y la tabla de esa fecha, menos USD 20; piso USD 100 y nunca más que la tabla
    const u = totalUSDde(r), nn = nochesEntre(r.entrada, r.salida);
    const pagada = u && nn > 0 && casas.length ? u / nn / casas.length : 0, tablaN = n && tabla ? tabla / n : 0, ref = [pagada, tablaN].filter(x => x > 0);
    let noche = 0;
    if (n && ref.length) { noche = Math.max(100, Math.round(Math.min.apply(null, ref) - 20)); if (tablaN) noche = Math.min(noche, Math.round(tablaN)); }
    return { n, noche, usd: noche * n * casas.length, pagada: Math.round(pagada) };
  }
  const SAL_T = {
    es: { dias: DIAS_SEM, meses: MESES_L, fecha: (d, n, m) => d + " " + n + " de " + m, huesped: "Huésped", casa: "Casa", y: " y ", noche: "buenas noches! 🌙",
      saludo: "Esperamos que estén disfrutando de su última noche y que hayan tenido una hermosa estadía!", rec: "*Les recordamos que mañana hasta 10 AM es el check-out.*",
      pedir: "Al momento de retirarse, les pedimos por favor:", luces: "✅ Apagar todas las luces.", calefon: "✅ Desenchufar el calefón.", ventanas: "✅ Cerrar todas las ventanas y bajar las cortinas.",
      basura: "✅ Sacar la basura.", ropa: "✅ En lo posible, dejar juntas en un solo lugar la ropa de cama y la toalla de mano.", antes: "✅ Antes de salir: cerrar la puerta principal, activar la alarma y dejar ",
      llaves: "las llaves", llavesP: "dentro del bloque en el parrillero del patio trasero", llavesC: "en la cajita de seguridad", porton: "✅ Dejar el control del portón corredizo dentro de la casa, arriba de la mesa principal.", llavesC3: "en la cajita de seguridad, junto con el control de la alarma",
      quedar1: "una noche más", quedarN: n => n + " noches más", ofrece: "🌴 ¿Les gustaría *quedarse ", disp1: "*? Tenemos disponible la noche del ", dispN: "*? Tenemos disponible hasta el ",
      por: " por *USD ", tot: " en total*", cierreOf: ". Si les interesa, avísenme por acá y se las reservo. 😊", gracias: "Muchas gracias por su colaboración.", fin: "¡Será un gusto recibirlos nuevamente! 🌴✨" },
    en: { dias: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], meses: ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      fecha: (d, n, m) => d + ", " + m + " " + n, huesped: "Guest", casa: "House", y: " and ", noche: "good evening! 🌙",
      saludo: "We hope you're enjoying your last night and that you had a wonderful stay!", rec: "*Just a reminder: check-out is tomorrow by 10 AM.*",
      pedir: "When you leave, we kindly ask you to:", luces: "✅ Turn off all the lights.", calefon: "✅ Unplug the water heater.", ventanas: "✅ Close all the windows and lower the blinds.",
      basura: "✅ Take out the trash.", ropa: "✅ If possible, leave the bed linen and the hand towel together in one place.", antes: "✅ Before leaving: close the main door, activate the alarm and leave ",
      llaves: "the keys", llavesP: "inside the block at the barbecue in the back patio", llavesC: "in the lockbox", porton: "✅ Leave the sliding gate remote control inside the house, on the main table.", llavesC3: "in the lockbox, together with the alarm remote control",
      quedar1: "one more night", quedarN: n => n + " more nights", ofrece: "🌴 Would you like to *stay ", disp1: "*? We have availability for the night of ", dispN: "*? We have availability until ",
      por: " for *USD ", tot: " in total*", cierreOf: ". If you're interested, let us know here and we'll book it for you. 😊", gracias: "Thank you very much for your cooperation.", fin: "We'll be happy to welcome you again! 🌴✨" },
    pt: { dias: ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"], meses: ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
      fecha: (d, n, m) => d + ", " + n + " de " + m, huesped: "Hóspede", casa: "Casa", y: " e ", noche: "boa noite! 🌙",
      saludo: "Esperamos que estejam aproveitando a última noite e que tenham tido uma linda estadia!", rec: "*Lembramos que amanhã o check-out é até as 10h.*",
      pedir: "Na hora de sair, pedimos por favor:", luces: "✅ Apagar todas as luzes.", calefon: "✅ Tirar da tomada o aquecedor de água.", ventanas: "✅ Fechar todas as janelas e baixar as cortinas.",
      basura: "✅ Levar o lixo para fora.", ropa: "✅ Se possível, deixar a roupa de cama e a toalha de mão juntas em um só lugar.", antes: "✅ Antes de sair: fechar a porta principal, ativar o alarme e deixar ",
      llaves: "as chaves", llavesP: "dentro do bloco na churrasqueira do pátio dos fundos", llavesC: "na caixinha de segurança", porton: "✅ Deixar o controle do portão de correr dentro da casa, em cima da mesa principal.", llavesC3: "na caixinha de segurança, junto com o controle do alarme",
      quedar1: "mais uma noite", quedarN: n => "mais " + n + " noites", ofrece: "🌴 Gostariam de *ficar ", disp1: "*? Temos disponível a noite de ", dispN: "*? Temos disponível até ",
      por: " por *USD ", tot: " no total*", cierreOf: ". Se tiverem interesse, nos avisem por aqui e reservamos para vocês. 😊", gracias: "Muito obrigado pela colaboração.", fin: "Será um prazer recebê-los novamente! 🌴✨" },
  };
  function videoSalidaTxt(r, idi) {
    if (!r || !r.id) return "";
    const L = [];
    for (const id of (r.casas || [])) { const v = videosSalida(id)[0]; if (v) L.push(((r.casas || []).length > 1 ? "Casa " + id + ": " : "") + urlSalida(r, id, v)); }
    if (!L.length) return "";
    return ({ es: "🎥 Antes de irse, miren este video corto con los pasos:", en: "🎥 Before leaving, please watch this short video with the steps:", pt: "🎥 Antes de sair, vejam este vídeo curto com os passos:" }[idi] || "🎥 Antes de irse, miren este video corto con los pasos:") + "\n" + L.join("\n");
  }
  function mensajeSalida(r, ext) {
    const idi = /^(es|en|pt)$/.test(r.idioma) ? r.idioma : (idiomaDeTel(r.telefono) || "es"), T = SAL_T[idi] || SAL_T.es;
    const f = k => { const [y, m, d] = k.split("-").map(Number); return T.fecha(T.dias[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], d, T.meses[m]); };
    const nombre = primerNombre(r.cliente), casas = r.casas || [], gr = [];
    const parr = casas.filter(id => id === 1 || id === 2);
    const c3 = casas.filter(id => id === 3), c4 = casas.filter(id => id === 4);
    if (parr.length) gr.push([parr, T.llavesP]);
    if (c3.length) gr.push([c3, T.llavesC3]);
    if (c4.length) gr.push([c4, T.llavesC]);
    const llaves = gr.length > 1 ? T.llaves + " (" + gr.map(g => T.casa + " " + g[0].join(T.y) + ": " + g[1]).join("; ") + ")" : gr.length ? T.llaves + " " + gr[0][1] : T.llaves;
    const oferta = ext && ext.n ? T.ofrece + (ext.n === 1 ? T.quedar1 : T.quedarN(ext.n)) + (ext.n === 1 ? T.disp1 + f(r.salida) : T.dispN + f(dia(r.salida, ext.n))) + (ext.usd ? T.por + ext.usd + (ext.n * casas.length > 1 ? T.tot : "*") : "") + T.cierreOf : "";
    const vidTxt = videoSalidaTxt(r, idi);
    if (vidTxt) { // con video: mensaje corto (el video ya trae todos los pasos)
      const brev = { es: "Esperamos que hayan disfrutado la estadía. *Mañana el check-out es hasta las 10 AM.*", en: "We hope you enjoyed your stay. *Check-out is tomorrow by 10 AM.*", pt: "Esperamos que tenham gostado da estadia. *O check-out amanhã é até as 10h.*" }[idi] || "";
      return ["*" + (nombre || T.huesped) + "*, " + T.noche, brev, vidTxt, oferta, T.fin].filter(Boolean).join("\n\n");
    }
    return [
      "*" + (nombre || T.huesped) + "*, " + T.noche,
      T.saludo,
      T.rec,
      [T.pedir, "", T.luces, T.calefon, T.ventanas, T.basura, T.ropa, ...(casas.includes(3) ? [T.porton] : []), T.antes + llaves + "."].join("\n"),
      oferta,
      T.gracias,
      T.fin,
    ].filter(Boolean).join("\n\n");
  }
  // Avisa la tarde anterior a la salida (desde las 17 h). Te manda un enlace que abre WhatsApp con el mensaje listo.
  async function recordatoriosSalida() {
    const hoy = hoyUY(), man = dia(hoy, 1), res = leerRes();
    let cambio = false;
    for (const r of res) {
      if (!r.telefono || r.salida !== man || r.avisoS || r.pendiente || !(r.casas || []).length) continue;
      const ext = await extraSalida(r);
      await notificar("Se va mañana: instrucciones de check-out", "Mañana se va " + (r.cliente || r.telefono) + " (Casa " + r.casas.join("+") + "). Tocá para abrir WhatsApp con las instrucciones de salida y apretá Enviar." + (ext.n ? (ext.pagada ? "\n💵 Pagaron unos USD " + ext.pagada + " por noche." : "") + (ext.noche ? "\n💲 Precio sugerido para la extra: USD " + ext.noche + " por noche (ya va en el mensaje; lo podés cambiar antes de enviar)." : "") + "\n🛏️ Hay lugar para " + ext.n + (ext.n === 1 ? " noche más: el mensaje ya se la ofrece." : " noches más: el mensaje ya se las ofrece.") : "\nℹ️ No hay noches libres justo después de su salida."), urlEnviar(r.id, "S"));
      r.avisoS = true; cambio = true;
    }
    if (cambio) guardarRes(res);
  }
  async function revisarSalidas() {
    try { if (horaUY() >= 17) await recordatoriosSalida(); } catch (e) { console.error("[wa] recordatorio de salida", e.message); }
  }

  async function revisarResumenDiario() {
    try {
      const hoy = hoyUY();
      let ultimo = ""; try { ultimo = fs.readFileSync(RES_DIA_FILE, "utf-8").trim(); } catch (e) {}
      if (ultimo === hoy || horaUY() < 9) return;
      fs.writeFileSync(RES_DIA_FILE, hoy);
      await enviarResumen(false);
      await recordatoriosAcceso();
    } catch (e) { console.error("[wa] resumen diario", e.message); }
  }

  async function handle(from, input) {
    const now = Date.now();
    let s = sessions[from];
    if (!s || now - s.ts > 48 * 3600 * 1000) s = sessions[from] = { step: "inicio", d: {}, ts: now };
    s.ts = now;
    let txt = (input.text || "").trim(); let id = input.id || "";
    if (!(OWNER && from === OWNER) && txt && !id) {
      const det = IDIOMAS.detectar(txt);
      if (det && det !== s.lang) s.lang = det; else if (!s.lang) s.lang = "es";
      txt = IDIOMAS.aEspanol(txt, s.lang);
    }
    const low = norm(txt);
    if (OWNER && from === OWNER) { if (input.text) await handleDueno(input.text); else await text(OWNER, "Mandame el texto de los detalles de la reserva (no fotos ni audios) para registrarla."); return; }
    if (IGNORAR.has(from)) return;

    let reinicio = false;
    if (/^(menu|reiniciar|empezar|inicio)$/.test(low) || id === "reiniciar") { s.step = "inicio"; s.d = {}; reinicio = true; }
    if (input.audio) {
      if (s.step === "humano") { save(); return; }
      await buttons(from, "No puedo escuchar audios 🙏 ¿Me lo escribís por acá? O elegí una opción:", [["reiniciar", "Ver menú"], ["humano", "Hablar con alguien"]]);
      await avisarDueno("🎤 Te mandó un audio: https://wa.me/" + from + " (el bot no puede escucharlo).", "https://wa.me/" + from, "Audio recibido");
      save(); return;
    }
    if (id === "info_ubi" || id === "info_normas") { await infoRespuesta(from, id); save(); return; }
    if (s.step === "humano") { save(); return; } // lo atiende una persona; el cliente puede escribir "menu" para volver al asistente
    if (id === "humano" || /(hablar con (alguien|una persona|un humano|el due)|quiero hablar|asesor)/.test(low)) { await derivar(from, s); save(); return; }

    const d = s.d;
    if (!id && txt && !input.media) { const g = interpretar(s.step, low, d, d.r || {}); if (g) id = g; }
    switch (s.step) {
      case "inicio":
      case "fechas":
      case "alternativas": {
        if (s.step === "alternativas" && id.startsWith("a_")) {
          const a = (d.alts || [])[+id.slice(2)];
          if (a) { d.entrada = a.entrada; d.salida = a.salida; await calcular(from, s); break; }
        }
        if (id === "otras") { s.step = "fechas"; await preguntar(from, s); break; }
        if (s.step === "inicio") {
          if (id === "faq_menu" || (!id && FAQ_MENU.test(low))) { await menuFaq(from); break; }
          const f = id.startsWith("faq_") ? FAQ.find(x => x.id === id)
            : (!id && !reinicio && !INTENCION.test(low) && !parseDates(txt) && !d.pendSalida && !d.pendMes) ? FAQ.find(x => x.re.test(low)) : null;
          if (f) { await responderFaq(from, f); break; }
        }
        if (d.sugerida && (id === "fe_si" || id === "fe_otras")) {
          const sg = d.sugerida; delete d.sugerida;
          if (id === "fe_otras") { s.step = "fechas"; await preguntar(from, s); break; }
          d.entrada = sg.entrada; d.salida = sg.salida;
          const nn = Math.round((new Date(sg.salida) - new Date(sg.entrada)) / 86400000);
          await text(from, "Anoto: *" + fmtLargo(sg.entrada) + " al " + fmtLargo(sg.salida) + "* (" + nn + " noches).");
          await calcular(from, s); break;
        }
        const abierto = s.step !== "inicio" || INTENCION.test(low) || !!d.pendSalida || !!d.pendMes;
        let p = (d.pendSalida || d.pendMes) ? completar(d, txt) : null;
        if (p) { delete d.pendSalida; delete d.pendMes; }
        else if (!(d.pendSalida || d.pendMes) || !FAQ_MENU.test(low)) {
          const q = entenderFechas(txt, abierto);
          if (q && q.sugerida) {
            d.sugerida = q.sugerida; delete d.pendSalida; delete d.pendMes;
            if (s.step === "inicio") { s.step = "fechas"; await text(from, "¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️"); }
            const nn = Math.round((new Date(q.sugerida.salida) - new Date(q.sugerida.entrada)) / 86400000);
            await buttons(from, "📅 Para *" + q.sugerida.nombre + "* te propongo del *" + fmtLargo(q.sugerida.entrada) + " al " + fmtLargo(q.sugerida.salida) + "* (" + nn + " noches). ¿Te sirven esas fechas?\nSi querés otras, escribilas, por ejemplo *23 al 28 de diciembre*.", [["fe_si", "Sí, esas fechas"], ["fe_otras", "Otras fechas"]]);
            break;
          }
          if (q && (q.pendSalida || q.pendMes)) {
            if (q.pendSalida) { d.pendSalida = q.pendSalida; delete d.pendMes; } else { d.pendMes = q.pendMes; delete d.pendSalida; }
            if (s.step === "inicio") { s.step = "fechas"; await text(from, "¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️"); }
            await text(from, q.pendSalida
              ? "Perfecto, llegan el *" + fmtLargo(q.pendSalida) + "*. ¿Hasta qué día se quedan? Podés decirme el día de salida (ej. *12 de febrero*) o cuántas noches (ej. *5 noches*)."
              : "¿De qué *mes* es? Por ejemplo: *febrero*.");
            break;
          }
          p = q;
        }
        if (p && p.error) { await text(from, "Esa fecha ya pasó 🙂 ¿Para qué fechas buscás? Escribilas así: *3 al 12 de diciembre*."); delete d.pendSalida; delete d.pendMes; break; }
        if (p) {
          const saludo = s.step === "inicio";
          delete d.pendSalida; delete d.pendMes; delete d.sugerida;
          d.entrada = p.entrada; d.salida = p.salida;
          const nn = Math.round((new Date(p.salida) - new Date(p.entrada)) / 86400000);
          await text(from, (saludo ? "¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️\n" : "") + "Anoto: *" + fmtLargo(p.entrada) + " al " + fmtLargo(p.salida) + "* (" + nn + (nn === 1 ? " noche" : " noches") + ").");
          await calcular(from, s);
        } else if (s.step === "inicio") {
          if (id === "consultar" || reinicio || INTENCION.test(low)) {
            await text(from, "¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️");
            s.step = "fechas"; await preguntar(from, s);
          } else if (process.env.WA_SALUDO !== "no") {
            await buttons(from, "¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️ ¿En qué te ayudo?", [["consultar", "Consultar fechas"], ["faq_menu", "Preguntas frecuentes"], ["humano", "Hablar con alguien"]]);
          }
          // con WA_SALUDO=no, un mensaje sin intención de reserva no recibe respuesta automática (lo atendés vos)
        } else {
          await reintento(from, s);
        }
        break;
      }
      case "personas": {
        const n = id.startsWith("p_") ? +id.slice(2) : (/^(una|un|solo yo|yo solo|sola|solo|una persona)\b/.test(low) ? 1 : numeroDe(low));
        if (!n || n < 1 || n > 20) { await reintento(from, s); break; }
        d.personas = n; d.menores = 0; d.excepcion = false; d.multi = 0;
        if (n > 4) { s.step = "menores"; await preguntar(from, s); break; }
        s.step = "fotos"; await preguntar(from, s); break;
      }
      case "menores": {
        const m = id.startsWith("mn_") ? +id.slice(3) : (/^\d+$/.test(txt) ? +txt : NaN);
        if (isNaN(m) || m < 0 || m >= d.personas) { await reintento(from, s); break; }
        d.menores = m;
        const ad = d.personas - m;
        if (ad <= 4 && m >= 1 && d.personas <= 5) {
          d.excepcion = true;
          await text(from, "Las casas están confeccionadas para *4 personas*, pero con " + ad + (ad === 1 ? " adulto" : " adultos") + " y " + m + (m === 1 ? " menor/bebé" : " menores/bebés") + " lo podemos contemplar en una sola casa 🙂. El propietario te confirma la acomodación al reservar.");
          s.step = "fotos"; await preguntar(from, s); break;
        }
        // grupo grande: hacen falta varias casas
        const K = Math.ceil(d.personas / 4);
        const r = await disp(d.entrada, d.salida, 0);
        if (r.error) { s.step = "fechas"; await text(from, r.error); await preguntar(from, s); break; }
        const libres = (r.casas || []).filter(c => c.libre);
        const elegida = libres.find(c => c.id === d.casa);
        const otras = libres.filter(c => c.id !== d.casa);
        const lote = (elegida ? [elegida] : []).concat(otras).slice(0, K);
        const encabezado = "Cada casa es para *hasta 4 personas*. Para " + d.personas + " personas necesitan reservar *" + K + " casas* 🏡";
        if (lote.length >= K) {
          d.casas = lote.map(c => c.id); d.casa = d.casas[0]; d.multi = K;
          d.casaNombre = lote.map(c => c.nombre).join(" + ");
          const total = r.precioTotal ? "\n💰 Referencia: USD " + r.precioTotal.usd + " por casa × " + K + " = *USD " + (r.precioTotal.usd * K) + "*." : "";
          d.multiMsg = encabezado + ".\n✅ Para " + fmt(d.entrada) + " al " + fmt(d.salida) + " hay lugar: les reservamos *" + d.casaNombre + "*." + total + "\n\n¿Seguimos con esas " + K + " casas?";
          s.step = "multi"; await preguntar(from, s);
        } else {
          d.multi = 0; d.alts = [];
          s.step = "alternativas";
          await buttons(from, encabezado + ".\n😕 Para " + fmt(d.entrada) + " al " + fmt(d.salida) + " solo hay " + libres.length + (libres.length === 1 ? " casa libre" : " casas libres") + ". Podés probar con *otras fechas*, cambiar la cantidad de personas o hablar con alguien del equipo.", [["otras", "Probar otras fechas"], ["reiniciar", "Cambiar personas"], ["humano", "Hablar con alguien"]]);
        }
        break;
      }
      case "multi": {
        if (id !== "mc_si") { await reintento(from, s); break; }
        s.step = "mascota"; await preguntar(from, s); break;
      }
      case "casa": {
        const c = id.startsWith("c_") ? (d.r.casas || []).find(x => "c_" + x.id === id) : null;
        if (!c) { await reintento(from, s); break; }
        d.casa = c.id; d.casas = [c.id]; d.multi = 0; d.casaNombre = c.nombre; s.step = "personas"; await preguntar(from, s); break;
      }
      case "fotos": {
        if (id !== "fotos_si" && id !== "fotos_no") { await reintento(from, s); break; }
        if (id === "fotos_si") await text(from, "📸 Fotos y comodidades de " + d.casaNombre + ":\n" + SITE + "/?casa=" + d.casa + "\n\nCuando termines de mirar, seguimos acá. 😊");
        s.step = "mascota"; await preguntar(from, s); break;
      }
      case "mascota":
      case "m_mas": {
        if (id === "m_no") d.mascota = "no";
        else if (id === "m_una" || id === "m_ok") d.mascota = "una";
        else if (id === "m_mas") { d.mascota = "mas"; s.step = "m_mas"; await preguntar(from, s); break; }
        else { await reintento(from, s); break; }
        if (d.mascota === "una") await text(from, REGLAS_MASCOTA);
        s.step = "carga"; await preguntar(from, s); break;
      }
      case "carga": {
        if (id !== "ev_si" && id !== "ev_no") { await reintento(from, s); break; }
        d.carga = id === "ev_si" ? "si" : "no";
        if (d.carga === "si") await text(from, textoCarga(d.r.enTemporada));
        s.step = d.r.enTemporada ? "playa" : "precio"; d.playa = d.r.enTemporada ? undefined : "na";
        await preguntar(from, s); break;
      }
      case "playa": {
        if (id === "pl_no") { d.playa = "no"; s.step = "precio"; }
        else if (id === "pl_si") { d.playa = "si"; s.step = "sillas"; }
        else { await reintento(from, s); break; }
        await preguntar(from, s); break;
      }
      case "sillas": {
        if (!id.startsWith("s_")) { await reintento(from, s); break; }
        d.sillas = +id.slice(2); s.step = "precio"; await preguntar(from, s); break;
      }
      case "precio": {
        if (id === "reservar") {
          s.step = "pago";
          await avisarDueno("🟢 Quiere RESERVAR (eligiendo forma de pago)\n" + resumen(s, from), "https://wa.me/" + from, "Quiere reservar");
          addLead({ tipo: "reservar", cliente: from, d });
          await preguntar(from, s);
        } else if (id === "duda") { await derivar(from, s); }
        else if (id === "ahora_no") { s.step = "motivo"; await preguntar(from, s); }
        else await reintento(from, s);
        break;
      }
      case "motivo": {
        if (id === "otras") { s.step = "fechas"; await preguntar(from, s); break; }
        const MOT = { mo_precio: "caro", mo_fechas: "otras fechas", mo_compara: "sigue comparando", mo_ok: "lo piensa" };
        const mot = MOT[id] || (txt && !input.media ? "otro: " + cut(txt, 200) : "");
        if (!mot) { await reintento(from, s); break; }
        addLead({ tipo: "no_reserva", motivo: mot, cliente: from, d });
        if (id === "mo_precio") {
          await text(from, "Gracias por contarnos 🙏 Si querés, escribí *hablar con alguien* y vemos si podemos ayudarte con el precio o con otras fechas.");
        } else if (id === "mo_fechas") {
          await buttons(from, "¡Gracias! 🙏 ¿Probamos con otras fechas?", [["otras", "Probar otras fechas"], ["reiniciar", "No, gracias"]]);
          save(); break;
        } else {
          await text(from, "¡Gracias por contarnos! 🙌 Cuando quieras retomar, escribí *hola*. 🌴");
        }
        s.step = "inicio"; s.d = {}; break;
      }
      case "pago":
      case "comprobante": {
        if (id === "cambiar_pago" || (s.step === "comprobante" && /(cambiar|cambio|otra|otro).{0,25}(forma|metodo|medio|pago|pagar)|pagar de otra|otra manera de pagar/.test(low))) {
          s.step = "pago"; await preguntar(from, s); break;
        }
        if (id.startsWith("pay_")) {
          d.pago = id; d.docs = d.docs || 0; s.step = "comprobante";
          await text(from, textoPago(id, d) + CIERRE_PAGO);
          await buttons(from, "¿Preferís otra forma de pago?", [["cambiar_pago", "Cambiar forma de pago"]]);
          await avisarDueno("💳 Eligió pagar con: " + ({ pay_airbnb: "Airbnb", pay_brou: "Transferencia BROU", pay_prex: "Prex", pay_abitab: "Abitab/Redpagos" }[id]) + "\nhttps://wa.me/" + from);
          break;
        }
        if (s.step === "pago") { await reintento(from, s); break; }
        if (!input.media) {
          // El recordatorio sale una sola vez; después el asistente se calla y te avisa lo que escribe el cliente.
          if (!d.recordado) {
            d.recordado = Date.now();
            await text(from, "Cuando los tengas, mandame por acá *2 fotos*: el *comprobante* del pago y el *documento de identidad* del huésped principal. 📎 (tocá el clip o el +, y elegí Cámara o Galería) 🙌\nSi tenés alguna duda, escribí *hablar con alguien* y te atiende una persona.");
          } else {
            await avisarDueno("💬 El cliente escribió mientras espera para reservar: \"" + cut(txt, 300) + "\"\n" + resumen(s, from), "https://wa.me/" + from, "Mensaje de un cliente");
          }
          break;
        }
        d.docs = (d.docs || 0) + 1;
        if (d.docs < 2) {
          await text(from, "Recibí 1 archivo ✅ Falta *1 más*: si ya me mandaste el comprobante, ahora mandame la *foto del documento de identidad* del huésped principal; y si mandaste el documento, falta el *comprobante* del pago (o la captura de Airbnb). 📎");
          await avisarDueno("📎 Llegó el primer archivo de https://wa.me/" + from + ". Falta el segundo (comprobante o documento).");
          break;
        }
        // Ya recibimos comprobante + documento
        let libre = true;
        try {
          const r2 = await disp(d.entrada, d.salida, d.personas);
          libre = casasIds(d).every(id => { const c2 = (r2.casas || []).find(x => x.id === id); return !!(c2 && c2.libre); });
        } catch (e) {}
        addLead({ tipo: "documentacion", cliente: from, phoneId: phoneCtx.getStore() || PHONE_ID, d });
        if (!libre || process.env.WA_CONFIRMAR_AUTO === "no") {
          await text(from, "¡Gracias! Recibimos todo ✅ Estamos verificando y te confirmamos la reserva en breve. 🙏");
          if (libre) await avisarDueno("✅ Llegaron comprobante y documento. Revisá el pago y tocá este enlace para confirmar: se bloquean las fechas y el cliente recibe los detalles.\n" + resumen(s, from), urlConfirmar(from), "Reserva por confirmar");
          else await avisarDueno("⚠️ REVISAR: llegaron comprobante y documento pero la casa figura ocupada en esas fechas.\n" + resumen(s, from), "https://wa.me/" + from, "Revisar reserva");
        } else {
          await text(from, detallesReserva(d));
          try { bloquearTodas(d); registrarDesdeBot(d, from); } catch (e) { console.error("[wa] no se pudieron bloquear las fechas", e.message); }
          await infoBotones(from);
          const cf = leerConf(); cf[from + ":" + d.entrada + ":" + d.salida] = new Date().toISOString();
          try { fs.writeFileSync(CONF_FILE, JSON.stringify(cf)); } catch (e) {}
          await avisarDueno("✅ RESERVA CONFIRMADA y fechas bloqueadas (Airbnb las toma en su próxima sincronización). Verificá el pago.\n" + resumen(s, from), "https://wa.me/" + from, "Reserva confirmada");
        }
        s.step = "humano"; break;
      }
      default:
        s.step = "inicio";
    }
    save();
  }

  /* ---------- webhook ---------- */
  app.get("/webhook/whatsapp", (req, res) => {
    if (VERIFY && req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === VERIFY) return res.status(200).send(String(req.query["hub.challenge"]));
    res.sendStatus(403);
  });

  const fallos = {}; // entregas fallidas por teléfono (las avisa WhatsApp por el webhook "statuses")
  const seen = new Map();
  setInterval(() => { const t = Date.now() - 3600 * 1000; for (const [k, v] of seen) if (v < t) seen.delete(k); }, 10 * 60 * 1000).unref();

  app.post("/webhook/whatsapp", (req, res) => {
    if (APP_SECRET) {
      const sig = String(req.get("x-hub-signature-256") || "");
      const exp = "sha256=" + crypto.createHmac("sha256", APP_SECRET).update(req.rawBody || Buffer.alloc(0)).digest("hex");
      const ok = sig.length === exp.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp));
      if (!ok) return res.sendStatus(401);
    }
    res.sendStatus(200);
    try {
      for (const e of (req.body.entry || [])) for (const ch of (e.changes || [])) {
        if (ch.field === "smb_message_echoes") {
          for (const m of ((ch.value || {}).message_echoes || [])) {
            const to = String(m.to || "").replace(/\D/g, "");
            if (!to) continue;
            const eco = norm(String((m.text && m.text.body) || "")).trim();
            if (/^\/bot$/.test(eco)) { sessions[to] = { step: "inicio", d: {}, ts: Date.now() }; console.log("[wa] /bot: el asistente vuelve a atender a", to); continue; }
            sessions[to] = { step: "humano", d: {}, ts: Date.now() };
            console.log("[wa] respondiste vos a", to, "- el asistente se silencia con ese cliente");
          }
          save();
          continue;
        }
        for (const st of ((ch.value || {}).statuses || [])) {
          if (st.status !== "failed") continue;
          const er = (st.errors || [])[0] || {};
          console.error("[wa] mensaje NO entregado a", st.recipient_id, "- código", er.code, er.title || er.message || "");
          fallos[String(st.recipient_id || "").replace(/\D/g, "")] = { ts: Date.now(), code: er.code };
        }
        for (const m of ((ch.value || {}).messages || [])) {
          if (seen.has(m.id)) continue;
          seen.set(m.id, Date.now());
          console.log("[wa] mensaje recibido de", m.from, "tipo", m.type, "en el número", ((ch.value || {}).metadata || {}).phone_number_id);
          let input = {};
          if (m.type === "text") input = { text: m.text.body };
          else if (m.type === "interactive") {
            const i = m.interactive || {};
            const rep = i.button_reply || i.list_reply || {};
            input = { id: rep.id, text: rep.title };
          } else if (m.type === "audio") input = { audio: true };
          else input = { media: true };
          phoneCtx.run(((ch.value || {}).metadata || {}).phone_number_id || PHONE_ID, () => handle(m.from, input)).catch(err => console.error("[wa] error", err));
        }
      }
    } catch (err) { console.error("[wa] webhook", err); }
  });


  // Ayuda de configuración: suscribe la app a una cuenta de WhatsApp Business y muestra su estado.
  // Se abre desde el navegador: /wa-setup?clave=TU_WA_VERIFY_TOKEN&waba=ID_DE_LA_CUENTA
  app.get("/wa-setup", async (req, res) => {
    res.set("X-Robots-Tag", "noindex");
    if (!VERIFY || req.query.clave !== VERIFY) return res.status(403).type("text/plain").send("Clave incorrecta.");
    const waba = String(req.query.waba || "").replace(/\D/g, "");
    if (!TOKEN) return res.type("text/plain").send("Falta la variable WA_TOKEN en Render.");
    if (!waba) return res.type("text/plain").send("Agregá &waba=ID_DE_LA_CUENTA a la dirección.");
    const g = async (method, p) => {
      const r = await fetch("https://graph.facebook.com/v25.0/" + p, { method, headers: { Authorization: "Bearer " + TOKEN } });
      return { estado: r.status, respuesta: await r.json().catch(() => ({})) };
    };
    const out = {};
    if (req.query.suscribir !== "no") out.suscribir_app = await g("POST", waba + "/subscribed_apps");
    out.apps_suscriptas = await g("GET", waba + "/subscribed_apps");
    out.numeros = await g("GET", waba + "/phone_numbers?fields=id,display_phone_number,verified_name,status,platform_type");
    res.type("application/json").send(JSON.stringify(out, null, 2));
  });

  // Abre WhatsApp con el mensaje de acceso ya escrito (enlace firmado, solo para vos)
  app.get("/wa-enviar", async (req, res) => {
    const id = String(req.query.r || ""), t = ["A", "B", "S"].includes(req.query.t) ? req.query.t : "A", k = String(req.query.k || "");
    const ok = k.length === 24 && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(firmaEnv(id, t)));
    if (!ok) return res.status(403).type("text/plain").send("Enlace no válido.");
    const r = leerRes().find(x => x.id === id);
    if (!r) return res.status(404).type("text/plain").send("No encontré esa reserva.");
    const msg = t === "S" ? mensajeSalida(r, await extraSalida(r)) : mensajeAcceso(r, t);
    if (!msg) return res.status(404).type("text/plain").send("Faltan cargar los datos de acceso de esa casa (variable WA_ACCESO en Render).");
    if (!r.telefono) { // reserva sin teléfono (Airbnb/Booking): se muestra el mensaje para copiarlo y pegarlo en la plataforma
      const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
      return res.type("html").send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mensaje</title><body style="font-family:-apple-system,sans-serif;margin:16px"><p><b>Esta reserva no tiene teléfono.</b> Copiá el mensaje y pegalo en el chat de la plataforma (Airbnb/Booking).</p><textarea id="m" style="width:100%;height:60vh;font-size:16px;padding:10px">' + esc(msg) + '</textarea><p><button style="font-size:18px;padding:12px 18px" onclick="var m=document.getElementById(\'m\');m.select();m.setSelectionRange(0,99999);navigator.clipboard&&navigator.clipboard.writeText(m.value);this.textContent=\'¡Copiado!\'">Copiar mensaje</button></p></body>');
    }
    res.redirect(302, "https://wa.me/" + r.telefono + "?text=" + encodeURIComponent(msg));
  });
  // Video privado de una casa: solo con el link firmado de esa reserva y hasta el día siguiente al check-out
  app.get("/v/:casa/:archivo", (req, res) => {
    const casa = String(req.params.casa || "").replace(/\D/g, ""), f = path.basename(String(req.params.archivo || "")), rid = String(req.query.r || ""), k = String(req.query.k || "");
    const okSig = k.length === 24 && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(firmaVid(rid, casa, f)));
    const r = okSig ? leerRes().find(x => x.id === rid) : null;
    if (!r || r.pendiente || !(r.casas || []).map(String).includes(casa) || hoyUY() > dia(r.salida, 1) || !videosCasa(casa).includes(f))
      return res.status(403).type("text/plain").send("Este enlace no es válido o ya venció. Escribinos por WhatsApp y te lo reenviamos.");
    res.set({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" });
    res.type("video/mp4").sendFile(f, { root: path.join(VID_DIR, "casa" + casa) });
  });
  // Video de check-out: link firmado por reserva y casa, vence el día siguiente a la salida
  app.get("/s/:casa/:archivo", (req, res) => {
    const casa = String(req.params.casa || "").replace(/\D/g, ""), f = path.basename(String(req.params.archivo || "")), rid = String(req.query.r || ""), k = String(req.query.k || "");
    const okSig = k.length === 24 && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(firmaVid(rid, "s" + casa, f)));
    const r = okSig ? leerRes().find(x => x.id === rid) : null;
    if (!r || r.pendiente || !(r.casas || []).map(String).includes(casa) || hoyUY() > dia(r.salida, 1) || !videosSalida(casa).includes(f))
      return res.status(403).type("text/plain").send("Este enlace no es válido o ya venció. Escribinos por WhatsApp y te lo reenviamos.");
    res.set({ "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" });
    res.type("video/mp4").sendFile(f, { root: path.join(VID_DIR, "casa" + casa, "salida") });
  });
  // Registro de reservas desde la página /registrar (misma lógica que el chat del dueño)
  app.post("/api/admin/reservas", checkAuth, async (req, res) => {
    const b = req.body || {};
    const texto = String(b.texto || "").slice(0, 5000);
    const tel = String(b.telefono || "").slice(0, 40), nom = String(b.nombre || "").slice(0, 80);
    if (!/detalles de la reserva/i.test(texto)) return res.json({ ok: false, mensaje: "Pegá el mensaje de detalles de la reserva completo (el que dice DETALLES DE LA RESERVA)." });
    let out = "";
    await registrarReserva(texto + "\nCliente: " + nom + " " + tel, async m => { out = m; });
    res.json({ ok: /Reserva registrada|Ya la tenía/.test(out), mensaje: out.replace(/\*/g, "") });
  });
  /* ---------- reservas: lista unificada, edición y Excel con el formato de tu planilla ---------- */
  const PREFIJOS = [["598", "URU"], ["54", "ARG"], ["55", "BRA"], ["56", "CHI"], ["595", "PAR"], ["1", "USA"], ["34", "ESP"], ["49", "ALEMANIA"], ["33", "FRA"], ["39", "ITA"], ["44", "UK"], ["57", "COL"], ["51", "PER"], ["52", "MEX"]];
  const paisDe = tel => { const t = String(tel || ""); const m = PREFIJOS.filter(([p]) => t.startsWith(p)).sort((a, b) => b[0].length - a[0].length)[0]; return m ? m[1] : ""; };
  function totalNum(t) {
    const m = String(t || "").match(/\d[\d.,]*/); if (!m) return null;
    let n = m[0];
    if (/\.\d{3}(?!\d)/.test(n) && !/,/.test(n)) n = n.replace(/\./g, "");
    else if (/,\d{3}(?!\d)/.test(n) && !/\./.test(n)) n = n.replace(/,/g, "");
    else n = n.replace(/,/g, ".");
    const v = parseFloat(n); return isNaN(v) ? null : v;
  }
  const nochesEntre = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  // Un registro por casa (si la reserva es de varias casas, el total se reparte en partes iguales)
  function filasReservas(desde, hasta, conAirbnb) {
    const res = leerRes(), filas = [];
    for (const r of res) {
      if (r.pendiente || r.salida < desde || r.entrada > hasta) continue;
      const tn = totalNum(r.total), K = r.casas.length;
      r.casas.forEach(c => filas.push({ id: r.id, origen: r.origen || "", casa: c, casas: r.casas, entrada: r.entrada, salida: r.salida, noches: nochesEntre(r.entrada, r.salida),
        cliente: r.cliente || "", telefono: r.telefono || "", total: tn == null ? null : Math.round(tn / K * 100) / 100, totalTxt: r.total || "", personas: r.personas || null,
        plataforma: r.plataforma || "WHATS", comision: typeof r.comision === "number" ? r.comision : null, impuesto: typeof r.impuesto === "number" ? r.impuesto : null, pais: r.pais || paisDe(r.telefono), ciudad: r.ciudad || "", estado: r.estado || "", autoElec: r.autoElec || "", sillas: r.sillas || "", obs: r.obs || "", editable: true }));
    }
    if (conAirbnb && external) {
      const cfg = readConfig();
      for (const c of (cfg.casitas || [])) {
        const ext = ((external[c.id] || {}).dates || []).slice().sort();
        const propias = res.filter(r => r.casas.includes(c.id));
        const libres = ext.filter(k => !propias.some(r => r.entrada <= k && k < r.salida));
        let ini = null, prev = null;
        const cerrar = () => { if (ini && ini <= hasta && dia(prev, 1) >= desde) filas.push({ id: "", origen: "calendario de Airbnb", casa: c.id, casas: [c.id], entrada: ini, salida: dia(prev, 1), noches: nochesEntre(ini, dia(prev, 1)), cliente: "", telefono: "", total: null, totalTxt: "", plataforma: "AIRBNB", pais: "", ciudad: "", autoElec: "", sillas: "", obs: "", editable: false }); };
        for (const k of libres) { if (prev && dia(prev, 1) === k) prev = k; else { cerrar(); ini = k; prev = k; } }
        cerrar();
      }
    }
    return filas.sort((a, b) => a.entrada.localeCompare(b.entrada) || a.casa - b.casa);
  }

  // --- Excel (.xlsx) sin librerías: mismo orden de columnas y fórmulas que la hoja "Base de Datos" de tu planilla ---
  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zipStore(files) {
    const parts = [], cen = []; let off = 0;
    for (const [name, data] of files) {
      const nb = Buffer.from(name), db = Buffer.from(data), crc = crc32(db);
      const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8); h.writeUInt16LE(0, 10); h.writeUInt16LE(0x21, 12);
      h.writeUInt32LE(crc, 14); h.writeUInt32LE(db.length, 18); h.writeUInt32LE(db.length, 22); h.writeUInt16LE(nb.length, 26); h.writeUInt16LE(0, 28);
      parts.push(h, nb, db);
      const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10); c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14);
      c.writeUInt32LE(crc, 16); c.writeUInt32LE(db.length, 20); c.writeUInt32LE(db.length, 24); c.writeUInt16LE(nb.length, 28); c.writeUInt32LE(off, 42);
      cen.push(c, nb); off += 30 + nb.length + db.length;
    }
    const cd = Buffer.concat(cen), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
    return Buffer.concat([...parts, cd, e]);
  }
  const esc = v => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const serial = k => Math.round((Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 86400000);
  function xlsxReservas(filas) {
    const cell = (ref, v, st) => v === null || v === undefined || v === "" ? "" : typeof v === "number" ? '<c r="' + ref + '"' + (st ? ' s="' + st + '"' : "") + "><v>" + v + "</v></c>"
      : v.f ? '<c r="' + ref + '"' + (st ? ' s="' + st + '"' : "") + "><f>" + esc(v.f) + "</f></c>" : '<c r="' + ref + '" t="inlineStr"' + (st ? ' s="' + st + '"' : "") + "><is><t>" + esc(v) + "</t></is></c>";
    const cols = "ABCDEFGHIJKLMNOPQRST".split("");
    const heads = ["N°", "Huésped principal", "Check-in", "Check-out", "Mes Entrada", "Cant. Noches", "Casa", "Precio/Noche USD", "Comisión USD", "Total USD", "Ganancia USD", "Plataforma", "País", "Depto/Ciudad", "Auto Eléc.", "Sillas/Som.", "Observaciones", "Ganancia UYU", "% Comisión", "Temporada"];
    const rows = [];
    rows.push('<row r="1">' + cell("A1", "CASITAS ATLÁNTIDA — reservas para pasar a tu planilla", 2) + "</row>");
    rows.push('<row r="2">' + cell("A2", "Copiá las filas desde la fila 5 (columnas A a T) y pegalas al final de la hoja 'Base de Datos' de tu planilla. Revisá país, ciudad y precio antes de pegar.") + "</row>");
    rows.push('<row r="3">' + cell("A3", "📌 COMISIONES:") + cell("B3", 0.15, 4) + cell("C3", { f: "15.5%*1.22" }, 5) + cell("D3", 0) + "</row>");
    rows.push('<row r="4">' + heads.map((h, i) => cell(cols[i] + "4", h, 2)).join("") + "</row>");
    filas.forEach((f, i) => {
      const r = 5 + i, F = (x, ...a) => ({ f: x });
      const c = [
        { f: 'IF(B' + r + '<>"",COUNTA($B$5:B' + r + '),"")' }, f.cliente.startsWith("+") ? "" : f.cliente, serial(f.entrada), serial(f.salida),
        { f: 'IF(C' + r + '<>"",TEXT(C' + r + ',"Mmm-aa"),"")' }, { f: 'IF(AND(C' + r + '<>"",D' + r + '<>""),D' + r + "-C" + r + ',"")' }, f.casa,
        f.total == null ? "" : { f: f.total + "/F" + r },
        f.comision != null ? { f: 'IF(J' + r + '<>"",J' + r + "*" + (f.comision / 100) + ',"")' } : { f: 'IF(AND(J' + r + '<>"",L' + r + '<>""),IF(UPPER(L' + r + ')="BOOKING",J' + r + "*$B$3,IF(UPPER(L" + r + ')="AIRBNB",J' + r + '*$C$3,0)),"")' },
        { f: 'IF(AND(F' + r + '<>"",H' + r + '<>""),F' + r + "*H" + r + ',"")' }, { f: 'IF(AND(J' + r + '<>"",I' + r + '<>""),J' + r + "-I" + r + ',"")' },
        f.plataforma, f.pais, f.ciudad, f.autoElec, f.sillas, f.obs,
        { f: 'IF(K' + r + '<>"",ROUND(K' + r + '*40,0),"")' }, { f: 'IF(AND(I' + r + '<>"",J' + r + '<>"",J' + r + '<>0),ROUND(I' + r + "/J" + r + '*100,1),"")' },
        { f: 'IF(C' + r + '="","",IF(OR(MONTH(C' + r + ")=12,MONTH(C" + r + ")=1,MONTH(C" + r + ')=2),"Alta",IF(OR(MONTH(C' + r + ")=7,MONTH(C" + r + ')=8),"Media-Alta",IF(OR(MONTH(C' + r + ")=3,MONTH(C" + r + ")=4,MONTH(C" + r + ")=9,MONTH(C" + r + ')=10),"Media","Baja"))))' },
      ];
      rows.push('<row r="' + r + '">' + c.map((v, j) => cell(cols[j] + r, v, j === 2 || j === 3 ? 1 : 0)).join("") + "</row>");
    });
    const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="2" max="2" width="30" customWidth="1"/><col min="3" max="4" width="12" customWidth="1"/><col min="5" max="20" width="14" customWidth="1"/><col min="17" max="17" width="32" customWidth="1"/></cols><sheetData>' + rows.join("") + "</sheetData></worksheet>";
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>';
    return zipStore([
      ["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ["xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Base de Datos" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ["xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ["xl/styles.xml", styles], ["xl/worksheets/sheet1.xml", sheet],
    ]);
  }
  const firmaExcel = (exp, d, h, a) => crypto.createHmac("sha256", VERIFY || "sin-clave").update("excel:" + exp + ":" + d + ":" + h + ":" + a).digest("hex").slice(0, 24);
  const rangoDe = q => { const d = /^\d{4}-\d{2}-\d{2}$/.test(String(q.desde || "")) ? q.desde : hoyUY(), h = /^\d{4}-\d{2}-\d{2}$/.test(String(q.hasta || "")) ? q.hasta : "2099-12-31"; return [d, h, q.airbnb === "1" ? "1" : "0"]; };

  app.get("/api/admin/reservas/lista", checkAuth, (req, res) => { const [d, h, a] = rangoDe(req.query); res.json(filasReservas(d, h, a === "1")); });
  // ---- Envío automático a la planilla (Google Sheets + Apps Script) ----
  const filaPlanilla = (r, c) => {
    const K = (r.casas || []).length || 1, tn = totalNum(r.total), noches = nochesEntre(r.entrada, r.salida) || 1;
    return { clave: r.id + ":" + c, cliente: r.cliente || "", entrada: r.entrada, salida: r.salida, casa: c,
      precioNoche: tn == null ? null : Math.round(tn / K / noches * 100) / 100,
      plataforma: r.plataforma || "WHATS", comisionPct: typeof r.comision === "number" ? r.comision : null,
      pais: r.pais || paisDe(r.telefono), ciudad: [r.estado, r.ciudad].filter(Boolean).join(" / "), autoElec: r.autoElec || "", sillas: r.sillas || "", obs: r.obs || "" };
  };
  async function planillaEnviar(reservas, borrar, gastos) {
    const url = process.env.SHEETS_URL, clave = process.env.SHEETS_CLAVE;
    if (!url || !clave) return { ok: false, mensaje: "Falta conectar la planilla (SHEETS_URL y SHEETS_CLAVE en Render)." };
    const filas = []; (reservas || []).forEach(r => (r.casas || []).forEach(c => filas.push(filaPlanilla(r, c))));
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ clave, filas, borrar: borrar || [], gastos: gastos || [] }), redirect: "follow" });
      const j = await r.json();
      return j.ok ? { ok: true, n: j.n } : { ok: false, mensaje: "La planilla respondió: " + (j.error || "error") };
    } catch (e) { console.error("[planilla]", e.message); return { ok: false, mensaje: "No pude hablar con la planilla: " + e.message }; }
  }
  const planillaDe = id => { const r = leerRes().find(x => x.id === id); return r && !r.pendiente ? planillaEnviar([r]) : Promise.resolve({ ok: false }); };
  app.post("/api/admin/planilla/sincronizar", checkAuth, async (req, res) => {
    const r = await planillaEnviar(leerRes().filter(x => x.entrada && x.salida && !x.pendiente));
    res.json(r.ok ? { ok: true, mensaje: "✅ Planilla actualizada (" + r.n + " filas)." } : r);
  });
  // ---- Gastos mensuales: servicios fijos (con cuenta y casa) + gastos variables (gasto / inversión) ----
  const GASTOS_FILE = path.join(DATA_DIR, "wa-gastos2.json");
  const CAT_DEF = [
    ["tv_directv", "Streaming / TV", "DirecTV (DGO + Prime Video)", "Todas"], ["tv_netflix", "Streaming / TV", "Netflix", "Todas"],
    ["tv_disney", "Streaming / TV", "Disney+", "Todas"], ["tv_hbo", "Streaming / TV", "HBO Max", "Todas"],
    ["seg_all", "Seguro Observa", "Seguro Observa · Las 4 casas (un solo pago)", "1, 2, 3 y 4"],
    ["antel_124", "ANTEL", "ANTEL · Casas 1, 2 y 4 (una sola factura)", "1, 2 y 4"], ["antel_3", "ANTEL", "ANTEL · Casa 3", "3"],
    ["ute_12", "UTE (luz)", "UTE · Casas 1 y 2 (misma cuenta)", "1 y 2"], ["ute_3", "UTE (luz)", "UTE · Casa 3", "3"], ["ute_4", "UTE (luz)", "UTE · Casa 4", "4"],
    ["ose_14", "OSE (agua)", "OSE · Casas 1 y 4 (misma cuenta)", "1 y 4"], ["ose_2", "OSE (agua)", "OSE · Casa 2", "2"], ["ose_3", "OSE (agua)", "OSE · Casa 3", "3"],
    ["bk_124", "Comisiones Booking", "Booking · Casas 1, 2 y 4", "1, 2 y 4"], ["bk_3", "Comisiones Booking", "Booking · Casa 3", "3"],
    ["pad_124", "Contribución (padrón)", "Contribución · Casas 1, 2 y 4", "1, 2 y 4"], ["pad_3", "Contribución (padrón)", "Contribución · Casa 3", "3"],
  ].map(([id, g, n, casa]) => ({ id, g, n, casa, cuenta: "", medio: "", moneda: id === "tv_netflix" ? "USD" : "UYU" }));
  const MEDIOS = ["BROU", "OCA", "AMEX", "Efectivo", "Redes de cobranza", "Prex", "Otro"];
  const REPARTO = {}; // ya no se reparte por casa: se carga el total de la factura compartida
  const leerG = () => { try { const j = JSON.parse(fs.readFileSync(GASTOS_FILE, "utf-8")); if (j && j.catalogo) {
      const usado = id => (j.meses || []).some(m => m.pagos && m.pagos[id]);
      if (j.catalogo.some(c => c.id === "ute_1") && j.catalogo.some(c => c.id === "ute_2") && !usado("ute_1") && !usado("ute_2") && !j.catalogo.some(c => c.id === "ute_12")) {
        const a = j.catalogo.find(c => c.id === "ute_1"), b = j.catalogo.find(c => c.id === "ute_2");
        j.catalogo = j.catalogo.filter(c => c.id !== "ute_2"); a.id = "ute_12"; a.n = "UTE · Casas 1 y 2 (misma cuenta)"; a.casa = "1 y 2"; a.cuenta = a.cuenta || b.cuenta || "";
      }
      if (["seg_1", "seg_2", "seg_3", "seg_4"].every(id => j.catalogo.some(c => c.id === id)) && !["seg_1", "seg_2", "seg_3", "seg_4"].some(usado) && !j.catalogo.some(c => c.id === "seg_all")) {
        const a = j.catalogo.find(c => c.id === "seg_1"); j.catalogo = j.catalogo.filter(c => !["seg_2", "seg_3", "seg_4"].includes(c.id));
        a.id = "seg_all"; a.n = "Seguro Observa · Las 4 casas (un solo pago)"; a.casa = "1, 2, 3 y 4";
      }
      j.catalogo.forEach(c => { delete c.reparto; delete c.descPct; if (!c.moneda) c.moneda = c.id === "tv_netflix" ? "USD" : "UYU"; if (c.medio == null) c.medio = ""; if (REPARTO[c.id]) c.reparto = REPARTO[c.id]; });
      return j; } } catch (e) {} return { catalogo: CAT_DEF.map(c => Object.assign({}, c, REPARTO[c.id] ? { reparto: REPARTO[c.id] } : {})), meses: [] }; };
  const guardarG = j => { try { fs.writeFileSync(GASTOS_FILE, JSON.stringify(j, null, 2)); return true; } catch (e) { return false; } };
  const numAR = v => { let t = String(v == null ? "" : v).replace(/[^\d.,-]/g, ""); if (!t) return null; if (t.includes(",") && t.includes(".")) t = t.replace(/\./g, "").replace(",", "."); else if (t.includes(",")) t = t.replace(",", "."); else if (/\.\d{3}$/.test(t)) t = t.replace(/\./g, ""); const n = parseFloat(t); return isNaN(n) ? null : n; };
  const r2 = n => Math.round(n * 100) / 100;
  // Convierte un mes en filas para la planilla: factura, descuento (Ley 19.210) y pagado neto, en la moneda del servicio
  function filasGasto(G, m) {
    const cat = Object.fromEntries(G.catalogo.map(c => [c.id, c])), tasa = m.tasa || 40, F = [];
    const usd = (mon, n) => r2(mon === "USD" ? n : n / tasa);
    for (const id of Object.keys(m.pagos || {})) {
      const c = cat[id], p = m.pagos[id]; if (!c || p.monto == null) continue;
      const medio = p.medio != null ? p.medio : (c.medio || ""), mon = p.moneda === "USD" ? "USD" : "UYU";
      const nota = [medio ? "Medio de pago: " + medio : "", medio === "BROU" ? "Monto con descuento Ley 19.210 aplicado" : "", p.nota || ""].filter(Boolean).join(" · ");
      F.push({ tipo: "Fijo", categoria: c.g, concepto: c.n, casa: c.casa, cuenta: c.cuenta || "", moneda: mon, pagado: p.monto, totalUsd: usd(mon, p.monto), nota });
    }
    for (const v of (m.variables || [])) {
      const t = v.tipo === "inversion" ? ["Variable · Inversión", "Inversión"] : ["Variable · Gasto", "Gasto variable"];
      if (v.pesos) F.push({ tipo: t[0], categoria: t[1], concepto: v.concepto, casa: v.casa || "", cuenta: "", moneda: "UYU", pagado: v.pesos, totalUsd: usd("UYU", v.pesos), nota: v.nota || "" });
      if (v.usd) F.push({ tipo: t[0], categoria: t[1], concepto: v.concepto, casa: v.casa || "", cuenta: "", moneda: "USD", pagado: v.usd, totalUsd: r2(v.usd), nota: v.nota || "" });
    }
    return { mes: m.mes, tasa, filas: F };
  }
  app.get("/api/admin/gastos", checkAuth, (req, res) => { const G = leerG(); res.json({ catalogo: G.catalogo, meses: G.meses.slice().sort((a, b) => b.mes.localeCompare(a.mes)), tasaSugerida: (G.meses.slice().sort((a, b) => b.mes.localeCompare(a.mes))[0] || {}).tasa || 40 }); });
  app.post("/api/admin/gastos/servicio", checkAuth, (req, res) => {
    const b = req.body || {}, G = leerG(), n = String(b.nombre || "").trim().slice(0, 80), g = String(b.grupo || "Otros").trim().slice(0, 40) || "Otros";
    if (!n) return res.json({ ok: false, mensaje: "Poné el nombre del servicio." });
    G.catalogo.push({ id: "x" + Date.now().toString(36), g, n, casa: String(b.casa || "").trim().slice(0, 30), cuenta: String(b.cuenta || "").trim().slice(0, 40), medio: "", moneda: b.moneda === "USD" ? "USD" : "UYU" });
    res.json(guardarG(G) ? { ok: true, mensaje: "Servicio agregado." } : { ok: false, mensaje: "No pude guardar." });
  });
  app.post("/api/admin/gastos/quitar", checkAuth, (req, res) => {
    const G = leerG(); G.catalogo = G.catalogo.filter(c => c.id !== String((req.body || {}).id || ""));
    res.json(guardarG(G) ? { ok: true } : { ok: false });
  });
  app.post("/api/admin/gastos", checkAuth, async (req, res) => {
    const b = req.body || {}, mes = String(b.mes || "");
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return res.json({ ok: false, mensaje: "Elegí el mes." });
    const G = leerG(), tasa = numAR(b.tasa) || 40, pagos = {};
    for (const c of G.catalogo) {
      const it = (b.pagos || {})[c.id] || {};
      if (typeof it.cuenta === "string") c.cuenta = it.cuenta.trim().slice(0, 40);
      if (typeof it.medio === "string" && (MEDIOS.includes(it.medio) || it.medio === "")) c.medio = it.medio; // queda como medio habitual del servicio
      if (it.moneda === "USD" || it.moneda === "UYU") c.moneda = it.moneda;
      const m = numAR(it.monto);
      if (m != null) pagos[c.id] = { monto: m, moneda: c.moneda || "UYU", medio: c.medio || "", nota: String(it.nota || "").slice(0, 120) };
    }
    const variables = (Array.isArray(b.variables) ? b.variables : []).map(v => ({ concepto: String(v.concepto || "").trim().slice(0, 80), tipo: v.tipo === "inversion" ? "inversion" : "gasto", casa: String(v.casa || "").slice(0, 20), pesos: numAR(v.pesos), usd: numAR(v.usd), nota: String(v.nota || "").slice(0, 120) })).filter(v => v.concepto && (v.pesos != null || v.usd != null)).map(v => Object.assign(v, { pesos: v.pesos || 0, usd: v.usd || 0 }));
    const m = { mes, tasa, pagos, variables, actualizado: new Date().toISOString() }, i = G.meses.findIndex(x => x.mes === mes);
    if (i >= 0) G.meses[i] = m; else G.meses.push(m);
    if (!guardarG(G)) return res.json({ ok: false, mensaje: "No pude guardar." });
    const fz = filasGasto(G, m), totUsd = r2(fz.filas.reduce((t, f) => t + f.totalUsd, 0)), totUyu = r2(fz.filas.reduce((t, f) => t + (f.moneda === "USD" ? f.pagado * tasa : f.pagado), 0));
    let msg = "✅ Mes " + mes + " guardado.\nTotal: $ " + totUyu.toLocaleString("es-UY") + " (≈ USD " + totUsd + ")";
    if (process.env.SHEETS_URL) { const r = await planillaEnviar([], [], [fz]); msg += r.ok ? "\n📊 Cargado en la planilla (hoja Gastos Detalle)." : "\n⚠️ No se cargó en la planilla: " + r.mensaje; }
    res.json({ ok: true, mensaje: msg });
  });
  app.post("/api/admin/gastos/sincronizar", checkAuth, async (req, res) => {
    const G = leerG(), r = await planillaEnviar([], [], G.meses.map(m => filasGasto(G, m)));
    res.json(r.ok ? { ok: true, mensaje: "✅ Planilla de gastos actualizada." } : r);
  });
  app.get("/api/admin/planilla/estado", checkAuth, (req, res) => res.json({ conectada: !!(process.env.SHEETS_URL && process.env.SHEETS_CLAVE) }));
  app.post("/api/admin/reservas/editar", checkAuth, async (req, res) => {
    const b = req.body || {}, arr = leerRes(), r = arr.find(x => x.id === String(b.id || ""));
    if (!r) return res.json({ ok: false, mensaje: "No encontré esa reserva." });
    const t = (v, n) => String(v == null ? "" : v).slice(0, n).trim();
    { const tel = String(b.telefono == null ? "" : b.telefono).replace(/\D/g, ""); if (tel) { if (tel.length < 8 || tel.length > 15) return res.json({ ok: false, mensaje: "El teléfono no parece válido: poné el número completo con código de país (ej. 59899123456)." }); r.telefono = tel; } }
    r.cliente = t(b.cliente, 80) || r.cliente; r.total = t(b.total, 40); r.plataforma = t(b.plataforma, 20) || "WHATS"; r.pais = t(b.pais, 20); r.ciudad = t(b.ciudad, 40); r.estado = t(b.estado, 40); r.obs = t(b.obs, 200);
    { const cm = parseFloat(String(b.comision == null ? "" : b.comision).replace(",", ".")); r.comision = isNaN(cm) ? undefined : Math.max(0, Math.min(60, cm)); const ip = parseFloat(String(b.impuesto == null ? "" : b.impuesto).replace(",", ".")); r.impuesto = isNaN(ip) ? undefined : Math.max(0, Math.min(60, ip)); }
    r.autoElec = ["si", "no"].includes(b.autoElec) ? b.autoElec : r.autoElec; r.sillas = /^(si|no|[1-4])$/.test(String(b.sillas)) ? String(b.sillas) : r.sillas;
    guardarRes(arr); planillaDe(r.id).catch(() => {}); res.json({ ok: true, mensaje: "Guardado." });
  });
  app.post("/api/admin/reservas/excel-link", checkAuth, (req, res) => {
    const [d, h, a] = rangoDe(req.body || {}), exp = Date.now() + 10 * 60 * 1000;
    res.json({ url: SITE + "/wa-excel?e=" + exp + "&d=" + d + "&h=" + h + "&a=" + a + "&k=" + firmaExcel(exp, d, h, a) });
  });
  app.get("/wa-excel", (req, res) => {
    const exp = String(req.query.e || ""), d = String(req.query.d || ""), h = String(req.query.h || ""), a = String(req.query.a || ""), k = String(req.query.k || "");
    if (k.length !== 24 || Date.now() > +exp || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(firmaExcel(exp, d, h, a)))) return res.status(403).type("text/plain").send("Enlace vencido o no válido. Pedí el Excel de nuevo desde el panel.");
    const buf = xlsxReservas(filasReservas(d, h, a === "1"));
    res.set({ "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="reservas-casitas.xlsx"', "Cache-Control": "no-store" }).send(buf);
  });

  // Cancela una reserva registrada: la saca de la lista y libera sus noches (salvo las que cubra otra reserva de la lista)
  // Reserva ya cargada pero sin seña: libera las fechas y la deja como pendiente
  app.post("/api/admin/reservas/pasar-a-pendiente", checkAuth, (req, res) => {
    const id = String((req.body || {}).id || ""), arr = leerRes(), r = arr.find(x => x.id === id);
    if (!r) return res.json({ ok: false, mensaje: "No encontré esa reserva." });
    if (r.pendiente) return res.json({ ok: true, mensaje: "Esa reserva ya estaba pendiente de seña." });
    const resto = arr.filter(x => x.id !== id && !x.pendiente);
    let liberadas = 0;
    try {
      const cfg = readConfig(); cfg.availability = cfg.availability || {};
      for (const cid of (r.casas || [])) {
        const set = new Set(cfg.availability[cid] || []);
        for (let k = r.entrada; k < r.salida; k = dia(k, 1)) {
          const tapada = resto.some(x => x.casas.includes(cid) && x.entrada <= k && k < x.salida);
          if (!tapada && set.delete(k)) liberadas++;
        }
        cfg.availability[cid] = [...set].sort();
      }
      writeConfig(cfg);
    } catch (e) { return res.json({ ok: false, mensaje: "No pude liberar las fechas: " + e.message }); }
    planillaEnviar([], (r.casas || []).map(c => id + ":" + c)).catch(() => {});
    r.pendiente = true; delete r.confirmada; guardarRes(arr);
    res.json({ ok: true, mensaje: "⏳ Pasada a pendiente de seña: " + (r.cliente || r.telefono) + ", Casa " + r.casas.join("+") + ", " + fmtLargo(r.entrada) + " → " + fmtLargo(r.salida) + ". Se liberaron " + liberadas + " noches en el calendario." });
  });
  // Seña recibida: recién ahí se bloquean las fechas de una reserva pendiente
  app.post("/api/admin/reservas/confirmar-sena", checkAuth, async (req, res) => {
    const b = req.body || {}, id = String(b.id || ""), arr = leerRes(), r = arr.find(x => x.id === id);
    if (!r) return res.json({ ok: false, mensaje: "No encontré esa reserva." });
    if (!r.pendiente) return res.json({ ok: true, mensaje: "Esa reserva ya estaba confirmada." });
    let choque = [];
    try { const d = await disp(r.entrada, r.salida, 0); choque = (r.casas || []).filter(cid => { const c = (d.casas || []).find(x => Number(x.id) === Number(cid)); return c && !c.libre; }); } catch (e) {}
    if (choque.length && !b.forzar) return res.json({ ok: false, choque: true, mensaje: "⚠️ La Casa " + choque.join(" y ") + " ya figura ocupada en esas fechas (alguien la reservó mientras esperabas la seña). No bloqueé nada." });
    try { (r.casas || []).forEach(cid => bloquearFechas(cid, r.entrada, r.salida)); } catch (e) { return res.json({ ok: false, mensaje: "No pude bloquear las fechas: " + e.message }); }
    delete r.pendiente; r.confirmada = new Date().toISOString(); guardarRes(arr);
    let plan = null; if (process.env.SHEETS_URL) plan = await planillaEnviar([r]);
    res.json({ ok: true, mensaje: "✅ Seña recibida: fechas bloqueadas (Casa " + r.casas.join(" y ") + ", " + fmtLargo(r.entrada) + " → " + fmtLargo(r.salida) + ")." + (plan ? (plan.ok ? " 📊 Cargada en la planilla." : " ⚠️ No se cargó en la planilla: " + plan.mensaje) : "") });
  });
  app.post("/api/admin/reservas/cancelar", checkAuth, (req, res) => {
    const id = String((req.body || {}).id || "");
    const arr = leerRes(), r = arr.find(x => x.id === id);
    if (!r) return res.json({ ok: false, mensaje: "No encontré esa reserva." });
    const resto = arr.filter(x => x.id !== id);
    if (r.pendiente) { guardarRes(resto); return res.json({ ok: true, mensaje: "Reserva pendiente descartada: " + (r.cliente || r.telefono) + ", Casa " + r.casas.join("+") + ". No había fechas bloqueadas." }); }
    planillaEnviar([], r.casas.map(c => id + ":" + c)).catch(() => {});
    try {
      const cfg = readConfig();
      cfg.availability = cfg.availability || {};
      let liberadas = 0;
      for (const cid of r.casas) {
        const set = new Set(cfg.availability[cid] || []);
        for (let k = r.entrada; k < r.salida; k = dia(k, 1)) {
          const tapada = resto.some(x => x.casas.includes(cid) && x.entrada <= k && k < x.salida);
          if (!tapada && set.delete(k)) liberadas++;
        }
        cfg.availability[cid] = [...set].sort();
      }
      writeConfig(cfg);
      guardarRes(resto);
      res.json({ ok: true, mensaje: "Reserva cancelada: " + (r.cliente || r.telefono) + ", Casa " + r.casas.join("+") + ", " + fmtLargo(r.entrada) + " → " + fmtLargo(r.salida) + ". Se liberaron " + liberadas + " noches." });
    } catch (e) { res.json({ ok: false, mensaje: "No pude liberar las fechas: " + e.message }); }
  });
  // Mensaje de "detalles de la reserva" armado desde campos (mismo texto que el del bot)
  function detallesCampos(c) {
    const K = c.casas.length, solo3 = K === 1 && c.casas[0] === 3, hay3 = c.casas.includes(3);
    const mapa = solo3 ? MAPA_CASA3 : hay3 ? "Casa 3: " + MAPA_CASA3 + "\nCasas 1, 2 y 4: " + MAPA_OTRAS : MAPA_OTRAS;
    const total = c.total ? c.total + (K > 1 && c.total ? " por las " + K + " casas" : "") : "a confirmar";
    return [
      "¡Gracias por elegir Casitas Atlántida! 🏡", "",
      "✅ *DETALLES DE LA RESERVA*", "",
      "🏠 " + (K > 1 ? "Casas: " : "Casa: ") + c.casas.join(" y "),
      "📅 Entrada: " + fmtLargo(c.entrada) + " – desde 14:00 h",
      "📅 Salida: " + fmtLargo(c.salida) + " – hasta 10:00 h",
      "💰 Total: " + total,
      ...(c.sena ? ["💳 Seña para confirmar: " + c.sena, ...(c.saldo ? ["💵 Saldo restante: " + c.saldo] : []), "💬 Te enviamos a continuación los medios de pago para la seña."] : []),
      ...(c.pendiente ? ["", "⏳ *IMPORTANTE:* la reserva queda *confirmada recién cuando recibimos la seña*. Hasta entonces, las fechas siguen disponibles para otras personas, que pueden reservar antes."] : []), "",
      "🛏️ Incluye ropa de cama.",
      "🧴 Traer toallas personales.", "",
      "🚫 *CONDICIONES IMPORTANTES*", "",
      "• Alojamiento exclusivo para las personas declaradas.",
      "• No se permiten fiestas, eventos ni actividades comerciales. En Navidad y Fin de Año no hace falta coordinar con nosotros. Para un festejo excepcional (por ejemplo un cumpleaños con un par de invitados), coordiná antes con la administración indicando la cantidad de invitados.",
      "• Las visitas requieren autorización previa de la administración, aunque no pernocten.", "",
      "✅ *ACEPTACIÓN:* El huésped declara conocer, aceptar y comprometerse a cumplir estas condiciones durante toda su estadía.", "",
      "💬 La ubicación de la casa y las normas de estadía te las enviamos en el siguiente mensaje, para que las tengas a mano.",
    ].join("\n");
  }
  // Seña sugerida: una noche; si la estadía es grande (total > USD 1000) se pide el 30% del total (redondeado a 10 USD)
  function senaSugerida(unaNocheUSD, totalUSD) {
    const cfg = (readConfig().business || {}).sena || {};
    const umbral = cfg.umbralUSD || 1000, pct = cfg.pct || 30;
    if (totalUSD && totalUSD > umbral) return { usd: Math.max(unaNocheUSD, Math.round(totalUSD * pct / 100 / 10) * 10), regla: pct + "% del total (estadía de más de USD " + umbral + ")" };
    return { usd: unaNocheUSD, regla: "el valor de una noche" };
  }
  // Mensaje 2: medios de pago de la seña según el país del teléfono
  function mensajePagos(c) {
    const pais = /^598/.test(c.tel) ? "uy" : /^(54|55)/.test(c.tel) ? "arbr" : "otro";
    const falta = [], dato = (k, n) => { const v = envT(k); if (!v) falta.push(n); return v || "(datos de la cuenta)"; };
    const L = ["💳 *MEDIOS DE PAGO PARA LA SEÑA*", ""];
    if (c.sena) L.push("Monto de la seña: *" + c.sena + "*", "");
    L.push("Elegí la opción que te quede más cómoda:", "");
    if (pais === "uy") L.push("🏦 *Transferencia BROU*", dato("WA_PAGO_BROU", "WA_PAGO_BROU"), "", "🏪 *Red de Cobranzas (Abitab o Redpagos)*", dato("WA_PAGO_ABITAB", "WA_PAGO_ABITAB"));
    else L.push("🌎 *Prex* (Uruguay / Argentina / exterior)", dato("WA_PAGO_PREX", "WA_PAGO_PREX"));
    L.push("", "Una vez realizado el pago, enviame el comprobante por acá y la reserva queda confirmada ✅", "");
    const link = (c.casas.length === 1 && envT("WA_AIRBNB_CASA" + c.casas[0])) || envT("WA_AIRBNB_LINK");
    L.push("💡 Si preferís pagar con *tarjeta de crédito*, podés hacerlo reservando a través de Airbnb:" + (link ? "\n" + link : ""), "⚠️ El precio en Airbnb puede ser distinto al precio directo, porque incluye la comisión de servicio de la plataforma (15,5% + IVA).");
    return { texto: L.join("\n"), falta };
  }
  const idiomaDeTel = t => /^(598|54)/.test(t) ? "es" : /^55/.test(t) ? "pt" : t ? "en" : "es";
  // Vista previa y registro desde la página /registrar (con campos)
  app.post("/api/admin/reservas/nueva", checkAuth, async (req, res) => {
    const b = req.body || {};
    const casas = [...new Set((Array.isArray(b.casas) ? b.casas : []).map(Number))].filter(n => n >= 1 && n <= 4).sort();
    const fecha = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "";
    const entrada = fecha(b.entrada), salida = fecha(b.salida);
    const tel = telUY(b.telefono), nom1 = String(b.nombre || "").replace(/\s+/g, " ").trim().slice(0, 40), ape = String(b.apellido || "").replace(/\s+/g, " ").trim().slice(0, 40), nombre = (nom1 + " " + ape).trim();
    const idioma = /^(es|en|pt)$/.test(b.idioma) ? b.idioma : idiomaDeTel(tel);
    const pend = (b.pendiente === true || b.pendiente === "si") && b.plataforma !== "AIRBNB";
    const falta = [];
    if (!casas.length) falta.push("la casa");
    if (!entrada) falta.push("la fecha de entrada");
    if (!salida) falta.push("la fecha de salida");
    if (entrada && salida && salida <= entrada) falta.push("fechas válidas (la salida debe ser posterior a la entrada)");
    if (falta.length) return res.json({ ok: false, incompleto: true, mensaje: "Falta: " + falta.join(", ") + "." });
    const noches = nochesEntre(entrada, salida);
    let sugerido = null, ocupadas = [], minimo = null, tasa = null, unaNoche = null;
    try {
      const r2 = await disp(entrada, salida, 0);
      if (r2.sena && r2.sena.usd != null) unaNoche = r2.sena.usd * casas.length;
      if (r2.precioTotal) { sugerido = { usd: r2.precioTotal.usd * casas.length, uyu: r2.precioTotal.uyu * casas.length }; tasa = r2.precioTotal.usd ? r2.precioTotal.uyu / r2.precioTotal.usd : null; }
      ocupadas = casas.filter(id => { const c = (r2.casas || []).find(x => x.id === id); return c && !c.libre; });
      if (r2.cumpleMinimo === false) minimo = r2.minimoNoches;
    } catch (e) {}
    const n = totalNum(b.total), moneda = b.moneda === "UYU" ? "UYU" : "USD";
    const totalTxt = n == null ? "" : moneda === "UYU" ? "$ " + n + " UYU" : "USD " + n;
    const aprox = moneda === "USD" && n != null && tasa ? Math.round(n * tasa / 10) * 10 : null;
    const plat = ["WHATS", "AIRBNB", "BOOKING", "OTRO"].includes(b.plataforma) ? b.plataforma : "WHATS";
    const tasaX = tasa || TASA_DEF, aMoneda = usd => moneda === "UYU" ? Math.round(usd * tasaX) : usd;
    const totalUSDx = n == null ? (sugerido ? sugerido.usd : null) : moneda === "UYU" ? n / tasaX : n;
    let senaSug = null, senaN = null;
    if (plat !== "AIRBNB" && unaNoche != null) {
      const ss = senaSugerida(unaNoche, totalUSDx); senaSug = { usd: ss.usd, regla: ss.regla, valor: aMoneda(ss.usd) };
      senaN = b.senaAuto || b.sena === "" || b.sena == null ? senaSug.valor : totalNum(b.sena);
    } else if (plat !== "AIRBNB" && b.sena !== "" && b.sena != null) senaN = totalNum(b.sena);
    const senaTxt = senaN == null ? "" : moneda === "UYU" ? "$ " + senaN + " UYU" : "USD " + senaN;
    const senaAprox = senaN != null && moneda === "USD" ? Math.round(senaN * tasaX / 10) * 10 : null;
    const saldoTxt = senaN != null && n != null && n > senaN ? (moneda === "UYU" ? "$ " + (n - senaN) + " UYU" : "USD " + (n - senaN)) : "";
    const detRegistro = detallesCampos({ casas, entrada, salida, total: totalTxt, aprox });
    const detEs = detallesCampos({ casas, entrada, salida, total: totalTxt, aprox, sena: senaTxt, senaAprox, saldo: saldoTxt, pendiente: pend });
    const detalles = IDIOMAS.traducir(detEs, idioma);
    const pg = senaTxt ? mensajePagos({ tel, casas, sena: senaTxt }) : { texto: "", falta: [] };
    const pagos = pg.texto ? IDIOMAS.traducir(pg.texto, idioma) : "";
    const base = { noches, sugerido, ocupadas, minimo, detalles, idioma, pagos, faltanDatosPago: pg.falta, senaSug, senaUsada: senaN, plataforma: plat };
    if (!b.registrar) return res.json(Object.assign({ ok: true, preview: true }, base));
    if (!tel || tel.length < 8) return res.json(Object.assign({ ok: false, mensaje: "Falta el teléfono del cliente (con código de país si no es de Uruguay)." }, base));
    if (!nom1 || !ape) return res.json(Object.assign({ ok: false, mensaje: "Falta el " + (!nom1 ? "nombre" : "apellido") + " del cliente." }, base));
    let out = "";
    await registrarReserva(detRegistro + "\nCliente: " + nombre + " " + tel, async m => { out = m; }, { sinBloquear: pend });
    const ok = /Reserva registrada|Ya la tenía/.test(out);
    if (ok) {
      const arr = leerRes(), r = arr.find(x => x.telefono === tel && x.entrada === entrada && x.salida === salida);
      if (r) { r.plataforma = ["WHATS", "AIRBNB", "BOOKING", "OTRO"].includes(b.plataforma) ? b.plataforma : "WHATS"; { const ip = parseFloat(String(b.impuesto == null ? "" : b.impuesto).replace(",", ".")); r.impuesto = isNaN(ip) ? undefined : Math.max(0, Math.min(60, ip)); } if (tasa) r.tasa = Math.round(tasa * 100) / 100; const cm = parseFloat(String(b.comision == null ? "" : b.comision).replace(",", ".")); r.comision = isNaN(cm) ? undefined : Math.max(0, Math.min(60, cm)); if (b.personas) r.personas = Math.max(1, Math.min(20, +b.personas || 0)) || undefined; if (totalTxt) r.total = totalTxt; r.idioma = idioma; r.nombre = nom1; r.apellido = ape;
        { const sn = Math.max(0, Math.min(4, parseInt(b.sillas, 10) || 0)), extra = ["bebe", "nino", "persona"].includes(b.extra) ? b.extra : "";
          r.mascota = b.mascota === "si" ? "si" : "no"; r.extra = extra; r.autoElec = b.carga === "si" ? "si" : "no"; r.sillas = sn ? String(sn) : "no";
          r.obs = [r.mascota === "si" ? "mascota" : "", { bebe: "bebé", nino: "niño", persona: "persona extra" }[extra] || ""].filter(Boolean).join(", "); }
         if (senaTxt) { r.sena = senaTxt; r.senaMonto = senaN; r.saldo = saldoTxt; }
         { const tt = (v, n) => String(v == null ? "" : v).slice(0, n).trim(); if (b.pais) r.pais = tt(b.pais, 20); if (b.estado) r.estado = tt(b.estado, 40); if (b.ciudad) r.ciudad = tt(b.ciudad, 40); }
         guardarRes(arr); }
    }
    let planilla = null;
    if (ok && !pend && process.env.SHEETS_URL) { const r2 = leerRes().find(x => x.telefono === tel && x.entrada === entrada && x.salida === salida); if (r2) planilla = await planillaEnviar([r2]); }
    res.json(Object.assign({ ok, planilla, mensaje: out.replace(/\*/g, "") + (planilla ? (planilla.ok ? "\n📊 Cargada en la planilla." : "\n⚠️ No se cargó en la planilla: " + planilla.mensaje) : ""), enlace: ok ? "https://wa.me/" + tel + "?text=" + encodeURIComponent(detalles) : "" }, base));
  });
  // Prueba del mensaje de check-out desde /registrar (solo lo devuelve para verlo, no envía nada)
  app.get("/api/admin/salida-prueba", checkAuth, (req, res) => {
    const casas = String(req.query.casas || "1").split(",").map(Number).filter(n => n >= 1 && n <= 4), n = Math.max(0, Math.min(3, parseInt(req.query.n, 10) || 0)), p = parseInt(req.query.p, 10) || 110;
    res.json({ mensaje: mensajeSalida({ cliente: "María", casas: casas.length ? casas : [1], salida: dia(hoyUY(), 1), idioma: String(req.query.idioma || "es"), telefono: "" }, { n, noche: p, usd: p * n * casas.length }) });
  });
  // 3.er mensaje: botones de ubicación y normas, enviados por el bot (solo llega si el cliente escribió en las últimas 24 h)
  app.post("/api/admin/reservas/botones", checkAuth, async (req, res) => {
    const b = req.body || {}, tel = telUY(b.telefono);
    if (!tel || tel.length < 8) return res.json({ ok: false, mensaje: "Falta el teléfono." });
    const idioma = /^(es|en|pt)$/.test(b.idioma) ? b.idioma : idiomaDeTel(tel);
    const s = sessions[tel] || (sessions[tel] = { step: "inicio", d: {}, ts: Date.now() });
    s.lang = idioma; save();
    const t0 = Date.now(), ok0 = await infoBotones(tel);
    let ok = !!ok0;
    if (ok) { // WhatsApp acepta el envío y recién después avisa si no pudo entregarlo (ej. pasaron más de 24 h): esperamos ese aviso unos segundos
      const fin = tel.slice(-8);
      for (let i = 0; i < 16 && ok; i++) {
        await new Promise(r => setTimeout(r, 500));
        if (Object.keys(fallos).some(k => k.slice(-8) === fin && fallos[k].ts >= t0)) ok = false;
      }
    }
    const cs = (Array.isArray(b.casas) ? b.casas : []).map(Number).filter(n => n >= 1 && n <= 4), otras = cs.filter(c => c !== 3);
    const L = [];
    if (!cs.length || otras.length) L.push("📍 " + (otras.length > 1 ? "Casas " + otras.join(" y ") : otras.length ? "Casa " + otras[0] : "Casas 1, 2 y 4") + ": " + MAPA_OTRAS);
    if (cs.includes(3)) L.push("📍 Casa 3: " + MAPA_CASA3);
    L.push("📖 Normas de estadía: " + NORMAS);
    const enlace = "https://wa.me/" + tel + "?text=" + encodeURIComponent(IDIOMAS.traducir(L.join("\n"), idioma));
    if (ok) return res.json({ ok: true, mensaje: "✅ Mensaje con botones enviado. Si el cliente no te escribió en las últimas 24 h, WhatsApp puede no entregarlo: en ese caso usá el enlace.", enlace });
    res.json({ ok: false, mensaje: "WhatsApp no entregó los botones (el cliente no te escribió en las últimas 24 horas). Te dejo el mismo contenido como enlaces para mandar a mano.", enlace: "https://wa.me/" + tel + "?text=" + encodeURIComponent(IDIOMAS.traducir(L.join("\n"), idioma)) });
  });
  // Comisión de cada plataforma e impuesto (IRPF/IRNR, anticipo DGI) en %. Se pueden cambiar en config.business.comisiones / config.business.impuestos
  const COMIS = () => Object.assign({ WHATS: 0, AIRBNB: 18.91, BOOKING: 15, OTRO: 0 }, ((readConfig().business || {}).comisiones) || {});
  const IMPTOS = () => Object.assign({ WHATS: 0, AIRBNB: 10.5, BOOKING: 10.5, OTRO: 0 }, ((readConfig().business || {}).impuestos) || {});
  app.get("/api/admin/comisiones", checkAuth, (req, res) => res.json({ comisiones: COMIS(), impuestos: IMPTOS() }));
  const TASA_DEF = 40;
  const totalUSDde = r => { const n = totalNum(r.total); if (n == null) return null; return /uyu|\$/i.test(String(r.total)) && !/usd|u\$s/i.test(String(r.total)) ? n / (r.tasa || TASA_DEF) : n; };
  const impuestoPct = r => typeof r.impuesto === "number" ? r.impuesto : (IMPTOS()[r.plataforma || "WHATS"] || 0);
  const comisionPct = r => typeof r.comision === "number" ? r.comision : (COMIS()[r.plataforma || "WHATS"] || 0);
  // Resumen por mes (según el mes de la entrada): total, comisión e impuesto a pagar a DGI
  app.get("/api/admin/impuestos", checkAuth, (req, res) => {
    const meses = {};
    for (const r of leerRes().filter(x => !x.pendiente)) {
      const usd = totalUSDde(r), mes = r.entrada.slice(0, 7);
      const m = meses[mes] = meses[mes] || { mes, reservas: [], totalUSD: 0, comisionUSD: 0, impuestoUSD: 0, impuestoUYU: 0, directasN: 0, directasUSD: 0 };
      const imp = impuestoPct(r);
      if (!imp) { if (usd != null) { m.directasN++; m.directasUSD += usd; } continue; }
      const com = usd == null ? 0 : usd * comisionPct(r) / 100, iu = usd == null ? 0 : usd * imp / 100, tasa = r.tasa || TASA_DEF;
      m.reservas.push({ entrada: r.entrada, salida: r.salida, casas: r.casas, cliente: r.cliente, plataforma: r.plataforma || "", totalUSD: usd == null ? null : Math.round(usd * 100) / 100, impuestoPct: imp, impuestoUSD: Math.round(iu * 100) / 100 });
      m.totalUSD += usd || 0; m.comisionUSD += com; m.impuestoUSD += iu; m.impuestoUYU += iu * tasa;
    }
    const out = Object.values(meses).filter(m => m.reservas.length || m.directasN).sort((a, b) => b.mes.localeCompare(a.mes)).map(m => {
      const [y, mm] = m.mes.split("-").map(Number), ny = mm === 12 ? y + 1 : y, nm = mm === 12 ? 1 : mm + 1;
      const r2 = x => Math.round(x * 100) / 100;
      return Object.assign(m, { totalUSD: r2(m.totalUSD), comisionUSD: r2(m.comisionUSD), impuestoUSD: r2(m.impuestoUSD), impuestoUYU: Math.round(m.impuestoUYU), directasUSD: r2(m.directasUSD), paga: ny + "-" + String(nm).padStart(2, "0") });
    });
    res.json(out);
  });
  app.get("/api/admin/reservas", checkAuth, (req, res) => {
    const hoy = hoyUY();
    res.json(leerRes().filter(r => r.salida >= hoy).sort((x, y) => x.entrada.localeCompare(y.entrada)).map(r => Object.assign({}, r, {
      enlaceD: "https://wa.me/" + r.telefono + "?text=" + encodeURIComponent(IDIOMAS.traducir(detallesCampos({ casas: r.casas, entrada: r.entrada, salida: r.salida, total: r.total || "", pendiente: !!r.pendiente }), r.idioma || idiomaDeTel(r.telefono))),
      enlaceA: !r.pendiente && mensajeAcceso(r, "A") ? urlEnviar(r.id, "A") : "", enlaceS: !r.pendiente && (r.casas || []).length ? urlEnviar(r.id, "S") : "", enlaceB: !r.pendiente && !CLAVES_ANTES && mensajeAcceso(r, "B") ? urlEnviar(r.id, "B") : "",
    })));
  });
  // Para disparar el resumen a mano o desde un servicio externo que despierte el servidor cada mañana:
  // /wa-resumen?clave=TU_WA_VERIFY_TOKEN  (agregá &forzar=1 para recibirlo aunque ya se haya enviado hoy)
  app.get("/wa-resumen", async (req, res) => {
    if (!VERIFY || req.query.clave !== VERIFY) return res.status(403).type("text/plain").send("Clave incorrecta.");
    if (req.query.forzar) { const ok = await enviarResumen(true); await recordatoriosAcceso(); await recordatoriosSalida(); return res.type("text/plain").send(ok ? "Resumen enviado." : "Nada para enviar."); }
    await revisarResumenDiario();
    res.type("text/plain").send("Revisado.");
  });
  setInterval(revisarResumenDiario, 10 * 60 * 1000);
  // Prueba del mensaje de check-out (solo lo muestra en pantalla, no envía nada):
  // /wa-salida-prueba?clave=TU_WA_VERIFY_TOKEN&casas=1,2&idioma=en&n=1   (n = noches extra libres para la oferta, 0 = sin oferta)
  app.get("/wa-salida-prueba", (req, res) => {
    if (!VERIFY || req.query.clave !== VERIFY) return res.status(403).type("text/plain").send("Clave incorrecta.");
    const casas = String(req.query.casas || "1").split(",").map(Number).filter(n => n >= 1 && n <= 4), n = Math.max(0, Math.min(3, parseInt(req.query.n, 10) || 0)), p = parseInt(req.query.p, 10) || 110;
    res.type("text/plain; charset=utf-8").send(mensajeSalida({ cliente: String(req.query.nombre || "María"), casas: casas.length ? casas : [1], salida: dia(hoyUY(), 1), idioma: String(req.query.idioma || "es"), telefono: "" }, { n, noche: p, usd: p * n * casas.length }));
  });
  setInterval(revisarSalidas, 10 * 60 * 1000);
  app.get("/wa-confirmar", async (req, res) => {
    res.set("X-Robots-Tag", "noindex");
    const pag = (t, m) => res.type("html").send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:18px/1.5 -apple-system,sans-serif;max-width:520px;margin:48px auto;padding:0 20px"><h2>' + t + "</h2><p>" + m + "</p></body>");
    const c = String(req.query.c || "").replace(/\D/g, "");
    if (!c || String(req.query.k || "") !== firma(c)) return pag("Enlace no válido", "Este enlace no es correcto o está vencido.");
    let leads = [];
    try { leads = JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8")); } catch (e) {}
    const lead = leads.filter(l => l.tipo === "documentacion" && l.cliente === c).pop();
    if (!lead) return pag("No encontré la reserva", "No hay una reserva pendiente para ese cliente.");
    const d = lead.d, clave = c + ":" + d.entrada + ":" + d.salida, cf = leerConf();
    if (cf[clave]) return pag("Ya estaba confirmada ✅", "Esta reserva ya se confirmó antes. No se envió nada de nuevo.");
    try {
      const r2 = await disp(d.entrada, d.salida, d.personas);
      if (!casasIds(d).every(id => { const c2 = (r2.casas || []).find(x => x.id === id); return !!(c2 && c2.libre); })) return pag("Ojo: la casa figura ocupada ⚠️", "Esas fechas ya están ocupadas en tu calendario (en alguna de las casas). No confirmé nada. Revisalo antes de avisarle al cliente.");
    } catch (e) {}
    try { bloquearTodas(d); registrarDesdeBot(d, c); } catch (e) { return pag("No pude bloquear las fechas", "Probá de nuevo en un rato."); }
    await phoneCtx.run(lead.phoneId || PHONE_ID, async () => { await text(c, detallesReserva(d)); await infoBotones(c); });
    cf[clave] = new Date().toISOString();
    try { fs.writeFileSync(CONF_FILE, JSON.stringify(cf)); } catch (e) {}
    pag("Reserva confirmada ✅", "Bloqueé " + d.casaNombre + " del " + d.entrada + " al " + d.salida + " y le envié los detalles al cliente (+" + c + ").");
  });

  app.get("/api/admin/leads", checkAuth, (req, res) => {
    try { res.json(JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8"))); } catch (e) { res.json([]); }
  });

  console.log("[wa] asistente de WhatsApp " + (TOKEN && PHONE_ID ? "activo" : "sin configurar (faltan WA_TOKEN / WA_PHONE_ID)"));
  return { parseDates, handle };
};
