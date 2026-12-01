/* =========================================================
   GENERADOR DE LA WEB MULTIIDIOMA
   Uso:  node build.js
   Lee las plantillas (src/plantillas), los textos de cada idioma
   (src/textos) y el contenido legal (src/legal), y escribe la web
   final en dist/, lista para subir al servidor:

     dist/index.html, privacidad.html…       → castellano (raíz)
     dist/fr/index.html, confidentialite.html… → francés
     dist/fr/index.html, confidentialite.html… → francés
     dist/css, dist/js, sitemap.xml, robots.txt

   Marcadores que se pueden usar en plantillas, textos y contenido:
     {{clave}}       texto del idioma (puede llevar HTML)
     {{attr:clave}}  texto escapado para usarlo dentro de un atributo
     {{url:pagina}}  enlace a otra página del mismo idioma (index, privacidad, cookies, aviso)
     {{lang}} {{raiz}} {{selector}} {{seo}} {{titulo}} {{contenido}} {{textosJs}}
   Si falta un texto en algún idioma, el generador se detiene y lo indica.
   ========================================================= */
const fs = require("fs");
const path = require("path");

const RAIZ = __dirname;
const SRC = path.join(RAIZ, "src");
const DIST = path.join(RAIZ, "dist");
const config = require("./src/config.js");

const IDIOMAS = Object.keys(config.idiomas);
const PRINCIPAL = IDIOMAS[0]; // va en la raíz del sitio

// Carpeta de cada idioma dentro del sitio ("" para el principal, "fr/"…)
const carpeta = (lang) => (lang === PRINCIPAL ? "" : `${lang}/`);
// Prefijo para subir a la raíz desde una página de ese idioma
const subir = (lang) => (lang === PRINCIPAL ? "" : "../");
// Ruta relativa desde una página en «desde» hasta la página «id» en «hasta»
const rutaRelativa = (desde, hasta, id) =>
  desde === hasta ? config.paginas[id].archivos[hasta] : subir(desde) + carpeta(hasta) + config.paginas[id].archivos[hasta];
// URL pública absoluta (las portadas terminan en «/», sin index.html)
function urlAbsoluta(lang, id) {
  const archivo = config.paginas[id].archivos[lang];
  return `${config.dominio}/${carpeta(lang)}${archivo === "index.html" ? "" : archivo}`;
}

const escaparAttr = (s) => String(s).replace(/&(?!\w+;|#\d+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ----- Textos -----
const textos = {};
for (const lang of IDIOMAS) textos[lang] = require(`./src/textos/${lang}.js`);

// Avisar si a algún idioma le faltan claves que tiene otro
const todasLasClaves = new Set(IDIOMAS.flatMap((l) => Object.keys(textos[l])));
let faltan = 0;
for (const lang of IDIOMAS) {
  for (const clave of todasLasClaves) {
    if (!(clave in textos[lang])) { console.error(`✗ Falta "${clave}" en src/textos/${lang}.js`); faltan++; }
  }
}
if (faltan) process.exit(1);

// ----- Bloques generados -----
function selectorIdioma(lang, id) {
  const enlaces = IDIOMAS.map((l) => {
    const i = config.idiomas[l];
    const actual = l === lang ? ' aria-current="page"' : "";
    return `<a href="${rutaRelativa(lang, l, id)}" hreflang="${l}" lang="${l}" title="${i.nombre}"${actual}>${i.corto}</a>`;
  }).join("\n          ");
  return `<div class="lang" role="group" aria-label="${escaparAttr(textos[lang]["nav.lang"])}">\n          ${enlaces}\n        </div>`;
}

function bloqueSeo(lang, id) {
  const pagina = config.paginas[id];
  if (!pagina.indexable) return '<meta name="robots" content="noindex">';
  const t = textos[lang];
  const lineas = [
    `<link rel="canonical" href="${urlAbsoluta(lang, id)}">`,
    ...IDIOMAS.map((l) => `<link rel="alternate" hreflang="${l}" href="${urlAbsoluta(l, id)}">`),
    `<link rel="alternate" hreflang="x-default" href="${urlAbsoluta(PRINCIPAL, id)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${urlAbsoluta(lang, id)}">`,
    `<meta property="og:title" content="${escaparAttr(t["meta.title"])}">`,
    `<meta property="og:description" content="${escaparAttr(t["meta.desc"])}">`,
    `<meta property="og:locale" content="${config.idiomas[lang].locale}">`,
    ...IDIOMAS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${config.idiomas[l].locale}">`),
  ];
  return lineas.join("\n  ");
}

// Mensajes que usa js/main.js (formulario), incrustados como JSON
function textosJs(lang) {
  const t = textos[lang];
  const datos = Object.fromEntries(Object.entries(t).filter(([k]) => k.startsWith("msg.") || k === "form.consentOk" || k === "form.send"));
  const json = JSON.stringify(datos).replace(/</g, "\\u003c");
  return `<script id="textos" type="application/json">${json}</script>`;
}

// ----- Sustitución de marcadores -----
function rellenar(plantilla, lang, id, variables, origen) {
  let html = plantilla;
  // Varias pasadas: un texto puede contener a su vez {{url:…}}
  for (let pasada = 0; pasada < 5 && html.includes("{{"); pasada++) {
    html = html.replace(/\{\{(attr:|url:)?([\w.\-]+)\}\}/g, (marca, tipo, clave) => {
      if (tipo === "url:") {
        if (!config.paginas[clave]) throw new Error(`${origen}: página desconocida en ${marca}`);
        return config.paginas[clave].archivos[lang];
      }
      const valor = clave in variables ? variables[clave] : textos[lang][clave];
      if (valor === undefined) throw new Error(`${origen} (${lang}): no existe el texto ${marca}`);
      return tipo === "attr:" ? escaparAttr(valor) : valor;
    });
  }
  const resto = html.match(/\{\{[^}]*\}\}/);
  if (resto) throw new Error(`${origen} (${lang}): marcador sin resolver ${resto[0]}`);
  return html;
}

// ----- Generación -----
fs.rmSync(DIST, { recursive: true, force: true });
let generadas = 0;

for (const [id, pagina] of Object.entries(config.paginas)) {
  const plantilla = fs.readFileSync(path.join(SRC, "plantillas", pagina.plantilla), "utf8");
  for (const lang of IDIOMAS) {
    const contenido = pagina.contenido
      ? fs.readFileSync(path.join(SRC, "legal", lang, pagina.contenido), "utf8").replace(/\s+$/, "")
      : "";
    const variables = {
      lang,
      raiz: subir(lang),
      selector: selectorIdioma(lang, id),
      seo: bloqueSeo(lang, id),
      titulo: textos[lang][`${id}.title`] ?? textos[lang]["meta.title"],
      contenido,
      textosJs: textosJs(lang),
    };
    const html = rellenar(plantilla, lang, id, variables, `${pagina.plantilla}${pagina.contenido ? " + legal/" + lang + "/" + pagina.contenido : ""}`);
    const destino = path.join(DIST, carpeta(lang), pagina.archivos[lang]);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, html);
    generadas++;
  }
}

// Recursos estáticos
for (const dir of ["css", "js"]) fs.cpSync(path.join(RAIZ, dir), path.join(DIST, dir), { recursive: true });

// sitemap.xml con las versiones de cada idioma enlazadas entre sí
const urls = Object.entries(config.paginas).filter(([, p]) => p.indexable).flatMap(([id]) =>
  IDIOMAS.map((lang) => [
    "  <url>",
    `    <loc>${urlAbsoluta(lang, id)}</loc>`,
    ...IDIOMAS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlAbsoluta(l, id)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlAbsoluta(PRINCIPAL, id)}"/>`,
    "  </url>",
  ].join("\n")));
fs.writeFileSync(path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${config.dominio}/sitemap.xml\n`);

console.log(`✓ ${generadas} páginas generadas en dist/ (${IDIOMAS.join(", ")})`);
if (config.dominio.includes("tudominio")) console.warn("! Recuerda cambiar «dominio» en src/config.js por el dominio real.");
