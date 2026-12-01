/* =========================================================
   CONFIGURACIÓN DE LA WEB MULTIIDIOMA
   - dominio: URL pública de la web, sin barra final. Se usa en
     las etiquetas canonical/hreflang y en sitemap.xml.
   - idiomas: el primero va en la raíz (/); el resto en /eu/, /fr/…
   - paginas: nombre del archivo de cada página en cada idioma.
   ========================================================= */
module.exports = {
  // Sin dominio propio: dirección gratuita de GitHub Pages. Cuando tengas
  // dominio, ponlo aquí (p. ej. "https://www.midominio.com").
  dominio: "https://jmtomex.github.io/WEb-Kraken-Components",

  idiomas: {
    es: { nombre: "Español", corto: "ES", locale: "es_ES" },
    eu: { nombre: "Euskara", corto: "EU", locale: "eu_ES" },
    fr: { nombre: "Français", corto: "FR", locale: "fr_FR" },
  },

  paginas: {
    // indexable: aparece en Google (con canonical, hreflang y sitemap)
    index: {
      plantilla: "index.html", indexable: true,
      archivos: { es: "index.html", eu: "index.html", fr: "index.html" },
    },
    // Las páginas legales llevan «noindex» y su contenido está en src/legal/<idioma>/
    privacidad: {
      plantilla: "legal.html", contenido: "privacidad.html",
      archivos: { es: "privacidad.html", eu: "pribatutasuna.html", fr: "confidentialite.html" },
    },
    cookies: {
      plantilla: "legal.html", contenido: "cookies.html",
      archivos: { es: "cookies.html", eu: "cookieak.html", fr: "cookies.html" },
    },
    aviso: {
      plantilla: "legal.html", contenido: "aviso.html",
      archivos: { es: "aviso-legal.html", eu: "lege-oharra.html", fr: "mentions-legales.html" },
    },
  },
};
