// Comprobación previa a publicar (hace de «build»: el repositorio no tiene sistema de build). Falla con código 1 si:
//  1. Hay en demo/ un archivo interno (origen de datos, brief) o una copia exacta del archivo de origen.
//  2. Aparece en algún archivo público un valor del archivo de origen que no esté en data.json ni salga de calcularlo
//     (necesita la ruta al archivo de origen, que vive FUERA del repositorio).
//  3. Aparece un nombre de empresa que no sea uno de los ficticios del caso, o un nombre vetado.
//  4. Hay llamadas de red, cookies, almacenamiento local o analítica fuera de analitica.js (GA4 solo tras el consentimiento);
//     falta la CSP o el noindex; aparece un dominio externo que no sea el permitido; falla la vista previa (og).
//  5. data.js no es exactamente data.json.
//  6. La rama toca algún archivo fuera de demo/ (salvo las tarjetas con capturas de la demo, li/D1.jpg a li/D4.jpg).
//     (cookies/index.html, la política propia de la demo, entra en todas las barridas; solo ahí se admiten los dos enlaces al aviso legal y a la privacidad)
//  7. La demo pesa 300 KB o más sin contar las fuentes y og.png; og.png no es de 1200×630 o pesa 300 KB o más.
//   node demo/tools/comprobar-publico.mjs [<ruta-al-archivo-de-origen.json>]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as L from '../logica.js';

const DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(DEMO, '..');
let fallos = 0;
const ok = (m) => console.log('OK    ' + m);
const mal = (m) => { console.log('FALLA ' + m); fallos++; };

// CSP: Google solo en script-src (gtag.js), connect-src e img-src (envío de eventos), y solo se usa tras el consentimiento (analitica.js).
const CSP = "default-src 'none'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; style-src 'self'; script-src 'self' https://www.googletagmanager.com; font-src 'self'; connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; base-uri 'none'; form-action 'none'";
const FICTICIOS = /^(Varios|.*\b(Ejemplo|Demo|demo)\b.*)$/;           // proveedores y terceros admitidos en data.json
// Nombres o cifras que no pueden aparecer nunca. La referencia retirada de A04 se monta por partes para no estar aquí literal.
const VETADOS = [/champions\s*burger/i, new RegExp('(^|[^\\d.,])' + '20' + '7' + '(?![\\d])')];
const SUFIJO = /\b((?:[A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ&'-]*\s+){1,4})(S\.?\s?L\.?U?|S\.?\s?A\.?U?|S\.?\s?Coop\.?|Ltd\.?|GmbH|Inc\.?|LLC)(?=[\s.,;:)»"']|$)/g;

function archivos(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? archivos(p) : [p];
  });
}
const todos = archivos(DEMO);
// R35: redirección a brainstreaming.tech. Se comprueba aparte y al pie de la letra (redirigir.js y las dos líneas de cada página) y se descuenta del resto de barridas.
const REDIR = path.join(DEMO, 'redirigir.js');
const LINEAS_REDIR = {
  [path.join(DEMO, 'index.html')]: '<script src="redirigir.js"></script>\n<noscript><meta http-equiv="refresh" content="0; url=https://brainstreaming.tech/demo/"></noscript>\n',
  [path.join(DEMO, 'cookies', 'index.html')]: '<script src="../redirigir.js"></script>\n<noscript><meta http-equiv="refresh" content="0; url=https://brainstreaming.tech/demo/cookies/"></noscript>\n',
};
const texto = todos.filter((p) => p !== REDIR && /\.(html|css|js|mjs|json|md|txt)$/.test(p));
const rel = (p) => path.relative(REPO, p);
const leer = (p) => { const t = fs.readFileSync(p, 'utf8'); return LINEAS_REDIR[p] ? t.replace(LINEAS_REDIR[p], '') : t; };
const data = JSON.parse(leer(path.join(DEMO, 'data.json')));

// 0. redirección (R35)
{
  const codigo = fs.readFileSync(REDIR, 'utf8').replace(/^\/\/.*\n/gm, '');
  codigo.includes("if (location.hostname !== 'app.brainstreaming.tech') return;") && (codigo.match(/https?:\/\/[^'"]*/g) || []).join() === 'https://brainstreaming.tech/' && !/fetch|document\.cookie|localStorage|XMLHttp|import/.test(codigo)
    ? ok('redirigir.js: solo actúa en app.brainstreaming.tech y solo lleva a brainstreaming.tech') : mal('redirigir.js no es el esperado');
  for (const [p, l] of Object.entries(LINEAS_REDIR)) fs.readFileSync(p, 'utf8').split(l).length === 2 ? ok(`${rel(p)}: redirección exacta`) : mal(`${rel(p)}: falta la redirección o no es la esperada`);
}

// 1. archivos internos
const internos = todos.filter((p) => /origen|brief/i.test(path.basename(p)));
internos.length ? internos.forEach((p) => mal(`archivo interno en la carpeta pública: ${rel(p)}`)) : ok('ningún archivo interno (origen, brief) en demo/');
// (marcas montadas por partes para que este archivo no las contenga literalmente)
const MARCAS = new RegExp(['BRIEF-' + 'DEMO', 'Brief para ' + 'Code', 'revision' + '_cowork', 'aviso_para' + '_code'].join('|'));
for (const p of texto) if (MARCAS.test(leer(p))) mal(`${rel(p)} contiene texto del brief o del archivo de origen`);

// 2. valores del archivo de origen
const ruta = process.argv[2];
if (!ruta) console.log('AVISO 2 no se ha pasado el archivo de origen: no se buscan sus valores (hazlo antes de publicar).');
else {
  const origenTxt = fs.readFileSync(ruta);
  const sha = crypto.createHash('sha256').update(origenTxt).digest('hex');
  for (const p of todos) if (crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex') === sha) mal(`${rel(p)} es una copia del archivo de origen`);
  const origen = JSON.parse(origenTxt);
  const valores = (x, out = { s: new Set(), n: new Set() }) => {
    if (typeof x === 'string') out.s.add(x);
    else if (typeof x === 'number') out.n.add(x);
    else if (x && typeof x === 'object') Object.values(x).forEach((v) => valores(v, out));
    return out;
  };
  const tokens = (s) => s.split(/[\s()«»"“”'‘’:;,·]+/).filter((t) => t.length >= 12);
  const vo = valores(origen); const vd = valores(data);
  const publicoS = new Set([...vd.s, ...[...vd.s].flatMap(tokens)]);
  // números que la página calcula (cierre y plan en todos los escenarios y colchones): no son fugas
  const derivados = new Set([...vd.n]);
  const est0 = L.estadosIniciales(data);
  const combos = [est0, Object.fromEntries(data.avisos.map((a) => [a.id, 'confirmado'])), Object.fromEntries(data.avisos.map((a) => [a.id, 'no_aplica']))];
  for (const e of combos) {
    const k = L.cierre(data, e);
    [k.ingresos, k.costes, k.resultado, k.corregido, k.confirmado, k.detectado].forEach((v) => derivados.add(v / 100));
    derivados.add(k.margen_pct);
    for (const col of data.plan.colchones) {
      const pl = L.plan(data, e, col);
      [pl.costes, pl.colchon, pl.resultado, pl.ingresos].forEach((v) => derivados.add(v / 100));
      Object.values(pl.porRiesgo).forEach((r) => derivados.add(r.importe / 100));
      pl.lineas.forEach((l) => { derivados.add(l.precio / 100); derivados.add(l.importe / 100); });
    }
  }
  // textos largos (≥ 12) o con cifras (importes con unidad); no palabras sueltas de estado («borrador», «detectado»)
  const candidatos = [...vo.s].filter((s) => (s.length >= 12 || (/\d/.test(s) && s.length >= 6)) && !publicoS.has(s)).concat([...vo.s].flatMap(tokens).filter((t) => !publicoS.has(t)));
  const numeros = [...vo.n].filter((n) => !derivados.has(n) && (Math.abs(n) >= 1000 || !Number.isInteger(n)));
  const variantes = (n) => {
    const [ent, dec] = Math.abs(n).toFixed(2).split('.');
    const pt = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return [...new Set([String(n), `${ent}.${dec}`, `${ent},${dec}`, `${pt},${dec}`, ...(dec === '00' ? [`${pt} €`, `${pt}€`] : [])])];
  };
  let fugas = 0;
  for (const p of texto) {
    if (path.basename(p).startsWith('LICENCIA-')) continue;
    const t = leer(p);
    for (const s of candidatos) if (t.includes(s)) { mal(`${rel(p)} contiene un texto del archivo de origen que no se publica: «${s.slice(0, 40)}…»`); fugas++; }
    for (const n of numeros) for (const v of variantes(n)) if (new RegExp(`(^|[^\\d.,])${v.replace(/[.$]/g, '\\$&')}(?![\\d])`).test(t)) { mal(`${rel(p)} contiene un importe del archivo de origen que ya no se publica (${v})`); fugas++; }
  }
  if (!fugas) ok(`ningún valor del archivo de origen fuera de data.json (${candidatos.length} textos y ${numeros.length} importes vigilados)`);
}

// 3. nombres de empresa
const malos = [...data.documentos.map((d) => d.tercero), ...data.lineas_compra.map((l) => l.proveedor)].filter((n) => !FICTICIOS.test(n));
malos.length ? malos.forEach((n) => mal(`nombre de empresa no ficticio en data.json: «${n}»`)) : ok('todos los proveedores y terceros de data.json son ficticios (Ejemplo/Demo/Varios)');
const admitidos = new Set(data.documentos.map((d) => d.tercero).concat(data.lineas_compra.map((l) => l.proveedor)));
let nombres = 0;
for (const p of texto) {
  if (path.basename(p).startsWith('LICENCIA-')) continue;
  const t = leer(p);
  for (const v of VETADOS) if (v.test(t)) { mal(`${rel(p)} contiene un nombre vetado (${v})`); nombres++; }
  for (const m of t.matchAll(SUFIJO)) {
    const nombre = (m[1] + m[2]).trim();
    if (p === path.join(DEMO, 'cookies', 'index.html') && /^Google Ireland Ltd\.?$/.test(nombre)) continue;   // responsable del tratamiento de GA4, citado en la política de cookies
    if (![...admitidos].some((a) => a.replace(/\s+/g, ' ').includes(nombre.replace(/\s+/g, ' ')) || nombre.includes(a))) { mal(`${rel(p)}: posible empresa real «${nombre}»`); nombres++; }
  }
}
if (!nombres) ok('ninguna empresa con forma jurídica fuera de las ficticias, ni nombres vetados');

// 4. red, cookies, almacenamiento, CSP y noindex
const PAG = path.join(DEMO, 'index.html');
const COOK = path.join(DEMO, 'cookies', 'index.html');
const html = leer(PAG);
html.includes(`<meta http-equiv="Content-Security-Policy" content="${CSP}">`) ? ok('CSP exacta del brief en index.html') : mal('falta la CSP del brief en index.html');
/<meta name="robots" content="noindex">/.test(html) ? ok('noindex') : mal('falta <meta name="robots" content="noindex">');
/<html lang="es">/.test(html) ? ok('lang="es"') : mal('falta lang="es"');
const prohibido = [/\bfetch\s*\(/, /XMLHttpRequest/, /localStorage/, /sessionStorage/, /document\.cookie/, /sendBeacon/, /\bWebSocket\b/, /\bEventSource\b/, /indexedDB/, /https?:\/\//, /\bstyle\s*=/, /<script(?![^>]*\bsrc=)[^>]*>/, /\bon[a-z]+\s*=\s*["']/];
// Únicas URL externas admitidas, exactas y en un href de index.html: el botón «Elige un evento» y el enlace al calendario
// (con sus UTM). En el HTML los & van escritos como &amp;. Cualquier otra URL falla.
const URL_BOTON = 'href="https://brainstreaming.tech/cierre/?utm_source=demo-margen-directo&amp;utm_medium=demo&amp;utm_campaign=demo-2026-12&amp;utm_content=boton#empezar"';
const URL_CIERRE = 'href="https://brainstreaming.tech/cierre/?utm_source=demo-margen-directo&amp;utm_medium=demo&amp;utm_campaign=demo-2026-12&amp;utm_content=hablar"';
// Menú de Brain Streaming de la cabecera (J2): logo y tres enlaces a brainstreaming.tech con utm_source=app&utm_medium=menu, exactos.
// El logo sale 1 vez y cada enlace 2 (barra de escritorio y menú móvil). «Pruébalo» es un span sin enlace. El texto «Recursos gratis» solo se admite ahí.
const UTM_MENU = '?utm_source=app&amp;utm_medium=menu';
const URL_MENU = [['logo', `href="https://brainstreaming.tech/${UTM_MENU}"`, 1], ['Cierre y plan', `href="https://brainstreaming.tech/cierre/${UTM_MENU}"`, 2],
  ['Recursos gratis', `href="https://brainstreaming.tech/recursos/${UTM_MENU}"`, 2], ['Sobre mí', `href="https://brainstreaming.tech/sobre-mi/${UTM_MENU}"`, 2]];
for (const [n, u, veces] of URL_MENU) { const k = html.split(u).length - 1; k === veces ? ok(`menú: URL exacta de «${n}»: ${veces} ${veces === 1 ? 'vez' : 'veces'}`) : mal(`menú: el href de «${n}» aparece ${k} veces (debe ser ${veces})`); }
const TEXTO_MENU = 'Recursos gratis';
{ const k = html.split(TEXTO_MENU).length - 1; k === 4 ? ok('menú: «Recursos gratis» solo en el menú (texto y data-es, barra y menú móvil)') : mal(`menú: «${TEXTO_MENU}» aparece ${k} veces en index.html (debe ser 4)`); }
const sinMenu = (t) => URL_MENU.reduce((acc, [, u]) => acc.split(u).join(''), t).split(TEXTO_MENU).join('');
for (const [nombre, u] of [['botón «Elige un evento»', URL_BOTON], ['enlace «Prefiero hablarlo antes»', URL_CIERRE]]) {
  const n = html.split(u).length - 1;
  n === 1 ? ok(`URL externa exacta del ${nombre}: 1 vez`) : mal(`el href del ${nombre} aparece ${n} veces (debe ser 1)`);
}
// Excepciones, exactas: analitica.js es el único archivo que toca localStorage, cookies (para borrar las de GA al rechazar) y las dos
// URL externas permitidas (gtag.js, que solo se carga tras «Aceptar», y la política de cookies de la demo, ruta relativa). index.html lleva la CSP, la
// vista previa (og/twitter, solo con URL de app.brainstreaming.tech/demo/) y las dos URL de /cierre/.
const URL_GTAG = 'https://www.googletagmanager.com/gtag/js?id=';
const URL_COOKIES = '/demo/cookies/';                       // política propia de la demo (misma pestaña, ruta relativa)
const URL_AVISO = 'https://brainstreaming.tech/aviso-legal/';   // solo en cookies/index.html
const URL_PRIV = 'https://brainstreaming.tech/privacidad/';     // solo en cookies/index.html
const OG = [
  ['og:type', 'website'], ['og:url', 'https://app.brainstreaming.tech/demo/'], ['og:title', 'Margen Directo · un festival de ejemplo, revisado'],
  ['og:description', 'Antes de cerrar el presupuesto, ves qué partidas superan nuestros precios de referencia. Ejemplo con datos ficticios.'],
  ['og:image', 'https://app.brainstreaming.tech/demo/og.png'],
];
for (const [k, v] of OG) html.includes(`<meta property="${k}" content="${v}">`) ? ok(`${k} exacto`) : mal(`falta <meta property="${k}" content="${v}">`);
/<meta property="og:image:alt" content="[^"]{20,}">/.test(html) ? ok('og:image:alt') : mal('falta og:image:alt');
html.includes('<meta name="twitter:card" content="summary_large_image">') ? ok('twitter:card summary_large_image') : mal('falta twitter:card summary_large_image');
/<meta name="referrer" content="no-referrer">/.test(html) ? ok('referrer no-referrer') : mal('falta <meta name="referrer" content="no-referrer">');
const META_OG = /<meta (?:property="og:[^"]+"|name="twitter:[^"]+") content="[^"]*">\n?/g;
const META_CSP = `<meta http-equiv="Content-Security-Policy" content="${CSP}">`;
const sinMetaOg = html.replace(META_OG, '').split(META_CSP).join('');
// ningún otro dominio externo (href, src o texto) fuera de lo permitido, en ningún archivo público
const HOST = /https?:\/\/([a-z0-9.*-]+)/gi;
const ANALITICA = path.join(DEMO, 'analitica.js');
{
  const permitidos = new Map([[ANALITICA, [URL_GTAG]], [COOK, [URL_AVISO, URL_PRIV]]]);
  let ext = 0;
  for (const p of texto.filter((p) => !p.includes(`${path.sep}tools${path.sep}`) && !path.basename(p).startsWith('LICENCIA-') && !/\.(md|json)$/.test(p))) {
    let t = p === PAG ? sinMenu(sinMetaOg.split(URL_CIERRE).join('').split(URL_BOTON).join('')) : p === COOK ? leer(p).split(META_CSP).join('') : leer(p);
    for (const u of permitidos.get(p) || []) t = t.split(u).join('');
    for (const m of t.matchAll(HOST)) { mal(`${rel(p)}: dominio externo no permitido (${m[1]})`); ext++; }
  }
  if (!ext) ok('ningún dominio externo salvo /cierre/, gtag.js (solo tras el consentimiento) y, solo en cookies/, el aviso legal y la privacidad');
}
// analitica.js: Consent Mode v2 en «denied», gtag.js solo dentro de activar() y activar() solo con consentimiento
{
  const a = leer(ANALITICA);
  /gtag\('consent', 'default', \{ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' \}\)/.test(a) ? ok('Consent Mode v2: los cuatro permisos en «denied» por defecto') : mal('analitica.js: falta el consent default con los cuatro permisos en denied');
  const i = a.indexOf('function activar()'), j = a.indexOf('function desactivar()');
  const carga = [...a.matchAll(/document\.head\.appendChild\(/g)].map((m) => m.index);
  carga.length === 1 && carga[0] > i && carga[0] < j ? ok('gtag.js se inserta solo dentro de activar()') : mal('analitica.js: gtag.js debe insertarse solo dentro de activar()');
  const llamadas = [...a.matchAll(/\bactivar\(\)/g)].length - 1;       // menos la definición
  const buenas = /if \(c && c\.a\) activar\(\)/.test(a) && /if \(acepta\) activar\(\)/.test(a);
  llamadas === 2 && buenas ? ok('activar() solo se llama con consentimiento guardado o tras «Aceptar»') : mal(`analitica.js: activar() se llama ${llamadas} veces o fuera de un consentimiento`);
  /\['Aceptar', true\], \['Rechazar', false\]/.test(a) && /nodo\('button', 'btn btn-sec ck-btn', etiqueta\)/.test(a) ? ok('«Aceptar» y «Rechazar» salen del mismo código y estilo') : mal('analitica.js: «Aceptar» y «Rechazar» deben tener el mismo estilo');
  a.includes(`const URL_COOKIES = '${URL_COOKIES}';`) && /enlace\.href = URL_COOKIES;/.test(a) ? ok('el aviso enlaza a la política propia de la demo (' + URL_COOKIES + ')') : mal('analitica.js: el aviso debe enlazar a ' + URL_COOKIES);
  /enlace\.(target|rel)\b/.test(a) ? mal('analitica.js: el enlace a las cookies debe abrirse en la misma pestaña (sin target ni rel)') : ok('el enlace a las cookies se abre en la misma pestaña');
  // página de cookies: mismo head que la demo, sin scripts ni Google, y sus dos únicos enlaces externos exactos
  if (!fs.existsSync(COOK)) mal('falta demo/cookies/index.html');
  else {
    const c = leer(COOK);
    c.includes(`<meta http-equiv="Content-Security-Policy" content="${CSP}">`) ? ok('cookies/: CSP exacta') : mal('cookies/index.html: falta la CSP exacta');
    /<meta name="robots" content="noindex">/.test(c) && /<meta name="referrer" content="no-referrer">/.test(c) && /<html lang="es">/.test(c) ? ok('cookies/: noindex, referrer no-referrer y lang="es"') : mal('cookies/index.html: faltan noindex, referrer no-referrer o lang="es"');
    /<script/i.test(c) || /googletagmanager|google-analytics|gtag/i.test(c.split(META_CSP).join('')) ? mal('cookies/index.html no puede llevar scripts ni nada de Google Analytics fuera del texto') : ok('cookies/: sin scripts ni carga de Google');
    for (const [n, u] of [['aviso legal', URL_AVISO], ['privacidad', URL_PRIV]]) {
      const k = c.split(`<a href="${u}">`).length - 1;
      k === 1 ? ok(`cookies/: enlace exacto al ${n}`) : mal(`cookies/index.html: el enlace al ${n} aparece ${k} veces como <a href="${u}"> (debe ser 1)`);
    }
    c.includes('<a href="/demo/">Volver a la demo</a>') ? ok('cookies/: «Volver a la demo» → /demo/') : mal('cookies/index.html: falta <a href="/demo/">Volver a la demo</a>');
    html.includes('id="ck-abrir"') && /ck-abrir/.test(a) ? ok('«Preferencias de cookies» (pie de la demo) reabre el aviso, que enlaza a cookies/') : mal('falta el botón «Preferencias de cookies»');
  }
  /<script[^>]*googletagmanager/i.test(html) ? mal('index.html carga gtag.js sin consentimiento') : ok('index.html no carga nada de Google');
}
let red = 0;
for (const p of texto.filter((p) => !p.includes(`${path.sep}tools${path.sep}`) && !path.basename(p).startsWith('LICENCIA-') && !/\.(md|json)$/.test(p))) {
  let t = p === PAG ? sinMenu(sinMetaOg.split(URL_CIERRE).join('').split(URL_BOTON).join('')) : p === COOK ? leer(p).split(META_CSP).join('') : leer(p);
  if (p === ANALITICA) t = t.split(URL_GTAG).join('');
  if (p === COOK) t = t.split(URL_AVISO).join('').split(URL_PRIV).join('');
  for (const r of prohibido) {
    if (p === ANALITICA && /localStorage|document\\\.cookie/.test(r.source)) continue;
    if (r.test(t)) { mal(`${rel(p)}: patrón no permitido ${r}`); red++; }
  }
}
if (!red) ok('sin red, cookies, almacenamiento, estilos o scripts en línea ni manejadores en atributos (salvo analitica.js, con consentimiento)');

// Ningún correo en el repositorio público: falla con cualquier enlace de correo o con el prefijo del correo del administrador
// en cualquier archivo de texto de demo/ (también en tools/). Las cadenas se montan por partes para que este archivo no las contenga.
const CORREOS = [new RegExp('mail' + 'to:', 'i'), new RegExp('diego' + '@', 'i')];
let correos = 0;
for (const p of texto) for (const r of CORREOS) if (r.test(leer(p))) { mal(`${rel(p)} contiene un correo o enlace de correo (${r.source.replace('\\', '')})`); correos++; }
if (!correos) ok('ningún enlace de correo ni prefijo del correo del administrador en demo/');

// Vocabulario vetado en lo que se publica (html, js, json): «cuadra» (salvo la ruta #/no-cuadra y nombres de código),
// «cierra/cerramos», «sabes», «gratis». Las rutas y funciones con «cuadra» pegado a otra palabra o a un guion no cuentan.
const VOCAB = [/(?<![\w-])cuadra\b/i, /\bcierra\b/i, /\bcerramos\b/i, /\bsabes\b/i, /\bgratis\b/i];
let vocab = 0;
for (const p of texto.filter((p) => !p.includes(`${path.sep}tools${path.sep}`) && /\.(html|js|json)$/.test(p))) {
  const t = p === PAG ? sinMenu(leer(p)) : leer(p);
  for (const r of VOCAB) { const m = t.match(r); if (m) { mal(`${rel(p)} contiene vocabulario vetado: «${m[0]}»`); vocab++; } }
}
if (!vocab) ok('sin vocabulario vetado (cuadra, cierra, cerramos, sabes, gratis)');

// 5. data.js = data.json
const djs = leer(path.join(DEMO, 'data.js'));
const m = djs.match(/export default (\{.*\});\s*$/s);
m && JSON.stringify(JSON.parse(m[1])) === JSON.stringify(data) ? ok('data.js es exactamente data.json') : mal('data.js no coincide con data.json: vuelve a ejecutar tools/generar-data.mjs');

// 6. nada fuera de demo/
try {
  const base = execFileSync('git', ['-C', REPO, 'merge-base', 'HEAD', 'origin/main'], { encoding: 'utf8' }).trim();
  const cambiados = execFileSync('git', ['-C', REPO, 'diff', '--name-only', base], { encoding: 'utf8' }).split('\n')
    .concat(execFileSync('git', ['-C', REPO, 'ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n')).filter(Boolean);
  const fuera = [...new Set(cambiados)].filter((f) => !f.startsWith('demo/') && !/^li\/D[1-4]\.jpg$/.test(f));
  fuera.length ? fuera.forEach((f) => mal(`archivo fuera de demo/: ${f}`)) : ok(`ningún archivo fuera de demo/ respecto a main (${base.slice(0, 7)})`);
} catch (e) { mal('no se pudo comparar con origin/main: ' + e.message); }

// 7. peso
const OGPNG = path.join(DEMO, 'og.png');
const peso = todos.filter((p) => !p.includes(`${path.sep}fonts${path.sep}`) && !p.includes(`${path.sep}tools${path.sep}`) && p !== OGPNG).reduce((s, p) => s + fs.statSync(p).size, 0);
peso < 300 * 1024 ? ok(`peso de la página sin fuentes ni og.png: ${(peso / 1024).toFixed(1)} KB (< 300 KB)`) : mal(`la página pesa ${(peso / 1024).toFixed(1)} KB sin fuentes`);
if (!fs.existsSync(OGPNG)) mal('falta demo/og.png');
else {
  const b = fs.readFileSync(OGPNG);
  const png = b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  const [w, h2] = [b.readUInt32BE(16), b.readUInt32BE(20)];
  png && w === 1200 && h2 === 630 && b.length < 300 * 1024 ? ok(`og.png: PNG ${w}×${h2}, ${(b.length / 1024).toFixed(1)} KB (< 300 KB)`) : mal(`og.png no es un PNG de 1200×630 de menos de 300 KB (${w}×${h2}, ${(b.length / 1024).toFixed(1)} KB)`);
}

console.log(fallos ? `\nCOMPROBACIÓN: ${fallos} FALLO(S)` : '\nCOMPROBACIÓN: OK');
process.exit(fallos ? 1 : 0);
