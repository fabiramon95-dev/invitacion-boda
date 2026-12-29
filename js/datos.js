// ============================================================
//  DATOS DE LA INVITACIÓN  ·  Editá solo este archivo.
//  Lo que dejes vacío ("") simplemente no se muestra.
// ============================================================
const datosBoda = {
  novio: "Fabian",
  novia: "Luz",

  // Fecha y lugar
  fechaTexto: "Sábado, 27 de noviembre de 2027",
  lugarTexto: "Nueva Italia, Paraguay",

  // Para la cuenta regresiva y los botones de calendario (hora de Paraguay)
  fechaEvento: "2027-11-27T17:00:00",   // inicio de la ceremonia
  fechaFin:    "2027-11-28T02:00:00",   // fin estimado de la fiesta

  // Mientras sea true, el itinerario avisa que los horarios pueden cambiar.
  // Cuando estén definidos, ponelo en false.
  horariosProvisionales: true,

  ceremonia: {
    hora: "17:00 hs",
    lugar: "Parroquia San Isidro Labrador",        // ← Nombre de la iglesia (ej: "Parroquia San Francisco")
    direccion: "",    // ← Calle o referencia (opcional)
    mapa: "https://maps.app.goo.gl/NMCebqG2nXj7tQgt8"
  },
  recepcion: {
    hora: "19:00 hs",
    lugar: "Antina",        // ← Nombre del salón
    direccion: "",    // ← Calle o referencia (opcional)
    mapa: "https://maps.app.goo.gl/E9EDxomRxgsg68qq5"
  },

  // Texto de bienvenida
  mensajeBienvenida: "Hay momentos que merecen compartirse con la gente que más queremos. Este es uno de ellos, y no sería lo mismo sin vos.",

  // Sección "A tener en cuenta"
  codigoVestimenta: "Formal / elegante. Te pedimos reservar el color blanco para la novia.",
  regalos: "Tu presencia es nuestro mayor regalo. Si querés tener un detalle con nosotros, escribinos y te contamos cómo.",
  ninos: "",   // ← Opcional. Ej: "Será una celebración solo para adultos." (vacío = no se muestra)
  informacionAdicional: "Si necesitás ayuda con el traslado o tenés alguna duda, escribinos por WhatsApp.",

  // Confirmación de asistencia
  fechaLimiteConfirmacion: "22 de noviembre de 2027",   // ← Ej: "30 de octubre de 2027"
  // Número con código de país, solo dígitos. Paraguay: 595 + 9 dígitos (ej: 595981123456)
  whatsapp: "595985983559",
  mensajeConfirmacion: "¡Hola! Soy [tu nombre] y quiero confirmar mi asistencia a la boda de Luz y Fabian. Somos [cantidad] persona(s).",

  // Dirección de tu Google Apps Script (termina en /exec).
  // Si está vacío, se muestra solo el botón de WhatsApp.
  confirmacionesURL: "https://script.google.com/macros/s/AKfycbx5fjdgxqZu_3Z58Fb31ZsiuSFzrv-0nwcb6Mh9NXAVj_9VzHYivO2zznPm6o-qX2Oz/exec",

  // Itinerario: editá, agregá o quitá momentos
  itinerario: [
    { hora: "17:00 hs", titulo: "Ceremonia", detalle: "Nos casamos. Te pedimos llegar unos minutos antes." },
    { hora: "18:00 hs", titulo: "Fotos y traslado", detalle: "Un rato para las fotos y para llegar al lugar de la fiesta." },
    { hora: "19:00 hs", titulo: "Recepción", detalle: "Nos encontramos para recibirte y celebrar juntos." },
    { hora: "20:00 hs", titulo: "Brindis", detalle: "Levantamos las copas por esta nueva etapa." },
    { hora: "21:00 hs", titulo: "Cena", detalle: "Compartimos la mesa y una linda velada." },
    { hora: "22:00 hs", titulo: "¡A bailar!", detalle: "Música, baile y mucha alegría." }
  ]
};
