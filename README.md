# WEb-Kraken-Components

Web de **Kraken Components** en tres idiomas: castellano, euskera y francés.

Cada idioma es una página HTML propia, para que Google indexe las tres versiones por separado.
Las páginas se generan con un pequeño script de Node.js (`build.js`) a partir de una sola fuente:
los textos de cada idioma se editan en un archivo y la estructura HTML en una plantilla común.

---

## 1. Requisitos

- **Node.js 18 o superior** (desarrollado con la v22). Descárgalo de <https://nodejs.org> (versión LTS).
  Comprueba que está instalado:
  ```
  node --version
  ```
- **Git**, para descargar el proyecto.

No hace falta `npm install`: el generador no usa dependencias externas.

## 2. Instalación

```
git clone https://github.com/jmtomeX/WEb-Kraken-Components.git
cd WEb-Kraken-Components
node build.js
```

Si todo va bien verás:

```
✓ 12 páginas generadas en dist/ (es, eu, fr)
```

## 3. Configuración (antes de publicar)

| Qué | Dónde | Cómo obtenerlo |
|---|---|---|
| Dominio de la web | `src/config.js` → `dominio` | Tu dominio, sin barra final (p. ej. `https://www.krakencomponents.fr`). Se usa en canonical, hreflang y sitemap. |
| Clave del formulario de contacto | `js/main.js` → `WEB3FORMS_KEY` | Gratis en <https://web3forms.com>. Los mensajes llegan al email con el que crees la clave. |
| Captcha antispam | Panel de Web3Forms (<https://app.web3forms.com>) | Activa hCaptcha en la configuración del formulario. La clave pública ya está en `js/antispam.js`. |
| Google Analytics (opcional) | `js/cookies.js` → `GA_ID` | analytics.google.com → Administrar → Flujos de datos → Web. Tiene la forma `G-XXXXXXXXXX`. Solo se carga si el visitante acepta las cookies. |
| Datos legales de la empresa | `src/legal/<idioma>/*.html` | Rellena todo lo marcado entre `[corchetes]` (razón social, SIREN/SIRET, IVA, dirección, director de la publicación, proveedor de alojamiento…) con los datos del extracto Kbis. |

Después de cambiar cualquier cosa, vuelve a ejecutar `node build.js`.

## 4. Ver la web en local

Abre `dist/index.html` con doble clic en el navegador. Las versiones en euskera y francés están en
`dist/eu/index.html` y `dist/fr/index.html` (o usa el selector ES / EU / FR).

> Abierta como archivo local (`file://`), el formulario y el captcha pueden no funcionar del todo.
> Para probarlos, usa un servidor local, por ejemplo: `npx serve dist` y abre la dirección que indique.

## 5. Publicar

Sube **el contenido de la carpeta `dist/`** (no la carpeta en sí) a la raíz de tu servidor o hosting:

```
dist/index.html, privacidad.html, cookies.html, aviso-legal.html   → castellano (raíz)
dist/eu/…                                                           → euskera
dist/fr/…                                                           → francés
dist/css/, dist/js/, sitemap.xml, robots.txt
```

Después, en [Google Search Console](https://search.google.com/search-console), añade el dominio y envía
`https://tu-dominio/sitemap.xml` para que Google descubra las tres versiones.

---

## Cómo se edita

Las páginas **no se editan en `dist/`**: esa carpeta se borra y se vuelve a crear en cada generación.
Se edita en `src/`, `css/` y `js/`:

| Qué quieres cambiar | Dónde |
|---|---|
| Un texto de la portada (en un idioma) | `src/textos/es.js`, `eu.js` o `fr.js` |
| La estructura o el HTML de la portada (común a los 3 idiomas) | `src/plantillas/index.html` |
| La estructura de las páginas legales | `src/plantillas/legal.html` |
| El texto de una página legal | `src/legal/<idioma>/privacidad.html`, `cookies.html` o `aviso.html` |
| El dominio, los idiomas o los nombres de los archivos | `src/config.js` |
| Estilos y scripts | `css/` y `js/` |

En las plantillas, los textos se escriben como marcadores:

| Marcador | Se sustituye por |
|---|---|
| `{{clave}}` | El texto de esa clave en el idioma de la página (puede llevar HTML) |
| `{{attr:clave}}` | El mismo texto, preparado para ir dentro de un atributo (`alt`, `aria-label`…) |
| `{{url:pagina}}` | El enlace a otra página del mismo idioma (`index`, `privacidad`, `cookies`, `aviso`) |

Si añades una clave nueva, añádela en los **tres** archivos de textos. Si falta en alguno,
`node build.js` se detiene y te dice cuál falta y dónde.

## Estructura del proyecto

```
build.js              Generador: node build.js → dist/
src/
  config.js           Dominio, idiomas y nombres de archivo de cada página
  plantillas/         HTML común (index.html, legal.html) con marcadores {{…}}
  textos/             Textos de cada idioma (es.js, eu.js, fr.js)
  legal/es|eu|fr/     Contenido de las páginas legales en cada idioma
css/                  Estilos (se copian a dist/)
js/                   Scripts: formulario, cookies, tema, antispam (se copian a dist/)
dist/                 Web generada, lista para subir (no editar a mano)
```
