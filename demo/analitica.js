// Analítica con consentimiento (GA4, G-L2X4PXFGM8). Mismo comportamiento que el aviso de cookies de brainstreaming.tech
// (assets/bst.js y el script de <head>): Consent Mode v2 con todo en «denied» por defecto, decisión en localStorage
// (clave y formato iguales: {a, t}, caduca al año) y gtag.js solo después de «Aceptar». Antes de aceptar no se carga
// ni se envía nada a Google: gtag() solo encola avisos de consentimiento; el resto se descarta.
// Es el único archivo de la demo que toca localStorage, cookies y red (el comprobador lo vigila).
const ID = 'G-L2X4PXFGM8';
const CLAVE = 'bst_consent';
const CADUCA = 31536000000;                       // 1 año
const URL_GTAG = 'https://www.googletagmanager.com/gtag/js?id=';
const URL_COOKIES = 'https://brainstreaming.tech/cookies/';

let activo = false;                               // hay consentimiento y gtag.js está cargado o cargándose
let cargado = false;
let ultima = null;                                // última vista pintada (para enviarla al aceptar)
let enviada = null;                               // última ruta enviada a GA (no repite la misma vista)

window.dataLayer = window.dataLayer || [];
function gtag() { if (activo || arguments[0] === 'consent' || arguments[0] === 'set') window.dataLayer.push(arguments); }
window.gtag = gtag;
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

function leer() {
  try {
    const c = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (c && typeof c.a === 'boolean' && Date.now() - c.t < CADUCA) return c;
  } catch (e) { /* sin almacenamiento: se vuelve a preguntar */ }
  return null;
}

function enviarVista(v) {
  if (!activo || !v || enviada === v.path) return;
  enviada = v.path;
  gtag('event', 'page_view', { page_path: v.path, page_title: v.titulo, page_location: `${location.origin}${v.path}` });
}

function activar() {
  activo = true;
  window[`ga-disable-${ID}`] = false;
  gtag('consent', 'update', { analytics_storage: 'granted' });
  if (!cargado) {
    cargado = true;
    gtag('js', new Date());
    gtag('config', ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = URL_GTAG + ID;
    document.head.appendChild(s);
  }
  enviarVista(ultima);
}

function desactivar() {
  activo = false;
  enviada = null;
  window[`ga-disable-${ID}`] = true;
  gtag('consent', 'update', { analytics_storage: 'denied' });
  document.cookie.split(';').forEach((c) => {
    const n = c.split('=')[0].trim();
    if (n === '_ga' || n.startsWith('_ga_')) {
      ['', `.${location.hostname}`, '.brainstreaming.tech'].forEach((d) => {
        document.cookie = `${n}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d ? `;domain=${d}` : ''}`;
      });
    }
  });
}

function decidir(acepta) {
  try { localStorage.setItem(CLAVE, JSON.stringify({ a: acepta, t: Date.now() })); } catch (e) { /* sin almacenamiento */ }
  if (acepta) activar(); else desactivar();
}

// ── aviso de cookies (DOM sin innerHTML; los estilos viven en demo.css) ──
let caja = null;
function nodo(tag, clase, texto) {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto != null) el.textContent = texto;
  return el;
}
function ocultar() { if (caja) { caja.remove(); caja = null; } }
function mostrar() {
  if (caja) return;
  caja = nodo('div', 'cookies');
  caja.setAttribute('role', 'dialog');
  caja.setAttribute('aria-labelledby', 'ck-t');
  caja.setAttribute('aria-live', 'polite');
  const enlace = nodo('a', null, 'Cookies');
  enlace.href = URL_COOKIES;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  const texto = nodo('p', 'ck-p');
  texto.append('Uso Google Analytics para saber qué páginas funcionan. No se activa hasta que aceptes y puedes cambiarlo cuando quieras. Más información en ', enlace, '.');
  const botones = nodo('div', 'ck-botones');
  for (const [etiqueta, acepta] of [['Aceptar', true], ['Rechazar', false]]) {
    const b = nodo('button', 'btn btn-sec ck-btn', etiqueta);
    b.type = 'button';
    b.addEventListener('click', () => { decidir(acepta); ocultar(); });
    botones.append(b);
  }
  const titulo = nodo('p', 'ck-t', 'Tu privacidad');
  titulo.id = 'ck-t';
  caja.append(titulo, texto, botones);
  document.body.append(caja);
}

// ── API para la página ──
export function iniciar() {
  const c = leer();
  if (c && c.a) activar();
  else if (!c) mostrar();
  const abrir = document.getElementById('ck-abrir');
  if (abrir) abrir.addEventListener('click', mostrar);
  // clic en los dos enlaces a /cierre/ (data-destino = boton | hablar)
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest && ev.target.closest('[data-destino]');
    if (a) gtag('event', 'cta_click', { destino: a.dataset.destino, pagina: ultima ? ultima.path : undefined, transport_type: 'beacon' });
  });
}

export function vista(path, titulo) {
  ultima = { path, titulo };
  enviarVista(ultima);
}
