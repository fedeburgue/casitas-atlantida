/* Casitas Atlántida · idiomas del sitio (es / en / pt)
   - Traduce lo que se ve en pantalla sin tocar el contenido original (que sigue en español).
   - Los textos que el dueño edita en el panel se traducen con /translations.json (opcional).
   - Abrí el sitio con ?faltantes=1 para ver la lista de textos sin traducir. */
(function () {
  "use strict";
  var D = {};   // español exacto -> [en, pt]
  var R = [];   // reglas: [regex, en, pt]
  function X(es, en, pt) { D[es] = [en, pt]; }
  function Rg(re, en, pt) { R.push([re, en, pt]); }
  var pl = function (n, s, p) { return String(n) === "1" ? s : p; };

  /* ---- interfaz ---- */
  X("Inicio", "Home", "Início"); X("Casitas", "Cottages", "Casinhas"); X("Locación", "Location", "Localização"); X("Contacto", "Contact", "Contato");
  X("Reservas online", "Book online", "Reservas online");
  X("Tu descanso junto al mar en Casitas Atlántida", "Your seaside getaway at Casitas Atlántida", "Seu descanso à beira-mar na Casitas Atlántida");
  X("Disponible Verano 26/27", "Available Summer 26/27", "Disponível Verão 26/27");
  X("atlántida, uruguay", "atlántida, uruguay", "atlántida, uruguai");
  X("Atlántida, Canelones — frente al mar", "Atlántida, Canelones — by the sea", "Atlántida, Canelones — de frente para o mar");
  X("Cuatro casitas.", "Four cottages.", "Quatro casinhas."); X("Un mismo horizonte.", "One horizon.", "Um mesmo horizonte.");
  X("Alquiler temporal en Atlántida. Elegí la casita que mejor se adapta a tu grupo, revisá disponibilidad y reservá directo por WhatsApp.", "Vacation rentals in Atlántida. Choose the cottage that best suits your group, check availability and book directly through WhatsApp.", "Aluguel de temporada em Atlántida. Escolha a casinha que melhor se adapta ao seu grupo, veja a disponibilidade e reserve direto pelo WhatsApp.");
  X("sobre nosotros", "about us", "sobre nós"); X("Un descanso junto al mar", "A rest by the sea", "Um descanso à beira-mar");
  X("Ubicadas a pocas cuadras de la playa, en un entorno residencial tranquilo y con una plaza frente al predio, nuestras casitas ofrecen comodidad, privacidad y servicios para disfrutar de una estadía placentera en Atlántida.", "Located a few blocks from the beach, in a quiet residential area with a square in front of the property, our cottages offer comfort, privacy and services to enjoy a pleasant stay in Atlántida.", "Localizadas a poucas quadras da praia, em um ambiente residencial tranquilo e com uma praça em frente ao terreno, nossas casinhas oferecem conforto, privacidade e serviços para aproveitar uma estadia agradável em Atlántida.");
  X("Cada casita tiene dos dormitorios, jardín privado con parrillero y todo lo necesario para sentirte como en casa.", "Each cottage has two bedrooms, a private garden with a grill and everything you need to feel at home.", "Cada casinha tem dois quartos, jardim privativo com churrasqueira e tudo o que você precisa para se sentir em casa.");
  X("Ver las casitas", "See the cottages", "Ver as casinhas");
  X("comodidades", "amenities", "comodidades"); X("Todo lo que necesitás", "Everything you need", "Tudo o que você precisa");
  X("En cada casita", "In every cottage", "Em cada casinha"); X("En el exterior", "Outdoors", "Área externa");
  X("Dos dormitorios", "Two bedrooms", "Dois quartos"); X("Aire acondicionado", "Air conditioning", "Ar-condicionado");
  X("Smart TV con acceso a plataformas de streaming", "Smart TV with streaming platforms", "Smart TV com plataformas de streaming");
  X("Conexión Wi-Fi", "Wi-Fi connection", "Conexão Wi-Fi"); X("Ropa de cama incluida", "Bed linen included", "Roupa de cama inclusa");
  X("Jardín privado con parrillero", "Private garden with grill", "Jardim privativo com churrasqueira"); X("Mobiliario exterior", "Outdoor furniture", "Móveis externos");
  X("Ducha al aire libre con agua fría y caliente", "Outdoor shower with hot and cold water", "Chuveiro externo com água fria e quente");
  X("Estacionamiento privado, dentro de un predio cerrado", "Private parking inside a gated property", "Estacionamento privativo, dentro de um terreno fechado");
  X("Servicio de playa en verano: sillas y sombrilla", "Beach service in summer: chairs and umbrella", "Serviço de praia no verão: cadeiras e guarda-sol");
  X("Estación de carga gratuita para vehículos eléctricos durante el verano", "Free electric vehicle charging station during summer", "Estação de carga gratuita para veículos elétricos durante o verão");
  X("Importante: los huéspedes deberán traer sus propias toallas personales.", "Important: guests must bring their own personal towels.", "Importante: os hóspedes devem trazer suas próprias toalhas pessoais.");
  X("locación", "location", "localização"); X("Atlántida", "Atlántida", "Atlántida");
  X("Un tranquilo balneario de la costa de Canelones, ideal para descansar a pocas cuadras del mar.", "A quiet seaside resort on the Canelones coast, ideal for resting a few blocks from the sea.", "Um balneário tranquilo na costa de Canelones, ideal para descansar a poucas quadras do mar.");
  X("Edén Rock", "Edén Rock", "Edén Rock"); X("Una de las playas para disfrutar del mar durante tu estadía.", "One of the beaches to enjoy the sea during your stay.", "Uma das praias para aproveitar o mar durante a sua estadia.");
  X("Playa Brava", "Playa Brava", "Playa Brava"); X("Otra playa para recorrer y disfrutar del mar durante tu estadía.", "Another beach to explore and enjoy the sea during your stay.", "Outra praia para passear e aproveitar o mar durante a sua estadia.");
  X("huéspedes", "guests", "hóspedes"); X("La voz de nuestros huéspedes", "What our guests say", "A voz dos nossos hóspedes");
  X("Leer más reseñas en Airbnb →", "Read more reviews on Airbnb →", "Ler mais avaliações no Airbnb →");
  X("casitas", "cottages", "casinhas"); X("Elegí tu casita", "Choose your cottage", "Escolha sua casinha");
  X("Cada casita tiene su propia personalidad, capacidad y vista. Tocá \"Ver casita\" para conocer fotos, precio y disponibilidad real.", "Each cottage has its own personality, capacity and view. Tap \"See cottage\" to view photos, price and real availability.", "Cada casinha tem sua própria personalidade, capacidade e vista. Toque em \"Ver casinha\" para conhecer fotos, preço e disponibilidade real.");
  X("Ver casita", "See cottage", "Ver casinha"); X("Reservar", "Book", "Reservar"); X("Casa", "House", "Casa");
  X("Frente al mar", "Beachfront", "Frente para o mar"); X("Con parrillero", "With grill", "Com churrasqueira"); X("Vista al faro", "Lighthouse view", "Vista para o farol"); X("Pet friendly", "Pet friendly", "Pet friendly");
  X("A metros de la playa, con deck de madera y vista abierta al horizonte. Ideal para parejas o familias chicas que buscan silencio y aire de mar.", "Meters from the beach, with a wooden deck and open view of the horizon. Ideal for couples or small families seeking quiet and sea air.", "A metros da praia, com deck de madeira e vista aberta para o horizonte. Ideal para casais ou famílias pequenas que buscam silêncio e ar do mar.");
  X("Casa amplia con parrillero y patio cerrado, pensada para grupos y familias grandes. A 5 minutos caminando de la rambla.", "Spacious house with a grill and enclosed patio, designed for groups and large families. 5 minutes' walk from the promenade.", "Casa ampla com churrasqueira e pátio fechado, pensada para grupos e famílias grandes. A 5 minutos a pé da orla.");
  X("La más íntima de las cuatro. Perfecta para una escapada de a dos, con balcón con vista al faro de Atlántida.", "The coziest of the four. Perfect for a getaway for two, with a balcony overlooking the Atlántida lighthouse.", "A mais íntima das quatro. Perfeita para uma escapada a dois, com varanda com vista para o farol de Atlántida.");
  X("Casa luminosa con jardín, apta para mascotas. A dos cuadras de la playa y cerca de los comercios del centro.", "Bright house with a garden, pet-friendly. Two blocks from the beach and close to the shops downtown.", "Casa iluminada com jardim, aceita pets. A duas quadras da praia e perto do comércio do centro.");
  X("Cerrar ✕", "Close ✕", "Fechar ✕"); X("Disponible", "Available", "Disponível"); X("Reservado", "Booked", "Reservado"); X("Ocupado", "Occupied", "Ocupado"); X("Tu estadía", "Your stay", "Sua estadia");
  X("Cómo llegar", "Directions", "Como chegar"); X("Ver más fotos e información en Airbnb", "See more photos and information on Airbnb", "Ver mais fotos e informações no Airbnb"); X("Ver en Airbnb", "View on Airbnb", "Ver no Airbnb");
  X("cómo pagar", "how to pay", "como pagar"); X("Medios de pago", "Payment methods", "Formas de pagamento");
  X("Coordinamos el medio de pago directamente por WhatsApp al confirmar tu reserva.", "We arrange the payment method directly through WhatsApp when confirming your booking.", "Combinamos a forma de pagamento diretamente pelo WhatsApp ao confirmar sua reserva.");
  X("Transferencia bancaria", "Bank transfer", "Transferência bancária");
  X("Transferencia o depósito a cuenta bancaria en pesos o dólares. Te enviamos los datos por WhatsApp al confirmar.", "Transfer or deposit to a bank account in pesos or dollars. We send you the details via WhatsApp when confirming.", "Transferência ou depósito em conta bancária em pesos ou dólares. Enviamos os dados pelo WhatsApp ao confirmar.");
  X("Efectivo", "Cash", "Dinheiro"); X("Pago en efectivo al check-in, en pesos uruguayos o dólares.", "Cash payment at check-in, in Uruguayan pesos or dollars.", "Pagamento em dinheiro no check-in, em pesos uruguaios ou dólares.");
  X("Mercado Pago", "Mercado Pago", "Mercado Pago"); X("Pago con tarjeta o dinero en cuenta a través del link de Mercado Pago.", "Payment by card or account balance through the Mercado Pago link.", "Pagamento com cartão ou saldo em conta através do link do Mercado Pago.");
  X("contacto", "contact", "contato"); X("¡Te esperamos!", "We're waiting for you!", "Esperamos você!"); X("Ubicación", "Location", "Localização");
  X("WhatsApp", "WhatsApp", "WhatsApp"); X("Email", "Email", "E-mail"); X("Instagram", "Instagram", "Instagram");
  X("reservas online", "online booking", "reservas online"); X("Consultá disponibilidad", "Check availability", "Consulte a disponibilidade");
  X("Elegí la casita y las fechas de tu estadía. Te mostramos al instante si está disponible y cuánto cuesta.", "Choose the cottage and your stay dates. We instantly show you if it's available and how much it costs.", "Escolha a casinha e as datas da sua estadia. Mostramos na hora se está disponível e quanto custa.");
  X("Casita", "Cottage", "Casinha"); X("Check in", "Check-in", "Check-in"); X("Check out", "Check-out", "Check-out"); X("Huéspedes", "Guests", "Hóspedes");
  X("Tocá primero el día de entrada y después el de salida.", "Tap the check-in day first, then the check-out day.", "Toque primeiro o dia de entrada e depois o de saída.");
  X("Cualquiera", "Any", "Qualquer"); X("Consultar", "Check", "Consultar");
  X("Casitas Atlántida · Reservas directas, sin intermediarios", "Casitas Atlántida · Direct bookings, no middlemen", "Casitas Atlántida · Reservas diretas, sem intermediários");
  X("Medios de pago", "Payment methods", "Formas de pagamento");
  X("Estadía mínima de 2 noches todo el año; en verano puede ser mayor. Elegí tus fechas en Reservar para ver la disponibilidad y el precio.", "Minimum stay of 2 nights all year; in summer it may be longer. Choose your dates in Book to see availability and price.", "Estadia mínima de 2 noites o ano todo; no verão pode ser maior. Escolha suas datas em Reservar para ver a disponibilidade e o preço.");
  X("Elegí tu fecha de entrada y de salida para ver la disponibilidad y el precio.", "Choose your check-in and check-out dates to see availability and price.", "Escolha suas datas de entrada e saída para ver a disponibilidade e o preço.");
  X("¡Disponible!", "Available!", "Disponível!"); X("Precio estimado de la estadía", "Estimated price of the stay", "Preço estimado da estadia");
  X("Reservar por WhatsApp", "Book via WhatsApp", "Reservar pelo WhatsApp"); X("La reserva se confirma por WhatsApp.", "The booking is confirmed via WhatsApp.", "A reserva é confirmada pelo WhatsApp.");
  X("La tarifa para estas fechas se confirma por WhatsApp.", "The rate for these dates is confirmed via WhatsApp.", "A tarifa para essas datas é confirmada pelo WhatsApp.");
  X("La salida tiene que ser posterior a la entrada", "Check-out must be after check-in", "A saída precisa ser posterior à entrada");
  X("No disponible", "Not available", "Indisponível"); X("Sí están disponibles para esas fechas:", "These are available for those dates:", "Estas estão disponíveis para essas datas:");
  X("Ninguna casita está disponible en esas fechas. Probá con otras fechas.", "No cottage is available on those dates. Try other dates.", "Nenhuma casinha está disponível nessas datas. Tente outras datas.");
  X("Todas", "All", "Todas"); X("Próximamente más fotos", "More photos coming soon", "Em breve mais fotos"); X("Consultar disponibilidad", "Check availability", "Consultar disponibilidade");
  X("Reservada en Airbnb: se libera desde Airbnb", "Booked on Airbnb: it can only be freed from Airbnb", "Reservada no Airbnb: é liberada pelo Airbnb");
  X("por noche", "per night", "por noite"); X("por noche en verano", "per night in summer", "por noite no verão");
  X("Mes", "Month", "Mês");
  /* ---- atributos ---- */
  X("Foto anterior", "Previous photo", "Foto anterior"); X("Foto siguiente", "Next photo", "Próxima foto"); X("Mes anterior", "Previous month", "Mês anterior"); X("Mes siguiente", "Next month", "Próximo mês");
  X("Mapa de ubicación", "Location map", "Mapa de localização"); X("Escribinos por WhatsApp", "Write to us on WhatsApp", "Escreva para nós no WhatsApp"); X("Ver en pantalla completa", "View full screen", "Ver em tela cheia"); X("Cerrar", "Close", "Fechar");
  /* ---- reglas con datos ---- */
  var MEN = { enero: "January", febrero: "February", marzo: "March", abril: "April", mayo: "May", junio: "June", julio: "July", agosto: "August", septiembre: "September", octubre: "October", noviembre: "November", diciembre: "December" };
  var MPT = { enero: "janeiro", febrero: "fevereiro", marzo: "março", abril: "abril", mayo: "maio", junio: "junho", julio: "julho", agosto: "agosto", septiembre: "setembro", octubre: "outubro", noviembre: "novembro", diciembre: "dezembro" };
  Rg(/^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) (\d{4})$/, function (m) { return MEN[m[1]] + " " + m[2]; }, function (m) { return MPT[m[1]] + " " + m[2]; });
  Rg(/^(\d+) noches?$/, function (m) { return m[1] + " " + pl(m[1], "night", "nights"); }, function (m) { return m[1] + " " + pl(m[1], "noite", "noites"); });
  Rg(/^(\d+(?:\s*-\s*\d+)?) personas?$/, function (m) { return m[1] + " " + (m[1] === "1" ? "person" : "people"); }, function (m) { return m[1] + " " + (m[1] === "1" ? "pessoa" : "pessoas"); });
  Rg(/^(\d+) dormitorios?$/, function (m) { return m[1] + " " + pl(m[1], "bedroom", "bedrooms"); }, function (m) { return m[1] + " " + pl(m[1], "quarto", "quartos"); });
  Rg(/^(\d+) baños?$/, function (m) { return m[1] + " " + pl(m[1], "bathroom", "bathrooms"); }, function (m) { return m[1] + " " + pl(m[1], "banheiro", "banheiros"); });
  Rg(/^Desde USD (.+)$/, function (m) { return "From USD " + m[1]; }, function (m) { return "A partir de USD " + m[1]; });
  Rg(/^Estadía mínima de (\d+) noches$/, function (m) { return "Minimum stay of " + m[1] + " nights"; }, function (m) { return "Estadia mínima de " + m[1] + " noites"; });
  Rg(/^Estadía mínima de (\d+) noches todo el año; en verano puede ser mayor\. Elegí tus fechas en Reservar para ver la disponibilidad y el precio\.$/, function (m) { return "Minimum stay of " + m[1] + " nights all year; in summer it may be longer. Choose your dates in Book to see availability and price."; }, function (m) { return "Estadia mínima de " + m[1] + " noites o ano todo; no verão pode ser maior. Escolha suas datas em Reservar para ver a disponibilidade e o preço."; });
  Rg(/^Para esas fechas hay que reservar al menos (\d+) noches\. Probá con una fecha de salida más tarde\.$/, function (m) { return "For those dates you must book at least " + m[1] + " nights. Try a later check-out date."; }, function (m) { return "Para essas datas é preciso reservar pelo menos " + m[1] + " noites. Tente uma data de saída mais tarde."; });
  Rg(/^Esta casita admite hasta (\d+) personas\.$/, function (m) { return "This cottage sleeps up to " + m[1] + " people."; }, function (m) { return "Esta casinha acomoda até " + m[1] + " pessoas."; });
  Rg(/^(.+) no está disponible en esas fechas\.$/, function (m) { return m[1] + " is not available on those dates."; }, function (m) { return m[1] + " não está disponível nessas datas."; });
  Rg(/^(.+?) · del (\S+) al (\S+) · (\d+) noches? · (\d+) huéspedes?$/, function (m) { return m[1] + " · from " + m[2] + " to " + m[3] + " · " + m[4] + " " + pl(m[4], "night", "nights") + " · " + m[5] + " " + pl(m[5], "guest", "guests"); }, function (m) { return m[1] + " · de " + m[2] + " a " + m[3] + " · " + m[4] + " " + pl(m[4], "noite", "noites") + " · " + m[5] + " " + pl(m[5], "hóspede", "hóspedes"); });
  Rg(/^Reservas online — (.+)$/, function (m) { return "Book online — " + m[1]; }, function (m) { return "Reservas online — " + m[1]; });
  /* mensaje que se le manda al dueño por WhatsApp: se escribe en el idioma del cliente */
  Rg(/^Hola! Quiero consultar por disponibilidad en (.+)\.$/, function (m) { return "Hi! I'd like to check availability at " + m[1] + "."; }, function (m) { return "Olá! Gostaria de consultar a disponibilidade na " + m[1] + "."; });
  Rg(/^Hola! Quiero reservar la (.+?) del (\S+) al (\S+) \((\d+) noches\) para (\d+) personas?\.(?: Precio estimado: USD (.+)\.)?$/, function (m) { return "Hi! I'd like to book " + m[1].replace(/^Casa /, "House ") + " from " + m[2] + " to " + m[3] + " (" + m[4] + " nights) for " + m[5] + " " + pl(m[5], "person", "people") + "." + (m[6] ? " Estimated price: USD " + m[6] + "." : ""); }, function (m) { return "Olá! Gostaria de reservar a " + m[1] + " de " + m[2] + " a " + m[3] + " (" + m[4] + " noites) para " + m[5] + " " + pl(m[5], "pessoa", "pessoas") + "." + (m[6] ? " Preço estimado: USD " + m[6] + "." : ""); });
  Rg(/^Hola! Quiero consultar (?:por )?disponibilidad en (.+)\.$/, function (m) { return "Hi! I'd like to check availability at " + m[1] + "."; }, function (m) { return "Olá! Gostaria de consultar a disponibilidade na " + m[1] + "."; });
  X("Casitas Atlántida", "Casitas Atlántida", "Casitas Atlántida");
  X("Alquiler de casas en Atlántida, Uruguay | Casitas Atlántida", "Vacation rentals in Atlántida, Uruguay | Casitas Atlántida", "Aluguel de casas em Atlántida, Uruguai | Casitas Atlántida");
  X("Reservas online | Casitas Atlántida", "Book online | Casitas Atlántida", "Reservas online | Casitas Atlántida");
  X("Casitas Atlántida — Alquiler temporal frente al mar", "Casitas Atlántida — Beachfront vacation rentals", "Casitas Atlántida — Aluguel de temporada de frente para o mar");
  X("Atlántida, Canelones, Uruguay", "Atlántida, Canelones, Uruguay", "Atlántida, Canelones, Uruguai");
  var DOW = { Lu: ["Mo", "Se"], Ma: ["Tu", "Te"], Mi: ["We", "Qu"], Ju: ["Th", "Qu"], Vi: ["Fr", "Se"], "Sá": ["Sa", "Sá"], Do: ["Su", "Do"] };

  /* ---- motor ---- */
  var KEY = "casitas_lang", EXTRA = {}, lang = "es", ORIG = new WeakMap(), ORIGA = new WeakMap(), falt = {};
  try { var q = new URLSearchParams(location.search).get("lang"); lang = q || localStorage.getItem(KEY) || ""; } catch (e) {}
  // Los buscadores (Google, WhatsApp, etc.) ven la portada en español; los idiomas tienen su propia dirección (?lang=en / ?lang=pt).
  var esBot = /bot|crawl|spider|slurp|lighthouse|facebookexternalhit|whatsapp|preview/i.test(navigator.userAgent || "");
  if (!/^(es|en|pt)$/.test(lang)) { var n = esBot ? "es" : (navigator.language || "es").toLowerCase(); lang = n.indexOf("pt") === 0 ? "pt" : n.indexOf("en") === 0 ? "en" : "es"; }
  var idx = function () { return lang === "en" ? 0 : 1; };

  function tr(s, el) {
    if (lang === "es" || !s) return s;
    var t = s.trim(); if (!t) return s;
    var out = null, i = idx();
    if (el && el.classList && el.classList.contains("dow") && DOW[t]) out = DOW[t][i];
    else if (EXTRA[t]) out = EXTRA[t][i] || EXTRA[t][0];
    else if (D[t]) out = D[t][i];
    else for (var k = 0; k < R.length; k++) { var m = t.match(R[k][0]); if (m) { out = (i === 0 ? R[k][1] : R[k][2])(m); break; } }
    if (out === null) {
      var c = t.replace(/\bCasas? (\d)/g, function (x, d) { return (i === 0 ? (/^Casas/.test(x) ? "Houses " : "House ") : x.split(" ")[0] + " ") + d; });
      if (c === t && i === 1 && /\bCasas? \d/.test(t)) out = t;
      if (c !== t) { out = c; if (i === 0) out = out.replace(/ y (?=House)/g, " and "); else out = out.replace(/ y (?=Casa)/g, " e "); }
    }
    if (out === null) { if (/[a-záéíóúñ]{4,}/i.test(t) && !/^https?:|^[+\d\s$.,/-]+$/.test(t)) falt[t] = 1; return s; }
    return s.replace(t, out);
  }
  var SKIP = "script,style,#adminOverlay,#adminFab,#langSw,noscript";
  function node(n) {
    if (n.nodeType === 3) {
      var p = n.parentElement; if (!p || p.closest(SKIP)) return;
      if (!ORIG.has(n)) ORIG.set(n, n.nodeValue);
      var o = ORIG.get(n), v = lang === "es" ? o : tr(o, p);
      if (n.nodeValue !== v) { n.__setting = 1; n.nodeValue = v; }
    } else if (n.nodeType === 1) {
      if (n.matches && n.matches(SKIP)) return;
      var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t, list = [];
      while ((t = w.nextNode())) list.push(t);
      list.forEach(node);
      var els = [n].concat([].slice.call(n.querySelectorAll("[aria-label],[title],[alt],[placeholder]")));
      els.forEach(function (e) {
        if (e.closest(SKIP)) return;
        ["aria-label", "title", "alt", "placeholder"].forEach(function (a) {
          var v = e.getAttribute && e.getAttribute(a); if (!v) return;
          var m = ORIGA.get(e) || {}; if (!(a in m)) { m[a] = v; ORIGA.set(e, m); }
          var nv = lang === "es" ? m[a] : tr(m[a]);
          if (nv !== v) e.setAttribute(a, nv);
        });
      });
    }
  }
  var obs = null, busy = false;
  function run(root) { busy = true; try { node(root || document.body); } finally { busy = false; } titulo(); }
  var TITLE0 = null;
  function titulo() {
    var t = document.querySelector("title"); if (!t) return;
    if (TITLE0 === null || (t.textContent !== TITLE0.tr && t.textContent !== TITLE0.es)) TITLE0 = { es: t.textContent, tr: t.textContent };
    var v = lang === "es" ? TITLE0.es : tr(TITLE0.es); TITLE0.tr = v; if (t.textContent !== v) t.textContent = v;
  }
  function start() {
    run();
    obs = new MutationObserver(function (ms) {
      if (busy) return;
      busy = true;
      try {
        ms.forEach(function (m) {
          if (m.type === "characterData") { var n = m.target; if (n.__setting) { n.__setting = 0; return; } ORIG.set(n, n.nodeValue); node(n); }
          else m.addedNodes.forEach(function (a) { node(a); });
        });
      } finally { busy = false; }
      titulo();
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    var tt = document.querySelector("title"); if (tt) new MutationObserver(titulo).observe(tt, { childList: true, characterData: true, subtree: true });
  }
  function setLang(l) {
    lang = l; try { localStorage.setItem(KEY, l); } catch (e) {}
    document.documentElement.lang = l;
    [].forEach.call(document.querySelectorAll("#langSw button"), function (b) { b.classList.toggle("on", b.dataset.l === l); });
    run();
  }
  function switcher() {
    var st = document.createElement("style");
    st.textContent = "#langSw{display:inline-flex;gap:2px;align-items:center;margin-left:14px}#langSw button{background:none;border:1px solid currentColor;color:inherit;opacity:.55;font:600 11px/1 inherit;letter-spacing:.06em;padding:5px 7px;border-radius:6px;cursor:pointer}#langSw button.on{opacity:1}#langSw button:hover{opacity:.9}" +
      "@media(max-width:860px){#langSw{margin-left:6px}#langSw button{padding:4px 5px;font-size:10px}}#faltBox{position:fixed;inset:20px;z-index:99999;background:#fff;color:#111;padding:16px;overflow:auto;border:2px solid #0a6;border-radius:10px;font:13px/1.4 monospace;white-space:pre-wrap}";
    document.head.appendChild(st);
    var sw = document.createElement("div"); sw.id = "langSw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Language");
    ["es", "en", "pt"].forEach(function (l) { var b = document.createElement("button"); b.type = "button"; b.dataset.l = l; b.textContent = l.toUpperCase(); b.onclick = function () { setLang(l); }; if (l === lang) b.classList.add("on"); sw.appendChild(b); });
    var nav = document.getElementById("nav"); if (nav) nav.appendChild(sw); else document.body.appendChild(sw);
    var ref = nav && nav.querySelector(".links a");
    var pintar = function () { if (ref) sw.style.color = getComputedStyle(ref).color; };
    pintar(); window.addEventListener("scroll", function () { setTimeout(pintar, 30); }, { passive: true }); setInterval(pintar, 1500);
  }
  function faltantes() {
    if (!/[?&]faltantes=1/.test(location.search)) return;
    var b = document.createElement("div"); b.id = "faltBox"; b.onclick = function () { b.remove(); };
    setTimeout(function () {
      var l = Object.keys(falt); b.textContent = "TEXTOS SIN TRADUCIR (" + l.length + ") — copiá todo esto y pasáselo a Claude. Tocá acá para cerrar.\n\n" + l.map(function (x) { return "• " + x; }).join("\n");
      document.body.appendChild(b);
    }, 2500);
  }
  window.I18N = { tr: function (s) { return tr(s); }, setLang: setLang, get lang() { return lang; } };
  function boot() {
    document.documentElement.lang = lang; switcher();
    fetch("/translations.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (j) { EXTRA = j || {}; start(); faltantes(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
