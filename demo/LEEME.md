# Demo pública de Margen Directo (caso ficticio)

Página estática de solo lectura: «Festival Ría Norte 2026», un evento inventado. Sin registro ni base de datos: el estado del ejemplo vive en memoria y «Volver al ejemplo original» lo reinicia. La única salida a la red es la analítica (GA4), y solo después de que la persona pulse «Aceptar» en el aviso de cookies (ver «Analítica»).

Vistas: `#/entra` (lo que entró), `#/no-cuadra` (avisos: confirmar, justificar, no aplica, reabrir) y `#/queda` (cierre corregido y plan del siguiente evento con colchón 0, 5, 8 o 10 %). Solo lo confirmado cuenta.

## Probar en local

```bash
cd demo && python3 -m http.server 8000
```

Abrir `http://localhost:8000/`.

## Archivos

- `index.html`, `demo.css`, `tokens.css`, `demo.js`: la página. CSP estricta por `<meta>`, `noindex` y vista previa para compartir (`og:*`, `twitter:card`).
- `analitica.js`: aviso de cookies y GA4 con consentimiento. Único archivo que toca `localStorage`, cookies y red.
- `cookies/index.html`: política de cookies de la demo (HTML estático, sin JavaScript).
- `og.png`: imagen de la vista previa (1200×630, < 300 KB), generada con `tools/generar-og.mjs` (Playwright; `npm install` en `demo/` o Playwright global).
- `logica.js`: el cálculo (cierre, corregido, plan), sin DOM; lo usan la página y la prueba de paridad.
- `data.json`: los datos publicables. `data.js` es el mismo contenido como módulo: la CSP (`connect-src 'none'`) no deja leer `data.json` con `fetch`.
- `fonts/`: Aleo 300/700, Poppins 400/600 y JetBrains Mono, autoalojadas, con su licencia OFL.
- `tools/`: comprobaciones con Node (sin dependencias).

## Analítica (GA4 `G-L2X4PXFGM8`)

Mismo comportamiento que el aviso de cookies de `brainstreaming.tech` (`assets/bst.js`): Consent Mode v2 con los cuatro permisos en `denied` por defecto, decisión en `localStorage` (clave `bst_consent`, `{a, t}`, caduca al año) y `gtag.js` solo tras «Aceptar». Sin aceptar no sale ninguna petición a Google. «Aceptar» y «Rechazar» tienen el mismo estilo; «Preferencias de cookies» (pie) reabre el aviso.

- `page_view` en cada cambio de vista, con `page_path` `/demo/entra`, `/demo/supera` y `/demo/queda`.
- `cta_click` con `destino` = `boton` | `hablar` en los dos enlaces a `/cierre/` (las UTM no cambian).
- La CSP permite Google solo para `gtag.js`, los envíos de GA4 y sus imágenes; sigue `meta referrer` `no-referrer`.
- La política de cookies de la demo es propia: `cookies/index.html` (`/demo/cookies/`), sin scripts, `noindex`, con la misma CSP. El aviso enlaza a ella en la misma pestaña. Sus únicos enlaces externos son el aviso legal y la privacidad de brainstreaming.tech (el comprobador los admite solo ahí).

## Comprobaciones (antes de publicar)

```bash
node demo/tools/generar-data.mjs <archivo-de-origen.json>
```

```bash
node demo/tools/paridad.mjs <archivo-de-origen.json>
```

```bash
node demo/tools/comprobar-publico.mjs <archivo-de-origen.json>
```

El archivo de origen es interno: vive fuera del repositorio y nunca se commitea. Sin él, `paridad.mjs` y `comprobar-publico.mjs` hacen solo las comprobaciones que no lo necesitan.

## Cabecera común (R34)

`demo/cabecera.css` y `demo/menu.js` dan la cabecera de Brain Streaming (logotipo, «Cierre y plan · Pruébalo · Recursos gratis · Sobre mí», selector ES/EN y «Elige un evento»), la barra «Demo · Juego · Volver al sitio» con «cifras ficticias · sin registro» y el pie legal de una línea. Los usan `/demo/` y `/juego/`. El selector ES/EN cambia solo esos tres bloques (`data-es`/`data-en`); el contenido de la demo y del juego sigue en español. CSS siempre en archivo externo: la CSP no admite estilos en línea.
