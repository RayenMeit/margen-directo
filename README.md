# Partida a Partida

Interfaz de «Partida a Partida», la herramienta de Brain Streaming que compara cada partida de un evento con precios de referencia. Por dentro (repositorio y funciones) se llama `margen-directo`. Una sola página; los datos viven en Supabase (UE) con inicio de sesión y RLS. Sin datos de clientes en este repositorio.

| Qué | Dónde |
|---|---|
| Aplicación privada | Aquí: `index.html`, `app.js`, `vendor/`. Se sirve en app.brainstreaming.tech |
| Ejemplo público y juego | brainstreaming.tech/demo/ y /juego/. Aquí solo quedan las redirecciones |
| Base de datos | Supabase. Sus migraciones no están en este repositorio |
| Tarjetas de LinkedIn | `li/` y rama `tarjetas-li` |

## Seguridad del front (24/11/2026)

- Sin CDN: `supabase-js` 2.121.0 (UMD, MIT, de npm) y las fuentes van en `vendor/`, servidas desde este dominio. `vendor/supabase-js-2.121.0.umd.js` lleva integridad SRI (`sha384`) en `index.html`. Su nombre lleva la versión: si se actualiza, fichero nuevo y huella nueva, calculada sobre lo confirmado en git (`.gitattributes` impide que Windows cambie los finales de línea):
  `git show HEAD:vendor/supabase-js-X.Y.Z.umd.js | openssl dgst -sha384 -binary | openssl base64 -A`
- `app.js` es del propio dominio y no lleva SRI a propósito: con la caché de GitHub Pages (10 min), un `index.html` viejo con un `app.js` nuevo dejaría la página en blanco.
- CSP por `<meta>`: solo scripts propios y conexiones a la API de Supabase del proyecto. GitHub Pages no permite cabeceras, así que `frame-ancestors` no se puede aplicar.
- Todo dato que viene del servidor se pinta escapado con `esc()`.
- Los errores pasan por `frase()`: se enseñan solo los mensajes que el servidor escribe para el usuario (`raise exception`, código P0001). El detalle técnico va a la consola.

## Hoja para el cliente (29/12/2026)

- Pestaña «Hoja para el cliente», solo para el administrador: vista previa en A4 y «Guardar como PDF» desde el navegador. Los textos se guardan en `hojas_revision` (`comentario`, `puntos`), tabla solo de administrador (RLS). No guardes textos internos en `proyectos`: esa fila la lee el cliente.
- Sale lo confirmado, lo que queda por revisar con importe y lo justificado. No salen los avisos orientativos, los descartados ni el origen de las referencias.
- Cada partida señalada lleva documento y línea (`lineas.origen`). Si falta, el PDF queda bloqueado.
- Presupuesto y factura del mismo proveedor (o de la misma partida): manda la factura. El presupuesto se ve, pero no suma ni genera avisos. Lo decide el servidor (`lineas_no_cuentan`) y llega en `cierre_proyecto().no_cuentan`.
- El origen de cada referencia está en `avisos_origen`, que solo lee el administrador (RLS). No lo muevas a `avisos`: esa tabla la lee el cliente.
- Letras de la hoja: Aleo 700 y Poppins 400/600 (OFL), en `vendor/fuentes/`. El PDF espera a que carguen.
