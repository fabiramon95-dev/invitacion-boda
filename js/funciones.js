document.addEventListener("DOMContentLoaded", () => {
  const d = datosBoda;
  const $ = id => document.getElementById(id);

  // Escribe texto; si está vacío, oculta el elemento (o el contenedor indicado)
  const put = (id, value, hideTarget) => {
    const el = $(id);
    if (!el) return;
    const text = value == null ? "" : String(value).trim();
    el.textContent = text;
    const target = hideTarget ? $(hideTarget) : el;
    if (target) target.classList.toggle("hidden", !text);
  };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Textos ----------
  put("welcomeText", d.mensajeBienvenida);
  put("welcomeDate", d.fechaTexto);
  put("welcomePlace", d.lugarTexto);
  put("dressCode", d.codigoVestimenta);
  put("giftText", d.regalos);
  put("kidsText", d.ninos, "kidsCard");
  put("extraText", d.informacionAdicional);

  const confirmText = d.fechaLimiteConfirmacion
    ? `Te pedimos confirmar tu asistencia antes del ${d.fechaLimiteConfirmacion}.`
    : "Te pedimos confirmar tu asistencia con anticipación.";
  put("confirmText", confirmText);
  put("rsvpDeadline", d.fechaLimiteConfirmacion ? `Confirmá antes del ${d.fechaLimiteConfirmacion}` : "");

  if (d.horariosProvisionales) {
    put("itineraryIntro", "Así va a ser nuestro día, paso a paso. Los horarios pueden ajustarse y te avisaremos si cambia algo.");
  }

  // ---------- Itinerario ----------
  const itinerary = $("itineraryList");
  if (itinerary && Array.isArray(d.itinerario)) {
    itinerary.innerHTML = d.itinerario.map(item => `
      <article class="timeline-item">
        <span class="timeline-time">${esc(item.hora)}</span>
        <span class="timeline-dot"></span>
        <div><h3>${esc(item.titulo)}</h3><p>${esc(item.detalle)}</p></div>
      </article>`).join("");
  }

  // ---------- Toast ----------
  let toastTimer;
  const toast = message => {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  const copyText = async text => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (err) { /* sin soporte */ }
      area.remove();
    }
    toast("Dirección copiada");
  };

  // ---------- Tarjetas de eventos ----------
  const setupEvent = (prefix, ev) => {
    put(prefix + "Date", d.fechaTexto);
    put(prefix + "Time", ev.hora);
    put(prefix + "Place", ev.lugar);
    put(prefix + "Address", ev.direccion);
    const map = $(prefix + "Map");
    if (ev.mapa) map.href = ev.mapa; else map.classList.add("hidden");
    const copyBtn = $(prefix + "Copy");
    const addr = [ev.lugar, ev.direccion, d.lugarTexto].filter(Boolean).join(", ");
    if (ev.lugar || ev.direccion) {
      copyBtn.addEventListener("click", () => copyText(addr));
    } else {
      copyBtn.classList.add("hidden");
    }
  };
  setupEvent("ceremony", d.ceremonia);
  setupEvent("reception", d.recepcion);

  // ---------- Calendario ----------
  const compact = iso => iso.replace(/[-:]/g, "").slice(0, 15);   // 20271127T170000
  const start = compact(d.fechaEvento);
  const end = compact(d.fechaFin || d.fechaEvento);
  const evTitle = `Boda de ${d.novia} y ${d.novio}`;
  const evPlace = [d.ceremonia.lugar, d.ceremonia.direccion, d.lugarTexto].filter(Boolean).join(", ");
  const evNotes = `Ceremonia: ${d.ceremonia.hora}. Recepción: ${d.recepcion.hora}. Ubicación ceremonia: ${d.ceremonia.mapa}`;

  $("gcalButton").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(evTitle)}&dates=${start}/${end}&ctz=America/Asuncion` +
    `&location=${encodeURIComponent(evPlace)}&details=${encodeURIComponent(evNotes)}`;

  const icsEscape = t => String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  $("icsButton").addEventListener("click", () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitacion de boda//ES", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:boda-${start}@invitacion`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=America/Asuncion:${start}`,
      `DTEND;TZID=America/Asuncion:${end}`,
      `SUMMARY:${icsEscape(evTitle)}`,
      `LOCATION:${icsEscape(evPlace)}`,
      `DESCRIPTION:${icsEscape(evNotes)}`,
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "boda-luz-y-fabian.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // ---------- Confirmación personalizada por invitado ----------
  const apiURL = String(d.confirmacionesURL || "").trim();
  const token = new URLSearchParams(window.location.search).get("id") || "";
  const actions = $("rsvpActions");
  const status = $("formStatus");
  const yesButton = $("confirmYes");
  const noButton = $("confirmNo");
  const guestGreeting = $("guestGreeting");
  const modal = $("rsvpModal");
  const modalTitle = $("rsvpModalTitle");
  const modalMessage = $("rsvpModalMessage");
  const closeModal = () => {
    modal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  };
  const showResponseModal = state => {
    if (state === "CONFIRMADO") {
      modalTitle.textContent = "¡Qué alegría!";
      modalMessage.textContent = "¡Gracias por confirmar tu asistencia! Nos llena de felicidad saber que vas a compartir con nosotros este día tan especial. ¡Te esperamos!";
    } else {
      modalTitle.textContent = "¡Gracias por avisarnos!";
      modalMessage.textContent = "Lamentamos que no puedas acompañarnos, pero agradecemos de corazón que nos hayas comunicado tu decisión. Te enviamos un abrazo grande.";
    }
    modal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    $("rsvpModalAccept").focus();
  };
  $("rsvpModalAccept").addEventListener("click", closeModal);
  $("rsvpModalClose").addEventListener("click", closeModal);
  modal.querySelector("[data-close-modal]").addEventListener("click", closeModal);
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.classList.contains("hidden")) closeModal(); });

  const jsonp = (params) => new Promise((resolve, reject) => {
    const callbackName = "bodaCallback_" + Math.random().toString(36).slice(2);
    const script = document.createElement("script");
    const timer = window.setTimeout(() => finish(new Error("Tiempo de espera agotado")), 12000);
    function finish(error, data) {
      window.clearTimeout(timer);
      delete window[callbackName];
      script.remove();
      if (error) reject(error); else resolve(data);
    }
    window[callbackName] = data => finish(null, data);
    script.onerror = () => finish(new Error("No se pudo conectar"));
    const query = new URLSearchParams({ ...params, callback: callbackName, _: String(Date.now()) });
    script.src = apiURL + (apiURL.includes("?") ? "&" : "?") + query.toString();
    document.head.appendChild(script);
  });

  const showSavedState = state => {
    actions.classList.add("hidden");
    status.textContent = state === "CONFIRMADO"
      ? "¡Muchas gracias por confirmar! Nos alegra muchísimo que nos acompañes."
      : "¡Muchas gracias por avisarnos! Sentiremos que no puedas acompañarnos.";
  };

  const setBusy = busy => { yesButton.disabled = busy; noButton.disabled = busy; };
  async function saveAnswer(answer) {
    setBusy(true);
    status.textContent = "Guardando tu respuesta…";
    try {
      const result = await jsonp({ action: "respond", id: token, respuesta: answer });
      if (!result || !result.ok) throw new Error(result && result.error ? result.error : "No se pudo guardar");
      showSavedState(result.estado);
      showResponseModal(result.estado);
    } catch (error) {
      status.textContent = "No pudimos guardar tu respuesta. Revisá tu conexión e intentá nuevamente.";
      setBusy(false);
    }
  }
  yesButton.addEventListener("click", () => saveAnswer("CONFIRMADO"));
  noButton.addEventListener("click", () => saveAnswer("CANCELADO"));

  if (!apiURL) {
    status.textContent = "La confirmación todavía no está configurada. Escribinos por WhatsApp.";
    const phone = String(d.whatsapp || "").replace(/\D/g, "");
    if (phone.length >= 11) {
      const link = $("rsvpButton");
      link.href = `https://wa.me/${phone}`;
      link.classList.remove("hidden");
    }
  } else if (!token || !/^[a-f0-9]{32}$/i.test(token)) {
    status.textContent = "Este enlace de invitación no es válido. Por favor, contactanos para recibir el enlace correcto.";
  } else {
    jsonp({ action: "status", id: token }).then(result => {
      if (!result || !result.ok) throw new Error("Invitación no encontrada");
      if (result.nombre) guestGreeting.textContent = `Invitación para ${result.nombre}`;
      if (result.estado === "CONFIRMADO" || result.estado === "CANCELADO") showSavedState(result.estado);
      else {
        status.textContent = "Elegí una opción para avisarnos si nos vas a acompañar.";
        actions.classList.remove("hidden");
      }
    }).catch(() => {
      status.textContent = "No encontramos esta invitación. Verificá el enlace o escribinos por WhatsApp.";
    });
  }

  // ---------- Pétalos y hojas ----------
  const lanzarPetalos = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const capa = document.createElement("div");
    capa.className = "petals";
    capa.setAttribute("aria-hidden", "true");
    const colores = ["#e8c4bc", "#f3dcd3", "#dfc9a8", "#c9a877", "#a9ab85"];
    for (let i = 0; i < 45; i++) {
      const p = document.createElement("span");
      const color = colores[i % colores.length];
      const size = 10 + Math.random() * 12;
      if (color === "#a9ab85") p.className = "leaf";
      p.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * 1.3}px;background:${color};` +
        `animation-duration:${4 + Math.random() * 3}s;animation-delay:${Math.random() * 2.5}s;` +
        `--drift:${Math.random() * 160 - 80}px;--spin:${Math.random() * 720 - 360}deg`;
      capa.appendChild(p);
    }
    document.body.appendChild(capa);
    setTimeout(() => capa.remove(), 10000);
  };

  // ---------- Música ----------
  const music = $("music");
  const musicToggle = $("musicToggle");
  const paintMusic = () => {
    musicToggle.textContent = music.paused ? "♫" : "❚❚";
    musicToggle.setAttribute("aria-label", music.paused ? "Reproducir música" : "Pausar música");
  };
  const playMusic = () => music.play().catch(paintMusic);
  music.addEventListener("play", paintMusic);
  music.addEventListener("pause", paintMusic);
  musicToggle.addEventListener("click", () => { if (music.paused) playMusic(); else music.pause(); });

  // ---------- Sobre ----------
  const button = $("openInvite");
  button.addEventListener("click", () => {
    if (button.classList.contains("open")) return;
    button.classList.add("open");
    playMusic();
    musicToggle.classList.remove("hidden");
    paintMusic();
    setTimeout(lanzarPetalos, 600);
    button.setAttribute("aria-expanded", "true");
    $("tapHint").textContent = "Abriendo la invitación…";
    window.setTimeout(() => {
      $("invitation").classList.remove("hidden");
      $("invitation").scrollIntoView({ behavior: "smooth" });
    }, 2850);
  });

  // ---------- Cuenta regresiva ----------
  const target = new Date(d.fechaEvento).getTime();
  function updateCountdown() {
    if (Number.isNaN(target)) return;
    const diff = target - Date.now();
    const values = diff <= 0
      ? [0, 0, 0, 0]
      : [
          Math.floor(diff / 86400000),
          Math.floor((diff % 86400000) / 3600000),
          Math.floor((diff % 3600000) / 60000),
          Math.floor((diff % 60000) / 1000)
        ];
    ["days", "hours", "minutes", "seconds"].forEach((id, i) => { $(id).textContent = values[i]; });
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
});
