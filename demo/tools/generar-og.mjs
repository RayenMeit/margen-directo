// Genera demo/og.png (1200×630, imagen para compartir la demo) con Playwright.
// Captura los dos primeros avisos de la vista «Lo que supera la referencia» (+2.268 € y +588 €) de la propia demo y los
// compone con el titular. Diseño plano: sin degradados, sombras ni esquinas redondeadas.
//   npm install            (en demo/, instala playwright como devDependency; si ya lo tienes global, no hace falta)
//   node demo/tools/generar-og.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(DEMO, 'og.png');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };

let plantilla = '';
const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__og.html') { res.writeHead(200, { 'Content-Type': MIME['.html'] }); res.end(plantilla); return; }
  const ruta = path.join(DEMO, url === '/' ? 'index.html' : url);
  if (!ruta.startsWith(DEMO) || !fs.existsSync(ruta) || fs.statSync(ruta).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(ruta)] || 'application/octet-stream' });
  fs.createReadStream(ruta).pipe(res);
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}`;

const navegador = await chromium.launch();
try {
  // 1. captura de los dos primeros avisos (con la decisión de cookies ya guardada para que no salga el aviso)
  const ctx = await navegador.newContext({ viewport: { width: 560, height: 1500 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { localStorage.setItem('bst_consent', JSON.stringify({ a: false, t: Date.now() })); });
  const pag = await ctx.newPage();
  await pag.goto(`${base}/#/no-cuadra`);
  await pag.waitForSelector('li.aviso');
  await pag.evaluate(() => document.fonts.ready);
  const cajas = await pag.$$eval('li.aviso', (els) => els.slice(0, 2).map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; }));
  const textos = await pag.$$eval('li.aviso .aviso-eur', (els) => els.slice(0, 2).map((e) => e.textContent.trim().replace(/\u00A0/g, ' ')));
  if (textos.join('|') !== '+2.268 €|+588 €') throw new Error('los dos primeros avisos ya no son +2.268 € y +588 €: ' + textos.join(' | '));
  const clip = { x: 0, y: cajas[0].y, width: 560, height: cajas[1].y + cajas[1].h - cajas[0].y };
  const captura = await pag.screenshot({ clip, fullPage: true });
  await ctx.close();

  // 2. composición 1200×630
  const alto = Math.round(484 * clip.height / clip.width);
  plantilla = `<!doctype html><html lang="es"><meta charset="utf-8"><style>
@font-face{font-family:Aleo;font-weight:300;src:url(/fonts/aleo-latin-300-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:600;src:url(/fonts/poppins-600.woff2) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-weight:100 800;src:url(/fonts/jetbrains-mono-var.woff2) format('woff2')}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;background:#1B0A26;color:#F4EEF7;position:relative;overflow:hidden}
.banda{position:absolute;left:0;top:0;width:1200px;height:20px;background:#00E6AC}
.izq{position:absolute;left:64px;top:68px;width:560px}
.etq{display:inline-block;padding:6px 16px;border:2px solid #00E6AC;color:#00E6AC;font:600 21px/1.3 Poppins,sans-serif}
h1{margin-top:34px;font:300 50px/1.2 Aleo,Georgia,serif;color:#F4EEF7}
h1 em{display:inline-block;margin-top:18px;font-style:normal;background:#00E6AC;color:#2A0F3A;padding:.06em .3em .12em}
.url{position:absolute;left:64px;bottom:44px;font:500 24px/1 'JetBrains Mono',monospace;color:#DCCFE6}
.der{position:absolute;left:652px;top:${Math.round((630 + 20 - alto) / 2)}px;width:484px;height:${alto}px}
.der img{display:block;width:484px;height:${alto}px}
</style><body><div class="banda"></div>
<div class="izq"><span class="etq">Ejemplo con datos ficticios</span>
<h1>Lo que te quedó del último evento.<br><em>Lo que te va a quedar del siguiente.</em></h1></div>
<div class="der"><img alt="" src="data:image/png;base64,${captura.toString('base64')}"></div>
<div class="url">app.brainstreaming.tech/demo</div></body></html>`;
  const ctx2 = await navegador.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const pag2 = await ctx2.newPage();
  await pag2.goto(`${base}/__og.html`);
  await pag2.evaluate(() => document.fonts.ready);
  await pag2.screenshot({ path: SALIDA, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await ctx2.close();
} finally {
  await navegador.close();
  servidor.close();
}
const kb = fs.statSync(SALIDA).size / 1024;
console.log(`demo/og.png generado: 1200×630, ${kb.toFixed(1)} KB`);
if (kb >= 300) { console.error('og.png pesa 300 KB o más'); process.exit(1); }
