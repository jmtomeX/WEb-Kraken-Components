/* =========================================================
   Páginas legales (privacidad.html y cookies.html)
   Muestra el texto en el idioma elegido (mismo criterio que la
   portada) y comparte la elección con ella.
   Cada <article data-doc="xx" data-titulo="..."> es un idioma.
   ========================================================= */
(function () {
  const IDIOMAS = ["es", "eu", "fr"];
  const STORAGE_LANG = "kraken-idioma";

  // Idioma: ?lang=eu en la URL > elección guardada > idioma del navegador > castellano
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

  function aplicarIdioma(idioma) {
    document.documentElement.lang = idioma;
    document.querySelectorAll("[data-doc]").forEach((doc) => {
      const visible = doc.dataset.doc === idioma;
      doc.hidden = !visible;
      if (visible && doc.dataset.titulo) document.title = doc.dataset.titulo;
    });
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === idioma));
    });
    // Enlaces internos en el mismo idioma
    document.querySelectorAll("[data-inicio]").forEach((a) => { a.href = `index.html?lang=${idioma}`; });
    document.querySelectorAll("[data-privacidad]").forEach((a) => { a.href = `privacidad.html?lang=${idioma}`; });

    if (window.Tema) Tema.actualizarBoton();
    document.dispatchEvent(new CustomEvent("idiomacambiado", { detail: idioma }));
    try { localStorage.setItem(STORAGE_LANG, idioma); } catch { /* sin almacenamiento */ }
  }

  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.addEventListener("click", () => aplicarIdioma(b.dataset.lang));
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  aplicarIdioma(idiomaInicial());
})();
