# Lo que te queda · el juego

Ruta pública: `https://app.brainstreaming.tech/juego/` (noindex). Versión de partida: v6 de Cowork (29/12/2026), sha256 del zip `2a4d108c…c6e9`.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Página, CSP por `<meta>` (la misma que la demo, más `https://diegomato.app.n8n.cloud` en `connect-src`), `noindex`, `referrer no-referrer`, metadatos Open Graph y precarga de fuentes |
| `juego.css` | Estilos, `@font-face` (fuentes de `/demo/fonts/`) y estilos del aviso de cookies |
| `juego.js` | Todo el juego. Módulo ES: importa `/demo/analitica.js` sin modificarlo |
| `og.png` | **Pendiente**: 1200 × 630, la entrega la sesión visual. Hasta entonces la imagen social da 404 |

## Reglas que cumple

- Sin estilos en línea ni `style="…"` dentro de lo que genera `innerHTML`: se usan clases. Las asignaciones `elemento.style.x = …` desde JS están permitidas por la CSP y se mantienen.
- Sin `eval`, sin dependencias nuevas, sin Google Fonts.
- Lo que llega por la URL (`ed`, `reto`, `dep`, `yo`, `utm_source`) se valida: número entero de hasta 7 cifras y dentro de rango, valor de una lista cerrada o `[A-Za-z0-9_-]{1,40}`. Nada se pinta sin pasar por ahí.
- Sin aceptar cookies no hay ninguna petición fuera de `app.brainstreaming.tech`.

## Fluidez del canvas

- Pantallas de menos de 700 px: el canvas se pinta a la resolución a la que se ve (como mucho 2 píxeles por píxel CSS). El dibujo sigue en coordenadas de 1440 × 940; solo cambia la escala `S`. La imagen para compartir se pinta siempre a 1440 × 940.
- Con la cámara y la luz quietas, el fondo (cielo, montañas, suelo, carretera, árboles del fondo) se guarda en tres lienzos aparte y se reutiliza. Se rehace al moverse la cámara, cambiar la noche, el día o el tamaño. Las estrellas, la noria y todo lo que se mueve siguen pintándose en cada fotograma.
- Si la pestaña o el canvas no se ven no se pinta; solo avanza el estado (aterrizajes, partículas, cámara).
- Medición y comprobación de equivalencia (misma imagen con y sin capas): en el informe del PR.

## Analítica (GA4 con consentimiento, `/demo/analitica.js`)

`juego_inicio {departamento}` · `juego_fin {departamento, pct, avisos}` · `juego_compartir {canal: copiar|whatsapp|imagen}` · `juego_calculadora {}` · `juego_cta {destino: revision|demo}` · `juego_lead {departamento}`.
No se envía nunca el correo, el nombre ni las tres cifras de la calculadora.

## Captación (CRM): apagada

`const CAPTACION = false;` al principio de `juego.js`. Apagada, el bloque no se pinta y no se hace ninguna petición. Para encenderla, cambiar a `true` **después** de que exista el webhook `https://diegomato.app.n8n.cloud/webhook/bst-juego` y de que responda con CORS para `https://app.brainstreaming.tech`.

Envío: `POST` `application/x-www-form-urlencoded` con `email, nombre, consentimiento, website (señuelo), departamento, pct, edicion, avisos, utm_source`. Respuesta esperada: JSON `{ok:true}` o `{ok:false,error:"…"}`. Los mensajes de error se eligen por el texto de `error`: si contiene «mail» o «correo» → correo no válido; si contiene «consent» → falta el consentimiento; cualquier otra cosa → fallo genérico.
