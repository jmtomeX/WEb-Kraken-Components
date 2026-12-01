/* =========================================================
   TEMA (claro / oscuro) — compartido por todas las páginas
   Se carga en el <head> para aplicar el tema guardado antes
   de que se pinte la página y evitar un destello de color.
   Sin elección guardada, la página sigue al sistema.
   ========================================================= */
(function () {
  const STORAGE_TEMA = "kraken-tema";
  const raiz = document.documentElement;
  const temaSistema = window.matchMedia("(prefers-color-scheme: dark)");

  // 1) Aplicar el tema guardado lo antes posible
  try {
    const guardado = localStorage.getItem(STORAGE_TEMA);
    if (guardado === "light" || guardado === "dark") raiz.dataset.theme = guardado;
  } catch { /* sin almacenamiento: se usa la preferencia del sistema */ }

  // Etiquetas del botón en los tres idiomas (describen la acción que hará)
  const ETIQUETAS = {
    es: { dark: "Activar modo oscuro", light: "Activar modo claro" },
    eu: { dark: "Modu iluna aktibatu", light: "Modu argia aktibatu" },
    fr: { dark: "Activer le mode sombre", light: "Activer le mode clair" },
  };

  // Tema efectivo: el elegido con el botón o, si no hay, el del sistema
  function actual() {
    return raiz.dataset.theme || (temaSistema.matches ? "dark" : "light");
  }

  function actualizarBoton() {
    const boton = document.getElementById("themeToggle");
    if (!boton) return;
    const textos = ETIQUETAS[raiz.lang] || ETIQUETAS.es;
    const etiqueta = actual() === "dark" ? textos.light : textos.dark;
    boton.setAttribute("aria-label", etiqueta);
    boton.title = etiqueta;
  }

  // Avisar al resto de scripts (p. ej. el captcha) de que el tema ha cambiado
  function avisar() {
    actualizarBoton();
    document.dispatchEvent(new CustomEvent("temacambiado", { detail: actual() }));
  }

  // 2) Conectar el botón cuando el HTML esté listo
  document.addEventListener("DOMContentLoaded", () => {
    const boton = document.getElementById("themeToggle");
    if (boton) {
      boton.addEventListener("click", () => {
        const nuevo = actual() === "dark" ? "light" : "dark";
        raiz.dataset.theme = nuevo;
        try { localStorage.setItem(STORAGE_TEMA, nuevo); } catch { /* sin almacenamiento */ }
        avisar();
      });
    }
    actualizarBoton();
  });

  // Si no hay elección guardada y cambia el tema del sistema
  temaSistema.addEventListener("change", () => { if (!raiz.dataset.theme) avisar(); });

  window.Tema = { actual, actualizarBoton };
})();
