# Lo que te queda · el juego

Ruta pública: `https://app.brainstreaming.tech/juego/` (noindex). Versión de partida: v6 de Cowork (29/12/2026), sha256 del zip `2a4d108c…c6e9`.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Página, CSP por `<meta>` (la misma que la demo, más `https://diegomato.app.n8n.cloud` en `connect-src`), `noindex`, `referrer no-referrer`, metadatos Open Graph y precarga de fuentes |
| `juego.css` | Estilos, `@font-face` (fuentes de `/demo/fonts/`) y estilos del aviso de cookies |
| `juego.js` | Todo el juego. Módulo ES: importa `/demo/analitica.js` sin modificarlo |
| `og.png` | 1200 × 630, 100 KB. Recinto real del juego a las 21:00 de una noche de show, título y logotipo. Se generó pintando el canvas a 1440 × 940 desde el propio juego |
| `logo.js` | Logotipo de Brain Streaming (versión fija 2026) como trazos `Path2D` para el canvas de la imagen de compartir. Sin peticiones y sin tocar la CSP |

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

## Dirección visual (29/12/2026)

- **Recinto por departamento.** Cada departamento resalta lo suyo y atenúa el resto (mezcla plana con el fondo, sin transparencias): Sonido, torres de PA y mesa de control; Luces, truss y focos (los haces suben de intensidad); Vídeo, pantalla LED y dos cámaras; Producción, todo el recinto. Desde el principio se ven las huellas discontinuas de lo que se montará.
- **Pantalla LED 16:9** (255 × 142 px sobre el plano de fondo del escenario), delante del truss de atrás y detrás del de delante. Encendida en el show; antes, carta de ajuste con «PRUEBA».
- **Tarjetas** en subcuadrícula: nombre, precio, qué incluye y letra pequeña alineados entre las tres. La letra pequeña se distingue por forma y no solo por color: círculo y borde discontinuo (sin leer), marca y borde continuo (leída sin sorpresa), triángulo y borde grueso (leída con sorpresa).
- **Aviso de normativa** como rótulo de directo, en el flujo bajo el recinto. **No se cierra solo**: lleva un botón «Entendido» y el juego avanza (`siguiente()`) solo al pulsarlo, o con Intro/Espacio. Al aparecer se desplaza a la vista y el foco va al botón; al cerrar, la vista vuelve al principio del panel de la siguiente decisión (sin animación con movimiento reducido). Una doble pulsación no avanza dos niveles.
- **Cámaras de vídeo**: solo con el departamento Vídeo y, en los demás, durante las noches de show.
- **Pantalla final**: resultado, compartir, revisión en 72 h, resto. Un botón principal por bloque; el resto, en contorno.
- **Imagen de compartir** (`tarjeta()`, 1200 × 1200): porcentaje, departamento, recinto y logotipo. Se pinta aparte a 1440 × 940, sin depender de la pantalla.
- **Movimiento reducido** (`prefers-reduced-motion`): marcador, flechas, PA, ecualizador, público, estrellas, noria, flotantes y fundidos quedan fijos. Hay también bloque CSS que anula transiciones.
- `CAPTACION` sigue en `false`.
