# CLAUDE.md · margen-directo (aplicación privada de Partida a Partida)

- **Qué es:** la aplicación con la que Diego revisa un evento y saca la hoja en PDF para el cliente. Se sirve en app.brainstreaming.tech con GitHub Pages desde `main`: **fusionar es publicar**.
- **Nombre:** fuera se llama «Partida a Partida». «Margen Directo», solo por dentro.
- **Repositorio público:** sin datos de clientes, precios de la base, claves privadas ni definiciones internas.
- **`/demo/` y `/juego/` aquí solo redirigen.** Se editan en `brainstreaming-web`.
- **Rama `tarjetas-li`:** imágenes que usa LinkedIn. No borrarla.

| Archivo | Qué es |
|---|---|
| `index.html` | Página, estilos y CSP |
| `app.js` | Toda la interfaz |
| `vendor/` | supabase-js con SRI y fuentes. Nada de CDN |
| `README.md` | Seguridad del front y reglas de la hoja |

## Reglas
- Las cuentas y los permisos viven en Supabase (`tovyggiuyofqthpcvcle`, RLS). Los cambios de base de datos los hace Cowork con una migración, no esta sesión.
- Todo dato del servidor se pinta con `esc()`.
- La base de precios y el origen de cada referencia no llegan nunca al cliente.
- En la hoja: solo lo confirmado suma; cada partida señalada lleva documento y línea; se dice cuántas partidas no se han podido comparar.
- En textos para el cliente no se usa: auditoría, fugas, errores, diagnóstico, gratis, ni años de experiencia.
- Una sesión por encargo, una rama por sesión, PR en borrador. Nadie fusiona sin el «sí» de Diego.
