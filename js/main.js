/* =========================================================
   CONFIGURACIÓN
   Pega aquí tu clave de Web3Forms (gratis en https://web3forms.com).
   Los mensajes del formulario llegarán al email con el que la crees.
   ========================================================= */
const WEB3FORMS_KEY = "TU_ACCESS_KEY";

const IDIOMAS = ["es", "eu", "fr"];
const STORAGE_LANG = "kraken-idioma";
let idioma = "es";

// Guardar el castellano original del HTML para poder volver a él
document.querySelectorAll("[data-i18n]").forEach((el) => {
  I18N.es[el.dataset.i18n] ??= el.innerHTML;
});
document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
  el.dataset.i18nAttr.split(";").forEach((par) => {
    const [attr, clave] = par.split(":");
    I18N.es[clave] ??= el.getAttribute(attr);
  });
});

// Devuelve el texto traducido (si falta, usa el castellano)
const t = (clave) => I18N[idioma][clave] ?? I18N.es[clave] ?? "";

function aplicarIdioma(nuevo) {
  idioma = IDIOMAS.includes(nuevo) ? nuevo : "es";
  document.documentElement.lang = idioma;
  document.title = t("meta.title");
  document.querySelector('meta[name="description"]').content = t("meta.desc");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18n); // textos propios y fijos, sin datos del usuario
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((par) => {
      const [attr, clave] = par.split(":");
      el.setAttribute(attr, t(clave));
    });
  });
  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === idioma));
  });
  document.getElementById("idiomaField").value = t("lang.name");
  estado(""); // limpiar mensajes del formulario en el idioma anterior
  Tema.actualizarBoton(); // traducir la etiqueta del botón de tema
  Antispam.actualizar({ idioma }); // captcha en el mismo idioma
  document.dispatchEvent(new CustomEvent("idiomacambiado", { detail: idioma })); // aviso de cookies

  // Los enlaces a la política de privacidad abren la versión en el idioma actual
  document.querySelectorAll("[data-privacidad]").forEach((a) => {
    a.href = `privacidad.html?lang=${idioma}`;
  });

  try { localStorage.setItem(STORAGE_LANG, idioma); } catch { /* sin almacenamiento */ }
}

// Idioma inicial: ?lang=eu en la URL > elección guardada > idioma del navegador > castellano
function idiomaInicial() {
  const param = new URLSearchParams(location.search).get("lang");
  if (IDIOMAS.includes(param)) return param;
  try {
    const guardado = localStorage.getItem(STORAGE_LANG);
    if (IDIOMAS.includes(guardado)) return guardado;
  } catch { /* sin almacenamiento */ }
  const nav = (navigator.language || "es").slice(0, 2).toLowerCase();
  return IDIOMAS.includes(nav) ? nav : "es";
}

document.querySelectorAll("[data-lang]").forEach((b) => {
  b.addEventListener("click", () => {
    aplicarIdioma(b.dataset.lang);
    Consentimiento.evento("cambio_idioma", { idioma });
  });
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== Parallax de la cabecera y las dos bandas ===== */
const capas = [...document.querySelectorAll(".parallax__bg")];
const navEl = document.getElementById("nav");
let ticking = false;

function onScroll() {
  const vh = window.innerHeight;
  if (!reduceMotion) {
    capas.forEach((capa) => {
      const caja = capa.parentElement.getBoundingClientRect();
      // Solo se mueve si la sección está (casi) en pantalla
      if (caja.bottom < -100 || caja.top > vh + 100) return;
      const speed = parseFloat(capa.dataset.speed) || 0.3;
      // Desplazamiento según la distancia del centro de la sección al centro de la pantalla
      const offset = (caja.top + caja.height / 2 - vh / 2) * -speed;
      capa.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }
  // La navegación pasa a sólida al dejar atrás la cabecera
  navEl.classList.toggle("solid", window.scrollY > vh * 0.6);
  ticking = false;
}
const pedirFrame = () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } };
window.addEventListener("scroll", pedirFrame, { passive: true });
window.addEventListener("resize", pedirFrame);
onScroll();

/* ===== Aparición de elementos al hacer scroll ===== */
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ===== Formulario: tipo de mensaje y plan ===== */
const contactForm = document.getElementById("contactForm");
const planField = document.getElementById("planField");
const planSelect = document.getElementById("planSelect");
const radiosTipo = contactForm.querySelectorAll('input[name="tipo"]');

// El selector de plan solo aparece cuando tiene sentido
function actualizarPlan() {
  const tipo = contactForm.querySelector('input[name="tipo"]:checked').value;
  const mostrar = tipo === "Contratar un plan" || tipo === "Presupuesto a medida";
  planField.classList.toggle("hidden", !mostrar);
  if (!mostrar) planSelect.value = "";
}
radiosTipo.forEach((r) => r.addEventListener("change", actualizarPlan));

// Los botones con data-tipo / data-plan rellenan el formulario automáticamente
document.querySelectorAll("[data-tipo]").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    const radio = [...radiosTipo].find((r) => r.value === enlace.dataset.tipo);
    if (radio) radio.checked = true;
    actualizarPlan();
    if (enlace.dataset.plan) planSelect.value = enlace.dataset.plan;
    Consentimiento.evento("clic_cta", { tipo_mensaje: enlace.dataset.tipo, plan: enlace.dataset.plan || "ninguno" });
  });
});
actualizarPlan();

/* ===== Envío con Web3Forms ===== */
const contactBtn = document.getElementById("contactBtn");
const contactStatus = document.getElementById("contactStatus");

function estado(msg, tipo = "") {
  contactStatus.textContent = msg;
  contactStatus.className = "form__status " + tipo;
}

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Validación nativa del navegador
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }
  if (!WEB3FORMS_KEY || WEB3FORMS_KEY === "TU_ACCESS_KEY") {
    estado(t("msg.key"), "error");
    return;
  }

  // Antispam: tiempo mínimo y captcha resuelto
  if (!Antispam.tiempoValido()) {
    estado(t("msg.tooFast"), "error");
    return;
  }
  if (!Antispam.disponible()) {
    estado(t("msg.captchaLoad"), "error");
    return;
  }
  const tokenCaptcha = Antispam.token();
  if (!tokenCaptcha) {
    estado(t("msg.captcha"), "error");
    return;
  }

  const datos = Object.fromEntries(new FormData(contactForm));
  datos.access_key = WEB3FORMS_KEY;
  datos["h-captcha-response"] = tokenCaptcha;
  // Prueba del consentimiento: fecha y hora en que se aceptó la política
  datos.privacidad = `${t("form.consentOk")} — ${new Date().toISOString()}`;
  // El asunto incluye tipo, plan e idioma para clasificar los correos fácilmente
  datos.subject = `[${datos.tipo}${datos.plan ? " · " + datos.plan : ""} · ${idioma.toUpperCase()}] ${datos.name}${datos.empresa ? " (" + datos.empresa + ")" : ""}`;
  datos.from_name = "Web Kraken Components";
  if (!datos.plan) delete datos.plan;

  contactBtn.disabled = true;
  contactBtn.textContent = t("msg.sending");
  estado("");

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(datos),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      estado(t("msg.ok"), "ok");
      // Estadística: contacto enviado (solo si se aceptaron las cookies analíticas)
      Consentimiento.evento("generate_lead", { tipo_mensaje: datos.tipo, plan: datos.plan || "ninguno", idioma });
      contactForm.reset();
      document.getElementById("idiomaField").value = t("lang.name");
      actualizarPlan();
    } else {
      estado(t("msg.error"), "error");
    }
  } catch {
    estado(t("msg.net"), "error");
  } finally {
    Antispam.reiniciar(); // cada token de captcha solo sirve una vez
    contactBtn.disabled = false;
    contactBtn.textContent = t("form.send");
  }
});

/* ===== Año automático en el pie ===== */
document.getElementById("year").textContent = new Date().getFullYear();

/* ===== Captcha: se inicia con el idioma y el tema actuales ===== */
const idiomaDeInicio = idiomaInicial();
Antispam.iniciar("captcha", { idioma: idiomaDeInicio, tema: Tema.actual() });
document.addEventListener("temacambiado", (e) => Antispam.actualizar({ tema: e.detail }));

// Aplicar el idioma inicial al final, cuando todo está listo
aplicarIdioma(idiomaDeInicio);
