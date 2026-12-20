/* Idiomas del asistente: español (base), inglés y portugués.
   - traducir(texto, lang): traduce lo que el bot le envía al cliente.
   - aEspanol(texto, lang): convierte lo que escribe el cliente a español para que el bot lo entienda.
   - detectar(texto): 'en' | 'pt' | 'es' | null (null = no se puede saber). */

const EX = {}; // línea exacta -> [en, pt]
const X = (es, en, pt) => { EX[es] = [en, pt]; };
const PH = []; // [regex, en, pt]
const P = (re, en, pt) => PH.push([re, en, pt]);

/* ---------- líneas exactas ---------- */
X("¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️", "Hi! I'm the *Casitas Atlántida* assistant 🏖️", "Olá! Sou o assistente da *Casitas Atlántida* 🏖️");
X("📅 ¿Para qué fechas buscás?", "📅 What dates are you looking for?", "📅 Para quais datas você procura?");
X("Escribime el *día que llegan* y el *día que se van*, por ejemplo:", "Write me the *arrival day* and the *departure day*, for example:", "Escreva o *dia de chegada* e o *dia de saída*, por exemplo:");
X("• *3 al 12 de diciembre*", "• *December 3 to 12*", "• *3 a 12 de dezembro*");
X("• *03/12 al 12/12*", "• *03/12 to 12/12*", "• *03/12 a 12/12*");
X("Hasta 4 personas · 2 dormitorios dorm.", "Up to 4 people · 2 bedrooms", "Até 4 pessoas · 2 quartos");
X("Elegir casa", "Choose house", "Escolher casa");
X("Elegir cantidad", "Choose number", "Escolher quantidade");
X("Tocá el botón de abajo y elegí un número, o escribilo.", "Tap the button below and pick a number, or type it.", "Toque no botão abaixo e escolha um número, ou escreva.");
X("Sí, mostrame", "Yes, show me", "Sim, mostre");
X("Ahora no", "Not now", "Agora não");
X("¡Gracias por consultar! 🙌 Para mejorar, ¿nos contás qué pasó? (es opcional)", "Thanks for asking! 🙌 To improve, would you tell us what happened? (optional)", "Obrigado pela consulta! 🙌 Para melhorar, nos conta o que aconteceu? (opcional)");
X("Contanos", "Tell us", "Conte-nos");
X("💰 Me parece caro", "💰 Seems expensive", "💰 Acho caro");
X("📅 Busco otras fechas", "📅 Other dates", "📅 Busco outras datas");
X("🤔 Sigo comparando", "🤔 Still comparing", "🤔 Ainda comparando");
X("👍 Todo bien, lo pienso", "👍 All good, thinking", "👍 Tudo bem, vou pensar");
X("Gracias por contarnos 🙏 Si querés, escribí *hablar con alguien* y vemos si podemos ayudarte con el precio o con otras fechas.", "Thanks for telling us 🙏 If you like, write *talk to someone* and we'll see if we can help with the price or other dates.", "Obrigado por nos contar 🙏 Se quiser, escreva *falar com alguém* e vemos se podemos ajudar com o preço ou outras datas.");
X("¡Gracias! 🙏 ¿Probamos con otras fechas?", "Thanks! 🙏 Shall we try other dates?", "Obrigado! 🙏 Vamos tentar outras datas?");
X("Probar otras fechas", "Try other dates", "Tentar outras datas");
X("¡Gracias por contarnos! 🙌 Cuando quieras retomar, escribí *hola*. 🌴", "Thanks for telling us! 🙌 When you want to pick this up again, write *hello*. 🌴", "Obrigado por nos contar! 🙌 Quando quiser retomar, escreva *olá*. 🌴");
X("Cuando termines de mirar, seguimos acá. 😊", "When you're done looking, we'll continue here. 😊", "Quando terminar de olhar, seguimos por aqui. 😊");
X("No", "No", "Não");
X("Sí, una", "Yes, one", "Sim, uma");
X("Más de una", "More than one", "Mais de uma");
X("• Tiene que traer su propia cama y recipientes de comida y agua.", "• It must bring its own bed and food and water bowls.", "• Deve trazer sua própria caminha e potes de comida e água.");
X("• No puede subirse a camas, colchones ni sillones.", "• It may not get on beds, mattresses or sofas.", "• Não pode subir em camas, colchões nem sofás.");
X("• Si deja pelos, olores o manchas que requieran limpieza especial, se cobra USD 100.", "• If it leaves hair, odors or stains that need special cleaning, USD 100 is charged.", "• Se deixar pelos, odores ou manchas que exijam limpeza especial, são cobrados USD 100.");
X("Sí, voy a usarla", "Yes, I'll use it", "Sim, vou usar");
X("No, gracias", "No, thanks", "Não, obrigado");
X("⚡ Potencia: 1,8 a 2,2 kW (carga lenta).", "⚡ Power: 1.8 to 2.2 kW (slow charging).", "⚡ Potência: 1,8 a 2,2 kW (carga lenta).");
X("En verano la carga es gratuita.", "Charging is free in summer.", "No verão a carga é gratuita.");
X("Hay que coordinarla con nosotros antes de la estadía.", "It must be arranged with us before your stay.", "É preciso combinar conosco antes da estadia.");
X("Sí", "Yes", "Sim");
X("¿Cuántas sillas necesitás?", "How many chairs do you need?", "Quantas cadeiras você precisa?");
X("Elegir sillas", "Choose chairs", "Escolher cadeiras");
X("1 silla", "1 chair", "1 cadeira");
X("✅ *Resumen*", "✅ *Summary*", "✅ *Resumo*");
X("¿Querés reservar ahora?", "Would you like to book now?", "Quer reservar agora?");
X("Reservar ahora", "Book now", "Reservar agora");
X("Tengo una duda", "I have a question", "Tenho uma dúvida");
X("¿Cómo preferís pagarla?", "How would you prefer to pay it?", "Como prefere pagar?");
X("Elegir forma de pago", "Choose payment", "Escolher pagamento");
X("Tarjeta (Airbnb)", "Card (Airbnb)", "Cartão (Airbnb)");
X("Tarjeta de crédito vía Airbnb", "Credit card via Airbnb", "Cartão de crédito via Airbnb");
X("Transferencia BROU", "BROU bank transfer", "Transferência BROU");
X("Cuenta en pesos o dólares", "Pesos or dollar account", "Conta em pesos ou dólares");
X("Uruguay, Argentina y exterior", "Uruguay, Argentina, abroad", "Uruguai, Argentina e exterior");
X("Abitab o Redpagos", "Abitab or Redpagos", "Abitab ou Redpagos");
X("Giro por Red de Cobranzas", "Cash payment network", "Pagamento em rede de cobrança");
X("💳 *Tarjeta de crédito vía Airbnb*", "💳 *Credit card via Airbnb*", "💳 *Cartão de crédito via Airbnb*");
X("Perfil de Casitas Atlántida en Airbnb:", "Casitas Atlántida profile on Airbnb:", "Perfil da Casitas Atlántida no Airbnb:");
X("Pasos:", "Steps:", "Passos:");
X("1️⃣ Si todavía no tenés cuenta: descargá la app de Airbnb (App Store o Google Play) o entrá a airbnb.com.", "1️⃣ If you don't have an account yet: download the Airbnb app (App Store or Google Play) or go to airbnb.com.", "1️⃣ Se ainda não tem conta: baixe o app do Airbnb (App Store ou Google Play) ou acesse airbnb.com.");
X("2️⃣ Tocá *Registrarte* y creá tu usuario con email, teléfono, Google o Apple. Completá tu nombre y fecha de nacimiento, y confirmá tu email o teléfono.", "2️⃣ Tap *Sign up* and create your account with email, phone, Google or Apple. Fill in your name and date of birth, and confirm your email or phone.", "2️⃣ Toque em *Cadastrar-se* e crie sua conta com e-mail, telefone, Google ou Apple. Preencha seu nome e data de nascimento, e confirme seu e-mail ou telefone.");
X("5️⃣ Mandame por acá una captura de la reserva en Airbnb.", "5️⃣ Send me a screenshot of the Airbnb booking here.", "5️⃣ Envie por aqui uma captura de tela da reserva no Airbnb.");
X("📌 *Para confirmar tu reserva, mandame por acá 2 fotos:*", "📌 *To confirm your booking, send me 2 photos here:*", "📌 *Para confirmar sua reserva, envie 2 fotos por aqui:*");
X("*1)* El *comprobante* del pago (o la captura de la reserva en Airbnb).", "*1)* The *payment receipt* (or the screenshot of the Airbnb booking).", "*1)* O *comprovante* do pagamento (ou a captura da reserva no Airbnb).");
X("*2)* El *documento de identidad* (cédula o pasaporte) del huésped principal.", "*2)* The *ID document* (ID card or passport) of the main guest.", "*2)* O *documento de identidade* (RG ou passaporte) do hóspede principal.");
X("📎 Para enviarlas tocá el *clip* o el *+* al lado de donde escribís, y elegí *Cámara* o *Galería*. Cuando lleguen las dos, la reserva queda confirmada ✅", "📎 To send them, tap the *paperclip* or the *+* next to where you type, and choose *Camera* or *Gallery*. Once both arrive, your booking is confirmed ✅", "📎 Para enviar, toque no *clipe* ou no *+* ao lado de onde você escreve, e escolha *Câmera* ou *Galeria*. Quando as duas chegarem, a reserva fica confirmada ✅");
X("¿Preferís otra forma de pago?", "Would you prefer another payment method?", "Prefere outra forma de pagamento?");
X("Cambiar forma de pago", "Change payment", "Mudar pagamento");
X("Recibí 1 archivo ✅ Falta *1 más*: si ya me mandaste el comprobante, ahora mandame la *foto del documento de identidad* del huésped principal; y si mandaste el documento, falta el *comprobante* del pago (o la captura de Airbnb). 📎", "Got 1 file ✅ *1 more* needed: if you already sent the receipt, now send the *photo of the main guest's ID*; if you sent the ID, the *payment receipt* (or Airbnb screenshot) is missing. 📎", "Recebi 1 arquivo ✅ Falta *mais 1*: se já enviou o comprovante, agora envie a *foto do documento de identidade* do hóspede principal; e se enviou o documento, falta o *comprovante* do pagamento (ou a captura do Airbnb). 📎");
X("¡Gracias por elegir Casitas Atlántida! 🏡", "Thank you for choosing Casitas Atlántida! 🏡", "Obrigado por escolher a Casitas Atlántida! 🏡");
X("✅ *DETALLES DE LA RESERVA*", "✅ *BOOKING DETAILS*", "✅ *DETALHES DA RESERVA*");
X("🛏️ Incluye ropa de cama.", "🛏️ Bed linen included.", "🛏️ Inclui roupa de cama.");
X("🧴 Traer toallas personales.", "🧴 Bring your own towels.", "🧴 Traga toalhas pessoais.");
X("🚫 *CONDICIONES IMPORTANTES*", "🚫 *IMPORTANT CONDITIONS*", "🚫 *CONDIÇÕES IMPORTANTES*");
X("• Alojamiento exclusivo para las personas declaradas.", "• Accommodation exclusively for the declared guests.", "• Hospedagem exclusiva para as pessoas declaradas.");
X("• No se permiten fiestas, eventos ni reuniones.", "• No parties, events or gatherings allowed.", "• Não são permitidas festas, eventos nem reuniões.");
X("• Las visitas requieren autorización previa de la administración, aunque no pernocten.", "• Visitors require prior authorization from the management, even if they don't stay overnight.", "• Visitas exigem autorização prévia da administração, mesmo que não pernoitem.");
X("✅ *ACEPTACIÓN:* El huésped declara conocer, aceptar y comprometerse a cumplir estas condiciones durante toda su estadía.", "✅ *ACCEPTANCE:* The guest declares to know, accept and commit to complying with these conditions throughout the stay.", "✅ *ACEITAÇÃO:* O hóspede declara conhecer, aceitar e se comprometer a cumprir estas condições durante toda a estadia.");
X("🏦 *Transferencia BROU*", "🏦 *BROU bank transfer*", "🏦 *Transferência BROU*");
X("Titular: X", "Account holder: X", "Titular: X");
X("🌎 *Prex* (Uruguay / Argentina / exterior)", "🌎 *Prex* (Uruguay / Argentina / abroad)", "🌎 *Prex* (Uruguai / Argentina / exterior)");
X("Te enviamos los datos enseguida por acá.", "We'll send you the details right away here.", "Enviaremos os dados já por aqui.");
X("🏪 *Red de Cobranzas (Abitab o Redpagos)*", "🏪 *Cash payment network (Abitab or Redpagos)*", "🏪 *Rede de Cobrança (Abitab ou Redpagos)*");
X("Solo aceptamos *una* mascota por unidad. ¿Cómo seguimos?", "We only accept *one* pet per unit. How shall we continue?", "Aceitamos apenas *um* pet por unidade. Como seguimos?");
X("Vengo con una", "I'll bring one", "Vou com um");
X("Hablar con alguien", "Talk to someone", "Falar com alguém");
X("Perfecto, te paso con una persona del equipo. Te escribe a la brevedad. 🙌", "Perfect, I'm passing you to a team member. They'll write to you shortly. 🙌", "Perfeito, vou te passar para uma pessoa da equipe. Ela te escreve em breve. 🙌");
X("¡Sin problema! Cuando quieras retomar, escribí *hola*. Gracias por consultar. 🌴", "No problem! Whenever you want to resume, write *hello*. Thanks for asking. 🌴", "Sem problema! Quando quiser retomar, escreva *olá*. Obrigado por consultar. 🌴");
X("Ninguno, todos adultos", "None, all adults", "Nenhum, todos adultos");
X("1 menor/bebé", "1 child/baby", "1 menor/bebê");
X("Las casas están confeccionadas para *4 personas*, pero con 4 adultos y 1 menor/bebé lo podemos contemplar en una sola casa 🙂. El propietario te confirma la acomodación al reservar.", "The houses are made for *4 people*, but with 4 adults and 1 child/baby we can fit you in a single house 🙂. The owner will confirm the arrangement when you book.", "As casas são feitas para *4 pessoas*, mas com 4 adultos e 1 menor/bebê podemos acomodar em uma só casa 🙂. O proprietário confirma a acomodação ao reservar.");
X("Sí, seguir", "Yes, continue", "Sim, seguir");
X("Cambiar personas", "Change people", "Mudar pessoas");
X("Cuando los tengas, mandame por acá *2 fotos*: el *comprobante* del pago y el *documento de identidad* del huésped principal. 📎 (tocá el clip o el +, y elegí Cámara o Galería) 🙌", "When you have them, send me *2 photos* here: the *payment receipt* and the *ID document* of the main guest. 📎 (tap the paperclip or +, and choose Camera or Gallery) 🙌", "Quando tiver, envie por aqui *2 fotos*: o *comprovante* do pagamento e o *documento de identidade* do hóspede principal. 📎 (toque no clipe ou no +, e escolha Câmera ou Galeria) 🙌");
X("Si tenés alguna duda, escribí *hablar con alguien* y te atiende una persona.", "If you have any questions, write *talk to someone* and a person will assist you.", "Se tiver alguma dúvida, escreva *falar com alguém* e uma pessoa atende você.");
X("Fuera de verano cuesta $300 UYU por carga completa.", "Outside summer it costs $300 UYU per full charge.", "Fora do verão custa $300 UYU por carga completa.");
X("💰 El precio para esas fechas te lo confirmamos enseguida.", "💰 We'll confirm the price for those dates right away.", "💰 Confirmamos o preço para essas datas em seguida.");
X("⚡ Carga eléctrica: $300 UYU por carga completa, aparte.", "⚡ Electric charging: $300 UYU per full charge, extra.", "⚡ Carga elétrica: $300 UYU por carga completa, à parte.");
X("Para confirmar la reserva solicitamos seña del valor de una noche.", "To confirm the booking we ask for a deposit equal to one night.", "Para confirmar a reserva solicitamos um sinal no valor de uma noite.");
X("¡Hola! Soy el asistente de *Casitas Atlántida* 🏖️ ¿En qué te ayudo?", "Hi! I'm the *Casitas Atlántida* assistant 🏖️ How can I help?", "Olá! Sou o assistente da *Casitas Atlántida* 🏖️ Como posso ajudar?");
X("Consultar fechas", "Check dates", "Consultar datas");
X("Preguntas frecuentes", "FAQ", "Perguntas frequentes");
X("Si querés otras, escribilas, por ejemplo *23 al 28 de diciembre*.", "If you'd like other dates, write them, for example *December 23 to 28*.", "Se quiser outras, escreva, por exemplo *23 a 28 de dezembro*.");
X("Sí, esas fechas", "Yes, those dates", "Sim, essas datas");
X("Otras fechas", "Other dates", "Outras datas");
X("No pude entender las fechas 😅", "I couldn't understand the dates 😅", "Não consegui entender as datas 😅");
X("Escribilas así, con *día de entrada* y *día de salida*:", "Write them like this, with *arrival day* and *departure day*:", "Escreva assim, com *dia de entrada* e *dia de saída*:");
X("(El día de salida es el día que se van.)", "(The departure day is the day you leave.)", "(O dia de saída é o dia em que vão embora.)");
X("Si preferís, te atiende una persona del equipo 🙌", "If you prefer, a team member can assist you 🙌", "Se preferir, uma pessoa da equipe atende você 🙌");
X("Empezar de nuevo", "Start over", "Começar de novo");
X("Esa fecha ya pasó 🙂 ¿Para qué fechas buscás? Escribilas así: *3 al 12 de diciembre*.", "That date has already passed 🙂 What dates are you looking for? Write them like this: *December 3 to 12*.", "Essa data já passou 🙂 Para quais datas você procura? Escreva assim: *3 a 12 de dezembro*.");
X("No puedo escuchar audios 🙏 ¿Me lo escribís por acá? O elegí una opción:", "I can't listen to audio messages 🙏 Could you write it here? Or choose an option:", "Não consigo ouvir áudios 🙏 Pode escrever por aqui? Ou escolha uma opção:");
X("Ver menú", "See menu", "Ver menu");
X("Estas son las consultas más frecuentes. ¿Sobre qué querés saber?", "These are the most frequent questions. What would you like to know about?", "Estas são as perguntas mais frequentes. Sobre o que quer saber?");
X("Ver preguntas", "See questions", "Ver perguntas");
X("Normas completas", "Full rules", "Normas completas");
X("Reglamento de estadía", "Stay regulations", "Regulamento da estadia");
X("Ubicación y playa", "Location & beach", "Localização e praia");
X("Dónde estamos y qué tan cerca está la playa", "Where we are and how close the beach is", "Onde estamos e a distância até a praia");
X("Check-in e ingreso", "Check-in & access", "Check-in e acesso");
X("Horarios, llaves e instrucciones de acceso", "Times, keys and access instructions", "Horários, chaves e instruções de acesso");
X("Mascotas", "Pets", "Pets");
X("Qué normas hay", "What the rules are", "Quais são as regras");
X("Equipamiento", "Equipment", "Equipamentos");
X("Wifi, aire, cocina y parrillero", "Wifi, A/C, kitchen and grill", "Wifi, ar, cozinha e churrasqueira");
X("Cancelaciones y cambios", "Cancellations & changes", "Cancelamentos e mudanças");
X("Reprogramación de la reserva", "Rescheduling your booking", "Remarcação da reserva");
X("Qué incluye", "What's included", "O que inclui");
X("Ropa de cama, playa, carga eléctrica", "Linen, beach service, EV charging", "Roupa de cama, praia, carga elétrica");
X("Estacionamiento", "Parking", "Estacionamento");
X("Dónde dejar el auto", "Where to leave the car", "Onde deixar o carro");
X("Ruidos, visitas y fumar", "Noise, visits, smoking", "Barulho, visitas e fumar");
X("Normas de convivencia", "House rules", "Normas de convivência");
X("Seña y formas de pago", "Deposit & payment", "Sinal e formas de pagamento");
X("Cómo se confirma la reserva", "How the booking is confirmed", "Como a reserva é confirmada");
X("📖 Normas de estadía completas:", "📖 Full stay rules:", "📖 Normas de estadia completas:");
X("¿Te ayudo con algo más?", "Can I help you with anything else?", "Posso ajudar em mais alguma coisa?");
X("Más preguntas", "More questions", "Mais perguntas");
X("📍 *Ubicación* (Atlántida, Canelones)", "📍 *Location* (Atlántida, Canelones)", "📍 *Localização* (Atlántida, Canelones)");
X("🏖️ Estamos a 300 metros de la playa, a pasitos de la playa Eden Rock, la más linda.", "🏖️ We're 300 meters from the beach, a few steps from Eden Rock beach, the prettiest one.", "🏖️ Estamos a 300 metros da praia, a poucos passos da praia Eden Rock, a mais linda.");
X("• Casas 1, 2 y 4: https://maps.app.goo.gl/Lpq2exrukpxQosmH7", "• Houses 1, 2 and 4: https://maps.app.goo.gl/Lpq2exrukpxQosmH7", "• Casas 1, 2 e 4: https://maps.app.goo.gl/Lpq2exrukpxQosmH7");
X("🕑 *Check-in y check-out*", "🕑 *Check-in and check-out*", "🕑 *Check-in e check-out*");
X("• Check-in: desde las 14:00 h.", "• Check-in: from 2:00 pm.", "• Check-in: a partir das 14:00.");
X("• Check-out: hasta las 10:00 h.", "• Check-out: until 10:00 am.", "• Check-out: até as 10:00.");
X("Si necesitás otro horario, consultanos antes y lo coordinamos. Quedarse después del horario de salida sin autorización puede generar cargos adicionales.", "If you need a different time, ask us beforehand and we'll arrange it. Staying past check-out without authorization may incur extra charges.", "Se precisar de outro horário, consulte-nos antes e combinamos. Ficar após o horário de saída sem autorização pode gerar cobranças adicionais.");
X("🔑 *Ingreso*", "🔑 *Access*", "🔑 *Acesso*");
X("Unos días antes de tu llegada te enviamos las instrucciones de acceso a la casa, siempre que la seña esté paga. Si el pago se hace al ingresar, coordinamos la entrega de las llaves contra el pago.", "A few days before your arrival we send you the access instructions, as long as the deposit has been paid. If payment is made on arrival, we arrange the key handover against payment.", "Alguns dias antes da chegada enviamos as instruções de acesso à casa, desde que o sinal esteja pago. Se o pagamento for na chegada, combinamos a entrega das chaves contra o pagamento.");
X("🐾 *Mascotas*", "🐾 *Pets*", "🐾 *Pets*");
X("Se acepta *una* mascota por unidad, avisando al reservar.", "*One* pet per unit is accepted, please let us know when booking.", "Aceitamos *um* pet por unidade, avisando ao reservar.");
X("🏡 *Equipamiento*", "🏡 *Equipment*", "🏡 *Equipamentos*");
X("• Wifi de alta velocidad.", "• High-speed wifi.", "• Wifi de alta velocidade.");
X("• Aire acondicionado en todas las casas. Son casas modernas que aíslan muy bien la temperatura exterior.", "• Air conditioning in all houses. They are modern houses that insulate very well from the outside temperature.", "• Ar-condicionado em todas as casas. São casas modernas que isolam muito bem a temperatura externa.");
X("• Cocina equipada: cocina a gas, heladera, tostadora, microondas y todos los utensilios necesarios para cocinar.", "• Equipped kitchen: gas stove, fridge, toaster, microwave and all the utensils needed for cooking.", "• Cozinha equipada: fogão a gás, geladeira, torradeira, micro-ondas e todos os utensílios necessários para cozinhar.");
X("• Parrillero independiente en cada casa.", "• Independent grill in each house.", "• Churrasqueira independente em cada casa.");
X("• La Casa 3 además tiene barbacoa cerrada con horno de leña.", "• House 3 also has an enclosed barbecue with a wood-fired oven.", "• A Casa 3 também tem churrasqueira fechada com forno a lenha.");
X("❄️ Pedimos usar el aire con responsabilidad: en invierno entre 21 y 23 °C, en verano entre 24 y 26 °C, con puertas y ventanas cerradas.", "❄️ Please use the A/C responsibly: 21–23 °C in winter, 24–26 °C in summer, with doors and windows closed.", "❄️ Pedimos usar o ar com responsabilidade: no inverno entre 21 e 23 °C, no verão entre 24 e 26 °C, com portas e janelas fechadas.");
X("🔄 *Cancelaciones y cambios*", "🔄 *Cancellations and changes*", "🔄 *Cancelamentos e mudanças*");
X("• Avisanos con la mayor anticipación posible.", "• Let us know as far in advance as possible.", "• Avise-nos com a maior antecedência possível.");
X("• En casos de fuerza mayor se puede *reprogramar* la reserva, según disponibilidad.", "• In cases of force majeure the booking can be *rescheduled*, subject to availability.", "• Em casos de força maior a reserva pode ser *remarcada*, conforme disponibilidade.");
X("• La seña no se reembolsa, pero se ofrece la reprogramación.", "• The deposit is non-refundable, but rescheduling is offered.", "• O sinal não é reembolsado, mas oferecemos a remarcação.");
X("Cualquier cambio de fechas o de cantidad de huéspedes se comunica y se autoriza antes.", "Any change of dates or number of guests must be communicated and authorized beforehand.", "Qualquer mudança de datas ou de número de hóspedes deve ser comunicada e autorizada antes.");
X("🛏️ *Qué incluye*", "🛏️ *What's included*", "🛏️ *O que inclui*");
X("• Ropa de cama.", "• Bed linen.", "• Roupa de cama.");
X("• ✅ Luz, agua, internet y limpieza *sin costo extra* (con uso razonable y respetando las normas de estadía). En otros alojamientos suelen cobrarse aparte 😉", "• ✅ Electricity, water, internet and cleaning at *no extra cost* (with reasonable use and respecting the stay rules). Many other places charge for these separately 😉", "• ✅ Luz, água, internet e limpeza *sem custo extra* (com uso razoável e respeitando as regras da estadia). Em outros lugares costumam cobrar à parte 😉");
X("✅ *Sin cargos extra*: luz, agua, internet y limpieza incluidos (respetando las normas de estadía). En otros alojamientos suelen cobrarse aparte 😉", "✅ *No extra fees*: electricity, water, internet and cleaning included (as long as the stay rules are respected). Many other places charge for these separately 😉", "✅ *Sem taxas extras*: luz, água, internet e limpeza incluídos (respeitando as regras da estadia). Em outros lugares costumam cobrar à parte 😉");
X("• 🏖️ Servicio de playa *gratis* en verano: hasta 4 sillas y una sombrilla por casa.", "• 🏖️ *Free* beach service in summer: up to 4 chairs and an umbrella per house.", "• 🏖️ Serviço de praia *grátis* no verão: até 4 cadeiras e um guarda-sol por casa.");
X("🧴 Traé tus toallas personales.", "🧴 Bring your own towels.", "🧴 Traga suas toalhas pessoais.");
X("⚡ Estación de carga para autos eléctricos 🇺🇾🇦🇷: sirve para autos uruguayos y argentinos. 1,8 a 2,2 kW (carga lenta). En verano es gratuita; fuera de verano cuesta $300 UYU por carga completa. Se coordina con nosotros antes de la estadía.", "⚡ EV charging station 🇺🇾🇦🇷: works for Uruguayan and Argentine cars. 1.8 to 2.2 kW (slow charging). Free in summer; outside summer it costs $300 UYU per full charge. Arrange it with us before your stay.", "⚡ Estação de carga para carros elétricos 🇺🇾🇦🇷: serve para carros uruguaios e argentinos. 1,8 a 2,2 kW (carga lenta). No verão é gratuita; fora do verão custa $300 UYU por carga completa. Combine conosco antes da estadia.");
X("🚗 *Estacionamiento*", "🚗 *Parking*", "🚗 *Estacionamento*");
X("Hay estacionamiento privado para los huéspedes y los vehículos informados. No se pueden bloquear accesos ni usar espacios de otras unidades. No nos hacemos responsables por objetos dejados dentro de los vehículos.", "There is private parking for guests and the declared vehicles. Accesses may not be blocked nor other units' spaces used. We are not responsible for items left inside vehicles.", "Há estacionamento privado para os hóspedes e os veículos informados. Não é permitido bloquear acessos nem usar vagas de outras unidades. Não nos responsabilizamos por objetos deixados dentro dos veículos.");
X("🤫 *Convivencia*", "🤫 *House rules*", "🤫 *Convivência*");
X("• Horario de descanso: de 23:00 a 08:00 h.", "• Quiet hours: 11:00 pm to 8:00 am.", "• Horário de descanso: das 23:00 às 08:00.");
X("• Solo se alojan las personas declaradas en la reserva; las visitas requieren autorización previa, aunque no pernocten.", "• Only the guests declared in the booking stay; visitors require prior authorization, even if they don't stay overnight.", "• Apenas as pessoas declaradas na reserva se hospedam; visitas exigem autorização prévia, mesmo que não pernoitem.");
X("• Está prohibido fumar dentro de las viviendas.", "• Smoking is prohibited inside the houses.", "• É proibido fumar dentro das casas.");
X("💳 *Seña y formas de pago*", "💳 *Deposit and payment methods*", "💳 *Sinal e formas de pagamento*");
X("La seña equivale al valor de *una noche*. Podés pagarla con:", "The deposit equals the price of *one night*. You can pay it with:", "O sinal equivale ao valor de *uma noite*. Você pode pagar com:");
X("• Tarjeta de crédito vía Airbnb (el precio en Airbnb puede ser distinto al directo por la comisión de la plataforma).", "• Credit card via Airbnb (the Airbnb price may differ from the direct price because of the platform fee).", "• Cartão de crédito via Airbnb (o preço no Airbnb pode ser diferente do direto por causa da taxa da plataforma).");
X("• Transferencia BROU.", "• BROU bank transfer.", "• Transferência BROU.");
X("• Prex (Uruguay, Argentina y exterior).", "• Prex (Uruguay, Argentina and abroad).", "• Prex (Uruguai, Argentina e exterior).");
X("• Abitab o Redpagos.", "• Abitab or Redpagos.", "• Abitab ou Redpagos.");
X("La reserva queda confirmada al enviar el comprobante y la foto del documento del huésped principal. Para empezar, escribí *reservar*.", "The booking is confirmed once you send the receipt and the photo of the main guest's ID. To start, write *book*.", "A reserva fica confirmada ao enviar o comprovante e a foto do documento do hóspede principal. Para começar, escreva *reservar*.");
X("¡Gracias! Recibimos todo ✅ Estamos verificando y te confirmamos la reserva en breve. 🙏", "Thank you! We received everything ✅ We're verifying and will confirm your booking shortly. 🙏", "Obrigado! Recebemos tudo ✅ Estamos verificando e confirmamos sua reserva em breve. 🙏");
X("Hablar con alguien", "Talk to someone", "Falar com alguém");
X("Opciones", "Options", "Opções");
X("✅ Servicio de playa", "✅ Beach service", "✅ Serviço de praia");

/* ---------- frases con datos variables ---------- */
P(/^Hasta (\d+) personas · (\d+) dormitorios?(?: dorm\.)?$/, m => `Up to ${m[1]} people · ${m[2]} ${pl(m[2], "bedroom", "bedrooms")}`, m => `Até ${m[1]} pessoas · ${m[2]} ${pl(m[2], "quarto", "quartos")}`);
P(/^💰 Total: \*USD (\d+)\* por las (\d) casas \(USD (\d+) cada una\)$/, m => `💰 Total: *USD ${m[1]}* for the ${m[2]} houses (USD ${m[3]} each)`, m => `💰 Total: *USD ${m[1]}* pelas ${m[2]} casas (USD ${m[3]} cada)`);
P(/^💰 Total: \*USD (\d+)\*$/, m => `💰 Total: *USD ${m[1]}*`, m => `💰 Total: *USD ${m[1]}*`);
P(/^Para confirmar la reserva solicitamos seña del valor de una noche( por casa)?: \*USD (\d+)\*\.$/, m => `To confirm the booking we ask for a deposit equal to one night${m[1] ? " per house" : ""}: *USD ${m[2]}*.`, m => `Para confirmar a reserva solicitamos um sinal no valor de uma noite${m[1] ? " por casa" : ""}: *USD ${m[2]}*.`);
P(/^💰 Total: (.+?)(?: por las (\d) casas)?$/, m => `💰 Total: ${m[1].replace(/aprox\./, "approx.").replace(/^a confirmar$/, "to be confirmed")}${m[2] ? " for the " + m[2] + " houses" : ""}`, m => `💰 Total: ${m[1]}${m[2] ? " pelas " + m[2] + " casas" : ""}`);
X("a confirmar", "to be confirmed", "a confirmar");
X("⏳ *IMPORTANTE:* la reserva queda *confirmada recién cuando recibimos la seña*. Hasta entonces, las fechas siguen disponibles para otras personas, que pueden reservar antes.",
  "⏳ *IMPORTANT:* the reservation is *confirmed only once we receive the deposit*. Until then, the dates remain available for other people, who may book before you.",
  "⏳ *IMPORTANTE:* a reserva só é *confirmada quando recebemos o sinal*. Até lá, as datas continuam disponíveis para outras pessoas, que podem reservar antes.");
P(/^💳 Seña para confirmar: (.+)$/, m => `💳 Deposit to confirm: ${m[1].replace("aprox.", "approx.")}`, m => `💳 Sinal para confirmar: ${m[1]}`);
P(/^💵 Saldo restante: (.+)$/, m => `💵 Remaining balance: ${m[1]}`, m => `💵 Saldo restante: ${m[1]}`);
P(/^Monto de la seña: \*(.+)\*$/, m => `Deposit amount: *${m[1].replace("aprox.", "approx.")}*`, m => `Valor do sinal: *${m[1]}*`);
X("💬 Te enviamos a continuación los medios de pago para la seña.", "💬 We'll send you the payment methods for the deposit right after this.", "💬 Enviamos a seguir as formas de pagamento do sinal.");
X("💳 *MEDIOS DE PAGO PARA LA SEÑA*", "💳 *PAYMENT METHODS FOR THE DEPOSIT*", "💳 *FORMAS DE PAGAMENTO DO SINAL*");
X("Elegí la opción que te quede más cómoda:", "Choose the option that suits you best:", "Escolha a opção que for mais cômoda para você:");
X("Una vez realizado el pago, enviame el comprobante por acá y la reserva queda confirmada ✅", "Once the payment is made, send me the receipt here and your booking is confirmed ✅", "Depois de fazer o pagamento, envie o comprovante por aqui e a reserva fica confirmada ✅");
X("⚠️ El precio en Airbnb puede ser distinto al precio directo, porque incluye la comisión de servicio de la plataforma (15,5% + IVA).", "⚠️ The price on Airbnb may differ from the direct price, because it includes the platform's service fee (15.5% + VAT).", "⚠️ O preço no Airbnb pode ser diferente do preço direto, pois inclui a taxa de serviço da plataforma (15,5% + IVA).");
P(/^💡 Si preferís pagar con \*tarjeta de crédito\*, podés hacerlo reservando a través de Airbnb:$/, () => "💡 If you prefer to pay by *credit card*, you can do so by booking through Airbnb:", () => "💡 Se preferir pagar com *cartão de crédito*, você pode fazê-lo reservando pelo Airbnb:");
X("(datos de la cuenta)", "(account details)", "(dados da conta)");
X("💬 La ubicación de la casa y las normas de estadía te las enviamos en el siguiente mensaje, para que las tengas a mano.", "💬 We'll send you the house location and the stay rules in the next message, so you have them at hand.", "💬 Enviamos a localização da casa e as normas de estadia na próxima mensagem, para você tê-las à mão.");
X("📌 Cuando lo necesites, tocá un botón para ver la ubicación de tu casa o las normas de estadía:", "📌 Whenever you need them, tap a button to see your house location or the stay rules:", "📌 Quando precisar, toque em um botão para ver a localização da sua casa ou as normas de estadia:");
X("📍 Ubicación", "📍 Location", "📍 Localização"); X("📖 Normas", "📖 Rules", "📖 Normas");
X("📍 Casas 1, 2 y 4: https://maps.app.goo.gl/Lpq2exrukpxQosmH7", "📍 Houses 1, 2 and 4: https://maps.app.goo.gl/Lpq2exrukpxQosmH7", "📍 Casas 1, 2 e 4: https://maps.app.goo.gl/Lpq2exrukpxQosmH7");
P(/^📍 Ubicación de (?:la Casa (\d)|las Casas (.+?)):$/, m => m[1] ? `📍 Location of House ${m[1]}:` : `📍 Location of Houses ${m[2].replace(" y ", " and ")}:`, m => m[1] ? `📍 Localização da Casa ${m[1]}:` : `📍 Localização das Casas ${m[2].replace(" y ", " e ")}:`);
P(/^📍 Casa (\d): (.+)$/, m => `📍 House ${m[1]}: ${m[2]}`, m => `📍 Casa ${m[1]}: ${m[2]}`);
P(/^📍 Casas (.+?): (http.+)$/, m => `📍 Houses ${m[1].replace(" y ", " and ")}: ${m[2]}`, m => `📍 Casas ${m[1].replace(" y ", " e ")}: ${m[2]}`);
P(/^📖 Normas de estadía: (.+)$/, m => `📖 Stay rules: ${m[1]}`, m => `📖 Normas de estadia: ${m[1]}`);
const pl = (n, s, p) => n == 1 ? s : p;
const NH = ["", ""];
P(/^Anoto: \*(.+?)\* \((\d+) noches?\)\.$/, (m) => `Got it: *${m[1]}* (${m[2]} ${pl(m[2], "night", "nights")}).`, (m) => `Anotado: *${m[1]}* (${m[2]} ${pl(m[2], "noite", "noites")}).`);
P(/^¡Buenas noticias! Para (.+?) hay (\d+) casas? libres?\. ¿Cuál querés ver\?$/, (m) => `Good news! For ${m[1]} there ${m[2] == 1 ? "is 1 house" : "are " + m[2] + " houses"} available. Which one would you like to see?`, (m) => `Boas notícias! Para ${m[1]} ${m[2] == 1 ? "há 1 casa livre" : "há " + m[2] + " casas livres"}. Qual quer ver?`);
P(/^👥 Elegiste \*(.+?)\*\. ¿Cuántas personas se van a alojar\? \(contá adultos y niños\)$/, m => `👥 You chose *${m[1]}*. How many people will be staying? (count adults and children)`, m => `👥 Você escolheu *${m[1]}*. Quantas pessoas vão se hospedar? (conte adultos e crianças)`);
P(/^¿Querés ver las fotos y comodidades de (.+?)\?$/, m => `Would you like to see the photos and amenities of ${m[1]}?`, m => `Quer ver as fotos e comodidades da ${m[1]}?`);
P(/^📸 Fotos y comodidades de (.+?):$/, m => `📸 Photos and amenities of ${m[1]}:`, m => `📸 Fotos e comodidades da ${m[1]}:`);
P(/^(\d+) personas?$/, m => `${m[1]} ${pl(m[1], "person", "people")}`, m => `${m[1]} ${pl(m[1], "pessoa", "pessoas")}`);
P(/^(\d+) sillas?$/, m => `${m[1]} ${pl(m[1], "chair", "chairs")}`, m => `${m[1]} ${pl(m[1], "cadeira", "cadeiras")}`);
P(/^(\d+) menores\/bebés$/, m => `${m[1]} children/babies`, m => `${m[1]} menores/bebês`);
P(/^¿Venís con mascota\? 🐾 \(se acepta una sola\)$/, () => "Are you coming with a pet? 🐾 (only one is accepted)", () => "Vai com pet? 🐾 (aceitamos apenas um)");
P(/^🐾 Se acepta \*una\* mascota por unidad\. Recordá las normas de estadía:$/, () => "🐾 *One* pet per unit is accepted. Remember the stay rules:", () => "🐾 Aceitamos *um* pet por unidade. Lembre-se das normas de estadia:");
X("⚡ Tenemos *estación de carga* para autos eléctricos 🔌 Sirve para autos *uruguayos* 🇺🇾 y *argentinos* 🇦🇷. ¿La vas a usar?", "⚡ We have an *EV charging station* 🔌 It works for *Uruguayan* 🇺🇾 and *Argentine* 🇦🇷 cars. Will you use it?", "⚡ Temos *estação de carga* para carros elétricos 🔌 Serve para carros *uruguaios* 🇺🇾 e *argentinos* 🇦🇷. Vai usar?");
X("🏖️ En verano el *servicio de playa es gratis* 🎁: hasta 4 sillas y una sombrilla por casa. ¿Lo querés incluir?", "🏖️ In summer the *beach service is free* 🎁: up to 4 chairs and an umbrella per house. Would you like to include it?", "🏖️ No verão o *serviço de praia é grátis* 🎁: até 4 cadeiras e um guarda-sol por casa. Quer incluir?");
P(/^(.+?) · (.+?) \((\d+) noches?\) · (\d+) personas?$/, m => `${m[1]} · ${m[2]} (${m[3]} ${pl(m[3], "night", "nights")}) · ${m[4]} ${pl(m[4], "person", "people")}`, m => `${m[1]} · ${m[2]} (${m[3]} ${pl(m[3], "noite", "noites")}) · ${m[4]} ${pl(m[4], "pessoa", "pessoas")}`);
P(/^💰 Total: \*USD (\d+)\* \(aprox\. \$ (\d+)\) por las (\d) casas \(USD (\d+) cada una\)$/, m => `💰 Total: *USD ${m[1]}* (approx. $ ${m[2]}) for the ${m[3]} houses (USD ${m[4]} each)`, m => `💰 Total: *USD ${m[1]}* (aprox. $ ${m[2]}) pelas ${m[3]} casas (USD ${m[4]} cada)`);
P(/^💰 Total: \*USD (\d+)\* \(aprox\. \$ (\d+)\)$/, m => `💰 Total: *USD ${m[1]}* (approx. $ ${m[2]})`, m => `💰 Total: *USD ${m[1]}* (aprox. $ ${m[2]})`);
P(/^💰 Total: USD (\d+) \(aprox\. \$ (\d+)\) por las (\d) casas$/, m => `💰 Total: USD ${m[1]} (approx. $ ${m[2]}) for the ${m[3]} houses`, m => `💰 Total: USD ${m[1]} (aprox. $ ${m[2]}) pelas ${m[3]} casas`);
P(/^💰 Total: USD (\d+) \(aprox\. \$ (\d+)\)$/, m => `💰 Total: USD ${m[1]} (approx. $ ${m[2]})`, m => `💰 Total: USD ${m[1]} (aprox. $ ${m[2]})`);
P(/^🏖️ Servicio de playa gratis \((.+?)\)\.$/, m => `🏖️ Free beach service (${m[1].replace(/(\d+) sillas? y sombrilla/, (x, n) => n + " " + pl(n, "chair", "chairs") + " and umbrella")}).`, m => `🏖️ Serviço de praia grátis (${m[1].replace(/(\d+) sillas? y sombrilla/, (x, n) => n + " " + pl(n, "cadeira", "cadeiras") + " e guarda-sol")}).`);
P(/^⚡ Carga eléctrica: gratuita en verano\.$/, () => "⚡ Electric charging: free in summer.", () => "⚡ Carga elétrica: gratuita no verão.");
P(/^Para confirmar la reserva solicitamos seña del valor de una noche( por casa)?: \*USD (\d+)\* \(aprox\. \$ (\d+)\)\.$/, m => `To confirm the booking we ask for a deposit equal to one night${m[1] ? " per house" : ""}: *USD ${m[2]}* (approx. $ ${m[3]}).`, m => `Para confirmar a reserva solicitamos um sinal no valor de uma noite${m[1] ? " por casa" : ""}: *USD ${m[2]}* (aprox. $ ${m[3]}).`);
P(/^3️⃣ Abrí el perfil de Casitas Atlántida con el enlace de arriba y elegí \*(.+?)\*\.$/, m => `3️⃣ Open the Casitas Atlántida profile with the link above and choose *${m[1]}*.`, m => `3️⃣ Abra o perfil da Casitas Atlántida com o link acima e escolha *${m[1]}*.`);
P(/^3️⃣ Abrí el enlace de arriba: te lleva directo a la casa que elegiste\.$/, () => "3️⃣ Open the link above: it takes you straight to the house you chose.", () => "3️⃣ Abra o link acima: ele leva direto à casa que você escolheu.");
P(/^Publicación de \*(.+?)\* en Airbnb:$/, m => `*${m[1]}* listing on Airbnb:`, m => `Anúncio da *${m[1]}* no Airbnb:`);
P(/^4️⃣ Seleccioná las fechas (.+?) y pagá con tarjeta dentro de Airbnb\.$/, m => `4️⃣ Select the dates ${m[1]} and pay by card inside Airbnb.`, m => `4️⃣ Selecione as datas ${m[1]} e pague com cartão dentro do Airbnb.`);
X("⚠️ El precio en Airbnb puede ser distinto al precio directo, porque incluye la comisión de servicio de la plataforma (15,5% + IVA).", "⚠️ The price on Airbnb may differ from the direct price, because it includes the platform's service fee (15.5% + VAT).", "⚠️ O preço no Airbnb pode ser diferente do preço direto, pois inclui a taxa de serviço da plataforma (15,5% + IVA).");
P(/^🏠 Casas?: (.+)$/, m => `🏠 ${/ y /.test(m[1]) ? "Houses" : "House"}: ${m[1].replace(" y ", " and ")}`, m => `🏠 ${/ y /.test(m[1]) ? "Casas" : "Casa"}: ${m[1].replace(" y ", " e ")}`);
P(/^📅 Entrada: (.+?) – desde 14:00 h$/, m => `📅 Check-in: ${m[1]} – from 2:00 pm`, m => `📅 Entrada: ${m[1]} – a partir das 14:00`);
P(/^📅 Salida: (.+?) – hasta 10:00 h$/, m => `📅 Check-out: ${m[1]} – until 10:00 am`, m => `📅 Saída: ${m[1]} – até as 10:00`);
P(/^📍 Ubicación: (.+)$/, m => `📍 Location: ${m[1]}`, m => `📍 Localização: ${m[1]}`);
P(/^📖 Normas de estadía: (.+)$/, m => `📖 Stay rules: ${m[1]}`, m => `📖 Normas de estadia: ${m[1]}`);
P(/^Titular: (.+)$/, m => `Account holder: ${m[1]}`, m => `Titular: ${m[1]}`);
P(/^• Casa 3: (.+)$/, m => `• House 3: ${m[1]}`, m => `• Casa 3: ${m[1]}`);
P(/^Cada casa es para \*hasta 4 personas\*\. Para (\d+) personas necesitan reservar \*(\d) casas\* 🏡\.$/, m => `Each house is for *up to 4 people*. For ${m[1]} people you need to book *${m[2]} houses* 🏡.`, m => `Cada casa é para *até 4 pessoas*. Para ${m[1]} pessoas vocês precisam reservar *${m[2]} casas* 🏡.`);
P(/^Las casas están pensadas para \*4 personas\* 🏡\. Para ver cómo acomodarlos: de las (\d+) personas, ¿cuántos son \*menores o bebés\*\?$/, m => `The houses are designed for *4 people* 🏡. To see how to place you: of the ${m[1]} people, how many are *children or babies*?`, m => `As casas são pensadas para *4 pessoas* 🏡. Para ver como acomodar: das ${m[1]} pessoas, quantos são *menores ou bebês*?`);
P(/^✅ Para (.+?) hay lugar: les reservamos \*(.+?)\*\.$/, m => `✅ For ${m[1]} there is room: we'll reserve *${m[2]}* for you.`, m => `✅ Para ${m[1]} há lugar: reservamos *${m[2]}* para vocês.`);
P(/^💰 Referencia: USD (\d+) por casa × (\d) = \*USD (\d+)\*\.$/, m => `💰 Reference: USD ${m[1]} per house × ${m[2]} = *USD ${m[3]}*.`, m => `💰 Referência: USD ${m[1]} por casa × ${m[2]} = *USD ${m[3]}*.`);
P(/^¿Seguimos con esas (\d) casas\?$/, m => `Shall we continue with those ${m[1]} houses?`, m => `Seguimos com essas ${m[1]} casas?`);
P(/^🏡 Como son \*(\d) casas\*, en Airbnb se hace una reserva por cada casa \((.+?)\), con las mismas fechas\.$/, m => `🏡 Since they are *${m[1]} houses*, on Airbnb you make one booking per house (${m[2]}), with the same dates.`, m => `🏡 Como são *${m[1]} casas*, no Airbnb se faz uma reserva para cada casa (${m[2]}), com as mesmas datas.`);
P(/^Para esas fechas la estadía mínima es de \*(\d+) noches\*\. ¿Querés probar con otras fechas\?$/, m => `For those dates the minimum stay is *${m[1]} nights*. Would you like to try other dates?`, m => `Para essas datas a estadia mínima é de *${m[1]} noites*. Quer tentar outras datas?`);
P(/^📅 Para \*(.+?)\* te propongo del \*(.+?) al (.+?)\* \((\d+) noches?\)\. ¿Te sirven esas fechas\?$/, m => `📅 For *${TEMA[m[1].toLowerCase()] ? TEMA[m[1].toLowerCase()][0] : m[1]}* I suggest *${m[2]} to ${m[3]}* (${m[4]} nights). Do those dates work for you?`, m => `📅 Para *${TEMA[m[1].toLowerCase()] ? TEMA[m[1].toLowerCase()][1] : m[1]}* proponho de *${m[2]} a ${m[3]}* (${m[4]} noites). Essas datas servem?`);
P(/^Perfecto, llegan el \*(.+?)\*\. ¿Hasta qué día se quedan\? Podés decirme el día de salida \(ej\. \*12 de febrero\*\) o cuántas noches \(ej\. \*5 noches\*\)\.$/, m => `Perfect, you arrive on *${m[1]}*. Until which day are you staying? You can tell me the departure day (e.g. *February 12*) or how many nights (e.g. *5 nights*).`, m => `Perfeito, vocês chegam em *${m[1]}*. Até que dia ficam? Pode me dizer o dia de saída (ex. *12 de fevereiro*) ou quantas noites (ex. *5 noites*).`);
P(/^¿De qué \*mes\* es\? Por ejemplo: \*febrero\*\.$/, () => "Which *month* is it? For example: *February*.", () => "De qual *mês* é? Por exemplo: *fevereiro*.");
P(/^Fuera de verano cuesta \$(\d+) UYU por carga completa\.$/, m => `Outside summer it costs $${m[1]} UYU per full charge.`, m => `Fora do verão custa $${m[1]} UYU por carga completa.`);
const TEMA = { "navidad": ["Christmas", "o Natal"], "fin de año": ["New Year's Eve", "o Réveillon"], "año nuevo": ["New Year", "o Ano Novo"], "carnaval": ["Carnival", "o Carnaval"], "semana de turismo": ["Tourism Week", "a Semana de Turismo"], "semana santa": ["Holy Week", "a Semana Santa"], "reyes": ["Epiphany", "os Reis"] };

/* ---------- meses ---------- */
const MES = {
  en: { ene: "Jan", feb: "Feb", mar: "Mar", abr: "Apr", may: "May", jun: "Jun", jul: "Jul", ago: "Aug", sep: "Sep", sept: "Sep", set: "Sep", oct: "Oct", nov: "Nov", dic: "Dec" },
  pt: { ene: "jan", feb: "fev", mar: "mar", abr: "abr", may: "mai", jun: "jun", jul: "jul", ago: "ago", sep: "set", sept: "set", set: "set", oct: "out", nov: "nov", dic: "dez" },
};
const NOMBRE_MES = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
};

function traducirLinea(s, lang) {
  const i = lang === "en" ? 0 : 1;
  const t = s.trim();
  if (!t) return s;
  if (EX[t]) return s.replace(t, EX[t][i]);
  for (const [re, en, pt] of PH) {
    const m = t.match(re);
    if (m) { const f = i === 0 ? en : pt; const out = typeof f === "function" ? f(m) : f; return s.replace(t, out); }
  }
  return s;
}
function pulirFechas(s, lang) {
  const i = lang;
  // "3 feb 2027 al 12 feb 2027" -> to/a
  s = s.replace(/(\d{1,2} [a-z]{3,4}(?: \d{4})?) al (\d{1,2} [a-z]{3,4})/g, (m, a, b) => a + (lang === "en" ? " to " : " a ") + b);
  s = s.replace(/(\d{1,2}) (ene|feb|mar|abr|may|jun|jul|ago|sept|sep|set|oct|nov|dic)\b/g, (m, d, mes) => d + " " + MES[lang][mes]);
  s = s.replace(/\bCasas? (\d)/g, (m, n) => (lang === "en" ? (/^Casas/.test(m) ? "Houses " : "House ") : m.split(" ")[0] + " ") + n);
  s = s.replace(/\b(House|Casa) (\d) \+ (House|Casa) (\d)/g, (m, a, n, b, k) => a + " " + n + " + " + b + " " + k);
  return s;
}
function traducir(s, lang) {
  if (!lang || lang === "es" || typeof s !== "string") return s;
  const out = s.split("\n").map(l => traducirLinea(l, lang)).join("\n");
  return pulirFechas(out, lang);
}

/* ---------- entrada del cliente -> español ---------- */
const ORD = /(\d{1,2})(?:st|nd|rd|th|º|°|o)\b/g;
const MES_ENTRADA = {
  en: { january: "enero", jan: "ene", february: "febrero", feb: "feb", march: "marzo", mar: "mar", april: "abril", apr: "abr", may: "mayo", june: "junio", jun: "jun", july: "julio", jul: "jul", august: "agosto", aug: "ago", september: "septiembre", sept: "sep", sep: "sep", october: "octubre", oct: "oct", november: "noviembre", nov: "nov", december: "diciembre", dec: "dic" },
  pt: { janeiro: "enero", jan: "ene", fevereiro: "febrero", fev: "feb", marco: "marzo", "março": "marzo", abril: "abril", abr: "abr", maio: "mayo", mai: "may", junho: "junio", jun: "jun", julho: "julio", jul: "jul", agosto: "agosto", ago: "ago", setembro: "septiembre", set: "sep", outubro: "octubre", out: "oct", novembro: "noviembre", nov: "nov", dezembro: "diciembre", dez: "dic" },
};
const TEXTO = {
  en: [
    [/\b(christmas( eve)?|xmas)\b/g, "navidad"], [/\bnew year'?s? eve\b/g, "fin de año"], [/\bnew year'?s?( day)?\b/g, "año nuevo"], [/\bcarnival\b/g, "carnaval"], [/\bholy week|easter\b/g, "semana santa"], [/\btourism week\b/g, "semana de turismo"],
    [/\b(from|between)\b(?= *(?:\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)))/g, "del"], [/(?<=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)) *\b(?:until|till|through|thru|to|and)\b *(?=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))/g, " al "], [/(?<=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)) *[-–] *(?=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))/g, " al "], [/\bof\b/g, "de"],
    [/\bnights?\b/g, "noches"], [/\bweeks?\b/g, "semana"], [/\bpeople|persons|guests|adults\b/g, "personas"],
    [/^(yes|yeah|yep|yup|sure|ok|okay|please|of course|definitely|go ahead|continue|show me|sounds good)\b.*$/, "si"], [/^(no|nope|nah|not now|no thanks|no thank you|none|nothing)\b.*$/, "no"],
    [/\b(talk|speak) to (someone|a person|a human|somebody|an agent|the owner)\b|\bhuman\b|\bagent\b|\bowner\b/g, "hablar con alguien"],
    [/\b(book|booking|reserve|reservation)\b/g, "reservar"], [/\b(availability|available|vacancy)\b/g, "disponibilidad"], [/\b(price|prices|rate|rates|cost|how much)\b/g, "precio"],
    [/\b(pets?|dogs?|cats?|puppy)\b/g, "mascota"], [/\b(location|address|where are you|how to get|map|directions)\b/g, "ubicacion"], [/\bbeach\b/g, "playa"],
    [/\b(check.?in|check.?out|arrival time|keys?)\b/g, "check-in"], [/\b(wifi|wi-fi|internet)\b/g, "wifi"], [/\b(air ?conditioning|a\/c|heating)\b/g, "aire"], [/\b(kitchen|fridge|microwave|grill|bbq)\b/g, "cocina"],
    [/\b(cancel|cancell?ation|refund|reschedule)\w*\b/g, "cancelacion"], [/\b(included|includes|what is included|linen|towels?)\b/g, "incluye"], [/\b(parking|garage)\b/g, "estacionamiento"],
    [/\b(smoking|noise|parties|party|visitors|quiet hours)\b/g, "ruido"], [/\b(deposit|payment|pay|transfer|credit card|card)\b/g, "sena"], [/\b(rules|regulations|house rules)\b/g, "normas"],
    [/\b(faq|questions|help|info|information)\b/g, "preguntas"], [/\b(restart|start over|reset|menu)\b/g, "menu"],
    [/\b(electric (car|vehicle)|ev|charger|charging)\b/g, "auto electrico"], [/\b(chairs?|umbrella)\b/g, "sillas"],
  ],
  pt: [
    [/\b(natal)\b/g, "navidad"], [/\b(r[eé]veillon|v[eé]spera de ano novo)\b/g, "fin de año"], [/\bano novo\b/g, "año nuevo"], [/\bcarnaval\b/g, "carnaval"], [/\bsemana santa|p[aá]scoa\b/g, "semana santa"],
    [/\bdia\b/g, ""], [/\b(de|do|desde|entre|a partir de)\b(?= *\d)/g, "del"], [/(?<=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)) * (?:at[eé]|ate|ao|a|e|à)(?![a-zà-ú]) *(?=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))/g, " al "], [/(?<=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)) *[-–] *(?=\d|(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))/g, " al "],
    [/\bnoites?\b/g, "noches"], [/\bsemanas?\b/g, "semana"], [/\b(pessoas|hospedes|hóspedes|adultos)\b/g, "personas"],
    [/^(sim|claro|com certeza|certo|pode ser|quero|bora|vamos|continuar|seguir|mostre|mostra|ok|beleza|perfeito|tudo bem)\b.*$/, "si"], [/^(n[aã]o|nao|agora n[aã]o|n[aã]o obrigad[oa]|nenhum|nenhuma|nada)\b.*$/, "no"],
    [/\b(falar com (algu[eé]m|uma pessoa|um humano|o dono|o propriet[aá]rio|atendente))\b|\batendente\b|\bhumano\b/g, "hablar con alguien"],
    [/\b(reservar|reserva|reservas)\b/g, "reservar"], [/\b(disponibilidade|dispon[ií]vel|vaga)\b/g, "disponibilidad"], [/\b(pre[cç]o|pre[cç]os|tarifa|valor|quanto custa|quanto fica)\b/g, "precio"],
    [/\b(pets?|cachorro|cachorra|c[aã]o|gato|gata|animal)\b/g, "mascota"], [/\b(localiza[cç][aã]o|endere[cç]o|onde fica|onde ficam|como chegar|mapa)\b/g, "ubicacion"], [/\bpraia\b/g, "playa"],
    [/\b(check.?in|check.?out|hor[aá]rio de (chegada|sa[ií]da)|chaves?)\b/g, "check-in"], [/\b(wifi|wi-fi|internet)\b/g, "wifi"], [/\b(ar.?condicionado|ar condicionado|climatiza[cç][aã]o|aquecimento)\b/g, "aire"], [/\b(cozinha|geladeira|micro.?ondas|churrasqueira|grelha)\b/g, "cocina"],
    [/\b(cancel\w*|reembolso|devolu[cç][aã]o|remarcar|remarca[cç][aã]o)\b/g, "cancelacion"], [/\b(inclui|incluso|incluído|incluido|roupa de cama|toalhas?)\b/g, "incluye"], [/\b(estacionamento|garagem|vaga de carro)\b/g, "estacionamiento"],
    [/\b(fumar|barulho|festas?|visitas?|silêncio|silencio)\b/g, "ruido"], [/\b(sinal|pagamento|pagar|transfer[eê]ncia|cart[aã]o)\b/g, "sena"], [/\b(regras|regulamento|normas)\b/g, "normas"],
    [/\b(perguntas|d[uú]vidas?|ajuda|informa[cç][oõ]es|informa[cç][aã]o)\b/g, "preguntas"], [/\b(reiniciar|recome[cç]ar|come[cç]ar de novo|menu)\b/g, "menu"],
    [/\b(carro el[eé]trico|ve[ií]culo el[eé]trico|carregador|carregar)\b/g, "auto electrico"], [/\b(cadeiras?|guarda.?sol)\b/g, "sillas"],
  ],
};
function aEspanol(txt, lang) {
  if (!lang || lang === "es" || !txt) return txt;
  let s = String(txt).toLowerCase().normalize("NFC");
  s = s.replace(ORD, "$1");
  s = s.replace(/(\d{1,2} [a-zñ]+|[a-zñ]+ \d{1,2}),(?= *\d{4})/g, "$1");
  // meses
  const mm = MES_ENTRADA[lang];
  const reMes = new RegExp("\\b(" + Object.keys(mm).sort((a, b) => b.length - a.length).join("|") + ")\\b", "g");
  s = s.replace(reMes, (m) => (lang === "pt" && m === "a") ? m : mm[m]);
  // inglés: "december 3" / "dec 3rd to 12" -> "3 de diciembre"
  if (lang === "en") s = s.replace(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic) (\d{1,2})(?!\d)/g, (m, mes, d) => d + " " + mes);
  for (const [re, rep] of TEXTO[lang]) s = s.replace(re, rep);
  s = s.replace(/\s+/g, " ").trim();
  // "3 al 12 diciembre" y "3 diciembre al 12 diciembre" ya los entiende el bot
  return s;
}

/* ---------- detección ---------- */
const LB = '(?<![a-zà-ú])', RB = '(?![a-zà-ú])';
const PISTAS0 = {
  en: /\b(hi|hello|hey|good (morning|afternoon|evening)|please|thanks|thank you|booking|book|available|availability|nights?|people|persons|guests|from|to|do you|can i|i would|i want|i need|we are|looking for|how much|price|dates?|house|pets?|beach|check.?in|december|january|february|march|april|june|july|august|september|october|november|christmas|new year|english)\b/,
  pt: /\b(ol[aá]|oi|bom dia|boa tarde|boa noite|obrigad[oa]|por favor|reserva|reservar|dispon[ií]vel|disponibilidade|noites?|pessoas|h[oó]spedes|quanto|pre[cç]o|datas?|casa|praia|voc[eê]s?|gostaria|quero|preciso|estamos|procurando|portugu[eê]s|dezembro|janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|natal|ano novo|n[aã]o|sim|tem|tudo bem)\b/,
  es: /\b(hola|buenas|buen d[ií]a|buenos d[ií]as|gracias|por favor|reserva|reservar|disponib\w*|noches?|personas|cu[aá]nto|precio|fechas?|casa|playa|quiero|necesito|estamos|busco|buscamos|queremos|diciembre|enero|febrero|marzo|navidad|a[nñ]o nuevo|espa[nñ]ol|tienen|somos)\b/,
};
const PISTAS = {}; for (const k of Object.keys(PISTAS0)) { const src = PISTAS0[k].source.replace(/^\\b\(/, LB + '(').replace(/\)\\b$/, ')' + RB); PISTAS[k] = new RegExp(src); }
function detectar(txt) {
  const s = String(txt || "").toLowerCase();
  if (/\b(english|ingl[eé]s|inglês|in english)\b/.test(s)) return "en";
  if (/\b(portugu[eê]s|portuguese|em portugu)\b/.test(s)) return "pt";
  if (/\b(espa[nñ]ol|spanish|castellano|en espa[nñ]ol)\b/.test(s)) return "es";
  const sc = { en: 0, pt: 0, es: 0 };
  for (const k of Object.keys(PISTAS)) { const g = new RegExp(PISTAS[k].source, "g"); sc[k] = (s.match(g) || []).length; }
  if (/[ãõç]/.test(s)) sc.pt += 2;
  if (/[ñ¿¡]/.test(s)) sc.es += 2;
  const best = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0];
  if (sc[best] === 0) return null;
  if (best === "es" && sc.en === 0 && sc.pt === 0) return "es";
  const second = Object.keys(sc).filter(k => k !== best).map(k => sc[k]).sort((a, b) => b - a)[0];
  return sc[best] > second ? best : null;
}

module.exports = { traducir, aEspanol, detectar, MES, NOMBRE_MES };
