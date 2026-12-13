// Pantallas de los módulos «Punto de no retorno» y «Cuadrilla por fase». No calcula nada: la lógica está en
// modulos-logica.js. Mismas convenciones que demo.js: DOM sin innerHTML (todo texto pasa por textContent), ningún atributo
// style (la CSP de la demo es style-src 'self': las medidas van por CSSOM, como la barra de grupos de demo.js),
// estado solo en memoria y texto en español de España. Las gráficas son SVG propio, sin librerías.
import data from './data.js';
import mod from './modulos-data.js';
import * as L from './logica.js';
import * as M from './modulos-logica.js';

export const AVISO_PUNTO_NO_RETORNO = 'Estimación con tus datos. No es una garantía ni una recomendación de cancelar o seguir: la decisión es tuya.';
export const AVISO_CUADRILLA = 'Aviso orientativo según la norma general. No es asesoría laboral: el convenio aplicable y tu gestoría mandan. Brain Streaming no contrata ni dirige a este personal.';

// Para demo.js: const VISTAS = { …las tres de hoy, ...MP.VISTAS_MODULOS }; (ver INTEGRACION.md)
export const VISTAS_MODULOS = {
  'no-retorno': { titulo: 'Punto de no retorno', ga: '/demo/no-retorno', proyecto: mod.edicion.nombre, pintar: vistaPuntoNoRetorno },
  'cuadrilla': { titulo: 'Cuadrilla por fase', ga: '/demo/cuadrilla', proyecto: mod.edicion.nombre, pintar: vistaCuadrilla },
};

// Lo que los módulos necesitan del estado de demo.js. Sin conectar, usan el ejemplo original.
let ctx = { avisos: () => L.estadosIniciales(data), colchon: () => data.plan.colchon_pct, anunciar: () => {}, cambio: () => {} };
export function conectar(c) { ctx = { ...ctx, ...c }; }

const ui = { hoy: mod.edicion.hoy, recargo_exceso: M.REGLAS.recargo_exceso_pct, recargo_nocturno: M.REGLAS.recargo_nocturno_pct,
  avisos: {}, abiertos: null }; // avisos: estado de cada aviso de la cuadrilla; abiertos: grupos de avisos desplegados (null = los de serie)
export function reiniciarModulos() {
  ui.hoy = mod.edicion.hoy;
  ui.recargo_exceso = M.REGLAS.recargo_exceso_pct;
  ui.recargo_nocturno = M.REGLAS.recargo_nocturno_pct;
  ui.avisos = {};
  ui.abiertos = null;
}

export function modulosCambiados() {   // para haCambiado() de demo.js: «hoy», los recargos o algún aviso distintos del ejemplo original
  return ui.hoy !== mod.edicion.hoy || ui.recargo_exceso !== M.REGLAS.recargo_exceso_pct || ui.recargo_nocturno !== M.REGLAS.recargo_nocturno_pct || M.hayAvisosMarcados(ui.avisos);
}

// ───────────────────────────── utilidades (mismas que demo.js, que no las exporta) ─────────────────────────────
const SVG_NS = 'http://www.w3.org/2000/svg';
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const FASE = { montaje: 'Montaje', evento: 'Evento', desmontaje: 'Desmontaje' };
const TIPO_EMPRESA = { promotora: 'promotora', proveedor: 'proveedor', autonomo: 'autónomo', sin_identificar: 'sin empresa identificada' };
const ESCENARIO = { bajo: 'Bajo', medio: 'Medio', alto: 'Alto' };

function nodo(el, attrs, hijos) {
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const x of hijos.flat(Infinity)) if (x != null && x !== false) el.append(x instanceof Node ? x : document.createTextNode(String(x)));
  return el;
}
const h = (tag, attrs = {}, ...hijos) => nodo(document.createElement(tag), attrs, hijos);
const s = (tag, attrs = {}, ...hijos) => nodo(document.createElementNS(SVG_NS, tag), attrs, hijos);

const c = M.c; // euros → céntimos
const al = (cts) => Math.round(cts / 100) * 100; // al euro (solo lo que se ve)
const nb = (txt) => String(txt).replace(/(\d) (?=(?:h|min|jornadas?|grupos?|días?|semanas?|entradas?|€|%|ud|viajes?|m²)(?![A-Za-zÀ-ÿ]))/g, '$1 ');
const euros = (cts) => nb(L.fmt(al(cts)));
const eurosSigno = (cts) => nb(L.fmt(al(cts), { signo: true }));
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const dec1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace(/,0$/, '');
const pct = (x) => nb(`${dec1(x)} %`);
const fecha = (iso) => iso.slice(0, 10).split('-').reverse().join('/');
const fechaCorta = (iso) => fecha(iso).slice(0, 5);
const diaNombre = (iso) => DIAS[M.diaSemana(iso.slice(0, 10))];
const diaFecha = (iso) => `${diaNombre(iso)} ${fecha(iso)}`;
const hora = (isoHora) => isoHora.slice(11, 16);
const horas = (min) => { const hh = Math.floor(min / 60), mm = Math.round(min % 60); return nb(mm ? `${hh} h ${mm} min` : `${hh} h`); };
const horasCortas = (min) => nb(`${dec1(min / 60)} h`);
const plural = (n, uno, varios) => (n === 1 ? uno : varios);
const enDias = (n) => (n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`);
const plegable = (resumen, abierto, ...contenido) => h('details', { class: 'plegable', open: abierto }, h('summary', {}, resumen), ...contenido);
const tarjeta = (titulo, cifra, ...subs) => h('div', { class: 'tarjeta' }, h('dt', {}, titulo), h('dd', { class: 'num' }, cifra), subs.map((x) => h('dd', { class: 'sub' }, x)));
const tabla = (clase, cab, filas, pie) => h('div', { class: 'm-scroll', tabindex: '0', role: 'region', 'aria-label': 'Tabla: desplázala en horizontal si no cabe' },
  h('table', { class: `m-tabla ${clase}` },
    h('thead', {}, h('tr', {}, cab.map((c, i) => h('th', { scope: 'col', class: i ? 'der' : null }, c)))),
    h('tbody', {}, filas.map((f) => h('tr', {}, f.map((c, i) => h(i ? 'td' : 'th', { scope: i ? null : 'row', class: i ? 'der' : null }, c))))),
    pie ? h('tfoot', {}, h('tr', {}, pie.map((c, i) => h(i ? 'td' : 'th', { scope: i ? null : 'row', class: i ? 'der' : null }, c)))) : null));

// ═════════════════════════════ MÓDULO 1 · PUNTO DE NO RETORNO ═════════════════════════════
function semanasHoy() {
  const out = [];
  for (let f = mod.edicion.hoy_min; f <= mod.edicion.hoy_max; f = M.sumaDias(f, 7)) out.push(f);
  return out;
}

export function vistaPuntoNoRetorno(main) {
  const ed = mod.edicion;
  const cuerpo = h('div', { id: 'pnr-cuerpo' });
  const semanas = semanasHoy();
  const mover = (i) => {
    const n = Math.max(0, Math.min(semanas.length - 1, i));
    if (semanas[n] === ui.hoy) return;
    ui.hoy = semanas[n];
    pintarPuntoNoRetorno(cuerpo, true);
  };
  const indice = () => Math.max(0, semanas.indexOf(ui.hoy));
  main.append(
    h('p', { class: 'meta' }, `${ed.nombre} · ${diaFecha(ed.fecha)} · aforo ${miles(ed.aforo)} personas · siguiente edición del ejemplo`),
    h('p', { class: 'm-etiqueta-legal' }, AVISO_PUNTO_NO_RETORNO),
    h('div', { class: 'hoy-control', role: 'group', 'aria-label': 'Fecha de hoy simulada' },
      h('p', { class: 'hoy-txt' }, h('span', { class: 'e e-verde' }, 'Hoy (simulado)'), ' ', h('b', { id: 'pnr-hoy' }), ' ', h('span', { id: 'pnr-faltan', class: 'nota' })),
      h('div', { class: 'hoy-botones' },
        h('button', { type: 'button', class: 'btn btn-sec', id: 'pnr-menos', onclick: () => mover(indice() - 1) }, '← Semana anterior'),
        h('button', { type: 'button', class: 'btn btn-sec', id: 'pnr-mas', onclick: () => mover(indice() + 1) }, 'Semana siguiente →')),
      h('input', { type: 'range', class: 'hoy-rango', id: 'pnr-rango', min: '0', max: String(semanas.length - 1), step: '1', value: String(indice()),
        'aria-label': 'Semana de la fecha de hoy simulada', oninput: (ev) => mover(Number(ev.currentTarget.value)) })),
    cuerpo);
  pintarPuntoNoRetorno(cuerpo, false);
}

function pintarPuntoNoRetorno(cuerpo, anunciar) {
  const pl = L.plan(data, ctx.avisos(), ctx.colchon());
  const modelo = M.modeloDesdeDatos(mod, pl.lineas);
  const e = M.estadoPuntoNoRetorno(modelo, ui.hoy);
  const semanas = semanasHoy();
  const i = Math.max(0, semanas.indexOf(ui.hoy));
  const raiz = cuerpo.parentNode;
  raiz.querySelector('#pnr-hoy').textContent = diaFecha(e.hoy);
  raiz.querySelector('#pnr-faltan').textContent = nb(`faltan ${e.dias_restantes} días (${dec1(e.semanas_restantes)} semanas)`);
  const rango = raiz.querySelector('#pnr-rango');
  rango.value = String(i);
  rango.setAttribute('aria-valuetext', diaFecha(e.hoy));
  raiz.querySelector('#pnr-menos').setAttribute('aria-disabled', String(i === 0));
  raiz.querySelector('#pnr-mas').setAttribute('aria-disabled', String(i === semanas.length - 1));
  cuerpo.replaceChildren(cifrasPNR(e), limitePNR(e), graficaPNR(modelo, e), escenariosPNR(e, pl), partidasPNR(e));
  if (anunciar) {
    ctx.cambio();
    ctx.anunciar(`Hoy simulado: ${diaFecha(e.hoy)}. Comprometido ${euros(e.comprometido)}. Entradas vendidas ${miles(e.vendidas)} de ${miles(e.equilibrio)}. Pérdida si se cancela hoy ${euros(e.perdida_cancelar)}.`);
  }
}

function cifrasPNR(e) {
  const salto = e.proximo_salto;
  const progreso = h('span', { class: 'barra-g', 'aria-hidden': 'true' });
  progreso.style.width = `${Math.max(1, Math.min(100, Math.round((e.vendidas / e.equilibrio) * 100)))}%`; // CSSOM: permitido por la CSP
  const ritmo = e.faltan === 0 ? 'Equilibrio alcanzado.'
    : e.hoy < mod.ingresos.entradas.inicio_venta ? nb(`Faltan ${miles(e.faltan)}. La venta empieza el ${fecha(mod.ingresos.entradas.inicio_venta)}.`)
    : e.ritmo_necesario == null ? nb(`Faltan ${miles(e.faltan)} y ya no quedan semanas de venta.`)
      : nb(`Faltan ${miles(e.faltan)}: hacen falta ${miles(Math.ceil(e.ritmo_necesario))} por semana y las últimas ${M.SEMANAS_RITMO} semanas van a ${miles(e.ritmo_reciente)}.`);
  return h('dl', { class: 'tarjetas m-cifras' },
    tarjeta('Pérdida si se cancela hoy', euros(e.perdida_cancelar),
      nb(e.fijos_retenidos > 0
        ? `Comprometido (${euros(e.comprometido)}) menos ${euros(e.fijos_retenidos)} de ingresos fijos que no habría que devolver.`
        : 'Lo comprometido: hoy habría que devolver todos los ingresos fijos y las entradas vendidas.')),
    salto
      ? tarjeta('Próximo salto', eurosSigno(salto.sube),
        nb(`El ${diaFecha(salto.fecha)} (${enDias(M.diasEntre(e.hoy, salto.fecha))}) lo comprometido sube a ${euros(salto.total)}: ${salto.partidas.length > 2 ? `${salto.partidas.slice(0, 2).map((p) => p.descripcion).join(', ')} y ${salto.partidas.length - 2} más` : salto.partidas.map((p) => p.descripcion).join(' y ')}.`))
      : tarjeta('Próximo salto', 'Ninguno', 'Todo el coste está ya comprometido.'),
    h('div', { class: 'tarjeta' }, h('dt', {}, 'Entradas vendidas / de equilibrio'),
      h('dd', { class: 'num' }, `${miles(e.vendidas)} / ${miles(e.equilibrio)}`),
      h('dd', { class: 'sub' }, h('span', { class: 'barra-pista m-progreso' }, progreso), ritmo)),
    tarjeta('Comprometido hoy', euros(e.comprometido),
      nb(`No se recupera aunque canceles. Es el ${pct(e.costes ? (e.comprometido / e.costes) * 100 : 0)} de los ${euros(e.costes)} de costes del plan. Pagado hasta hoy: ${euros(e.pagado)}.`)));
}

function limitePNR(e) {
  const lim = e.limite;
  const fechaLim = lim ? h('strong', {}, diaFecha(lim.fecha)) : null; // la fecha, con tamaño propio
  let txt;
  if (e.perdida_bajo == null) txt = ['Todavía no hay venta que proyectar: sin escenario bajo no se puede calcular.'];
  else if (!lim) txt = [nb(`con la venta de hoy, cancelar no llega a costar más que la pérdida del escenario bajo (${euros(e.perdida_bajo)}) en ninguna fecha.`)];
  else if (lim.pasada) txt = ['pasó el ', fechaLim, nb(`. Desde el ${fechaCorta(lim.salto)} cancelar cuesta más (hoy, ${euros(e.perdida_cancelar)}) que la pérdida prevista en el escenario bajo (${euros(e.perdida_bajo)}).`)];
  else txt = [fechaLim, nb(` (${enDias(M.diasEntre(e.hoy, lim.fecha))}). Hasta ese día cancelar cuesta ${euros(lim.perdida_antes)}; desde el ${fechaCorta(lim.salto)} costaría ${euros(lim.perdida_despues)}, más que la pérdida prevista en el escenario bajo (${euros(e.perdida_bajo)}).`)];
  return h('p', { class: 'regla-larga m-limite' }, h('b', {}, 'Fecha límite de decisión: '), txt);
}

// Gráfica: escalera de coste comprometido y curva de ingresos asegurados sobre el eje de semanas. Un solo eje (euros).
function graficaPNR(modelo, e) {
  const ed = mod.edicion;
  const desde = ed.hoy_min, hasta = ed.fecha;
  const { escalera, asegurado } = M.seriesPuntoNoRetorno(modelo, desde, hasta, e.hoy);
  const W = 880, H = 410, ml = 76, mr = 20, mt = 62, mb = 46;
  const pw = W - ml - mr, ph = H - mt - mb;
  const total = M.diasEntre(desde, hasta);
  const maxV = Math.max(e.costes, ...asegurado.map((p) => p.valor), 1);
  const paso = 2500000; // rejilla cada 25.000 €
  const techo = Math.ceil(maxV / paso) * paso;
  const X = (f) => ml + (M.diasEntre(desde, f) / total) * pw;
  const Y = (v) => mt + ph - (v / techo) * ph;
  const r1 = (n) => Math.round(n * 10) / 10;
  const cuadrado = (clase, cx, cy, lado) => s('rect', { class: clase, x: r1(cx - lado / 2), y: r1(cy - lado / 2), width: lado, height: lado }); // ingreso = cuadrado; coste = círculo

  // rejilla y ejes (recesivos)
  const ejes = s('g', { class: 'g-ejes', 'aria-hidden': 'true' });
  for (let v = 0; v <= techo; v += paso) {
    ejes.append(s('line', { class: v ? 'g-rejilla' : 'g-base', x1: ml, x2: W - mr, y1: r1(Y(v)), y2: r1(Y(v)) }),
      s('text', { class: 'g-eje-txt', x: ml - 8, y: r1(Y(v)) + 4, 'text-anchor': 'end' }, v ? nb(`${miles(v / 100)} €`) : '0'));
  }
  let n = 0;
  for (let f = desde; f < hasta; f = M.sumaDias(f, 7), n += 1) {
    ejes.append(s('line', { class: 'g-marca', x1: r1(X(f)), x2: r1(X(f)), y1: mt + ph, y2: mt + ph + (n % 2 ? 4 : 7) }));
    if (n % 2 === 0 && X(f) < W - mr - 120) ejes.append(s('text', { class: 'g-eje-txt', x: r1(X(f)), y: mt + ph + 21, 'text-anchor': 'middle' }, fechaCorta(f)));
  }
  ejes.append(s('line', { class: 'g-marca', x1: r1(X(hasta)), x2: r1(X(hasta)), y1: mt + ph, y2: mt + ph + 7 }),
    s('text', { class: 'g-eje-txt g-fuerte', x: W - mr, y: mt + ph + 21, 'text-anchor': 'end' }, `${fechaCorta(hasta)} evento`),
    s('text', { class: 'g-eje-txt', x: ml, y: H - 6 }, 'Semanas (cada marca es un lunes)'));

  // escalera: continua hasta hoy, discontinua después (lo que marcan los contratos)
  const tramo = (pts, xFin) => {
    let d = `M${r1(X(pts[0].fecha))},${r1(Y(pts[0].valor))}`;
    for (let i = 1; i < pts.length; i += 1) d += `H${r1(X(pts[i].fecha))}V${r1(Y(pts[i].valor))}`;
    return `${d}H${r1(xFin)}`;
  };
  const pasados = escalera.filter((p) => p.fecha <= e.hoy);
  const futuros = [{ fecha: e.hoy, valor: e.comprometido }, ...escalera.filter((p) => p.fecha > e.hoy)];
  const series = s('g', { 'aria-hidden': 'true' },
    s('path', { class: 'g-coste', d: tramo(pasados, X(e.hoy)) }),
    s('path', { class: 'g-coste g-futuro', d: tramo(futuros, X(hasta)) }),
    s('polyline', { class: 'g-ingreso', points: asegurado.map((p) => `${r1(X(p.fecha))},${r1(Y(p.valor))}`).join(' ') }),
    modelo.ventas.filter((v) => v.fecha <= e.hoy && v.fecha >= desde).map((v) => cuadrado('g-ingreso-pto', X(v.fecha), Y(M.ingresosAsegurados(modelo, v.fecha)), 7)));

  // hoy y fecha límite. Los valores de hoy van rotulados arriba, fuera del área de datos, para que no pisen las series.
  const xHoy = X(e.hoy);
  const hoyDer = xHoy > W - 440;
  const marcas = s('g', { 'aria-hidden': 'true' },
    s('line', { class: 'g-hoy', x1: r1(xHoy), x2: r1(xHoy), y1: 8, y2: mt + ph }),
    s('text', { class: 'g-nota', x: r1(xHoy + (hoyDer ? -7 : 7)), y: 20, 'text-anchor': hoyDer ? 'end' : 'start' },
      s('tspan', { class: 'g-fuerte' }, `Hoy · ${fechaCorta(e.hoy)}`),
      s('tspan', { class: 'g-punto-coste', dx: 12 }, '●'), s('tspan', { dx: 4 }, `Comprometido ${euros(e.comprometido)}`),
      s('tspan', { class: 'g-punto-ingreso', dx: 12 }, '■'), s('tspan', { dx: 4 }, `Asegurado ${euros(e.ingresos_asegurados)}`)));
  if (e.limite) {
    const xl = X(e.limite.fecha);
    const izq = e.limite.pasada ? xl > ml + 230 : xl > W - 250; // el rótulo se aleja de la línea de «hoy»
    marcas.append(s('line', { class: 'g-limite', x1: r1(xl), x2: r1(xl), y1: mt - 2, y2: mt + ph }),
      s('path', { class: 'g-limite-rombo', d: `M${r1(xl)},${mt - 16}l6,6l-6,6l-6,-6z` }),
      s('text', { class: 'g-nota g-halo', x: r1(xl + (izq ? -11 : 11)), y: mt - 6, 'text-anchor': izq ? 'end' : 'start' },
        `Fecha límite${e.limite.pasada ? ' (pasada)' : ''} · ${fechaCorta(e.limite.fecha)}`));
  }
  const yC = Y(e.comprometido), yI = Y(e.ingresos_asegurados);
  const etiquetas = s('g', { 'aria-hidden': 'true' },
    s('circle', { class: 'g-coste-pto', cx: r1(xHoy), cy: r1(yC), r: 5 }),
    cuadrado('g-ingreso-hoy', xHoy, yI, 9),
    xHoy < W - 260 ? s('text', { class: 'g-nota g-halo', x: W - mr - 4, y: r1(Y(e.costes) - 9), 'text-anchor': 'end' }, `Día del evento: ${euros(e.costes)}`) : null);

  // capa de lectura: línea vertical + recuadro con los valores del día señalado (ratón, dedo o flechas del teclado)
  const cruz = s('line', { class: 'g-cruz', x1: 0, x2: 0, y1: mt, y2: mt + ph });
  const cruzC = s('circle', { class: 'g-coste-pto', r: 4 });
  const cruzI = s('rect', { class: 'g-ingreso-hoy', width: 8, height: 8 });
  const lectura = s('g', { class: 'g-lectura', 'aria-hidden': 'true' }, cruz, cruzC, cruzI);
  lectura.style.display = 'none';
  const caja = h('div', { class: 'm-tooltip', role: 'status' });
  caja.hidden = true;
  const svg = s('svg', { class: 'm-svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', tabindex: '0',
    'aria-label': nb(`Gráfica por semanas hasta el ${fecha(hasta)}. Hoy, ${fecha(e.hoy)}: coste comprometido ${euros(e.comprometido)} e ingresos asegurados ${euros(e.ingresos_asegurados)}. El día del evento el comprometido llega a ${euros(e.costes)}. Con las flechas izquierda y derecha se recorre semana a semana; los datos están también en la tabla de debajo.`) },
  ejes, series, marcas, etiquetas, lectura);
  const lienzo = h('div', { class: 'm-lienzo' }, svg, caja);
  let dia = null;
  const mostrar = (d) => {
    dia = Math.max(0, Math.min(total, d));
    const f = M.sumaDias(desde, dia);
    const comp = M.comprometidoNoRecuperable(modelo.partidas, f);
    const aseg = f <= e.hoy ? M.ingresosAsegurados(modelo, f) : null;
    const x = X(f);
    cruz.setAttribute('x1', r1(x)); cruz.setAttribute('x2', r1(x));
    cruzC.setAttribute('cx', r1(x)); cruzC.setAttribute('cy', r1(Y(comp)));
    cruzI.setAttribute('x', r1(x - 4)); cruzI.setAttribute('y', r1(Y(aseg == null ? 0 : aseg) - 4));
    cruzI.style.display = aseg == null ? 'none' : '';
    lectura.style.display = '';
    caja.replaceChildren(
      h('p', { class: 'm-tooltip-t' }, diaFecha(f)),
      h('p', {}, h('span', { class: 'muestra m-muestra-coste', 'aria-hidden': 'true' }), ' Comprometido: ', h('b', { class: 'num' }, euros(comp))),
      h('p', {}, h('span', { class: 'muestra m-muestra-ingreso', 'aria-hidden': 'true' }), ' Asegurado: ', aseg == null ? 'aún no se sabe (después de hoy)' : h('b', { class: 'num' }, euros(aseg))));
    caja.hidden = false;
    const escala = svg.getBoundingClientRect().width / W || 1;
    const izq = x > W * 0.6;
    caja.style.left = izq ? '' : `${Math.round((x + 12) * escala)}px`;
    caja.style.right = izq ? `${Math.round((W - x + 12) * escala)}px` : '';
    caja.style.top = `${Math.round((mt + 8) * escala)}px`;
  };
  const ocultar = () => { lectura.style.display = 'none'; caja.hidden = true; dia = null; };
  svg.addEventListener('pointermove', (ev) => {
    const r = svg.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * W;
    if (x < ml - 4 || x > W - mr + 4) { ocultar(); return; }
    mostrar(Math.round(((x - ml) / pw) * total));
  });
  svg.addEventListener('pointerleave', ocultar);
  svg.addEventListener('blur', ocultar);
  svg.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    ev.preventDefault();
    mostrar((dia == null ? M.diasEntre(desde, e.hoy) : dia) + (ev.key === 'ArrowRight' ? 7 : -7));
  });

  const scroll = h('div', { class: 'm-scroll' }, lienzo);
  // en pantallas estrechas, deja «hoy» a la vista dentro del contenedor que se desplaza
  requestAnimationFrame(() => { if (scroll.scrollWidth > scroll.clientWidth) scroll.scrollLeft = Math.max(0, xHoy - scroll.clientWidth / 2); });

  const filas = [];
  for (let f = desde; f < hasta; f = M.sumaDias(f, 7)) filas.push(f);
  filas.push(hasta);
  return h('figure', { class: 'm-figura' },
    h('figcaption', {}, h('h2', {}, 'Lo comprometido frente a lo asegurado'),
      h('ul', { class: 'leyenda-linea', 'aria-label': 'Series de la gráfica' },
        h('li', {}, h('span', { class: 'muestra m-muestra-coste', 'aria-hidden': 'true' }), 'Coste comprometido (no recuperable); en discontinuo, lo que marcan los contratos desde hoy'),
        h('li', {}, h('span', { class: 'muestra m-muestra-ingreso', 'aria-hidden': 'true' }), 'Ingresos asegurados: fijos confirmados + entradas vendidas'),
        h('li', {}, h('span', { class: 'muestra m-muestra-limite', 'aria-hidden': 'true' }), 'Fecha límite de decisión'))),
    scroll,
    plegable('Ver los datos de la gráfica en tabla', false,
      tabla('', ['Semana', 'Comprometido', 'Asegurado'], filas.map((f) => [
        f === hasta ? `${fecha(f)} (evento)` : fecha(f),
        euros(M.comprometidoNoRecuperable(modelo.partidas, f)),
        f <= e.hoy ? euros(M.ingresosAsegurados(modelo, f)) : '—'])),
      h('p', { class: 'nota' }, 'Asegurado no cuenta la barra (se ingresa el día del evento) ni la venta que falta. Después de hoy no hay dato.')));
}

function escenariosPNR(e, pl) {
  const cab = h('h2', {}, 'Tres escenarios de venta');
  if (!e.proyeccion) {
    return h('section', { class: 'm-bloque' }, cab,
      h('p', { class: 'nota' }, nb(`Aún no hay venta que proyectar. La venta de entradas empieza el ${fecha(mod.ingresos.entradas.inicio_venta)}; el equilibrio está en ${miles(e.equilibrio)} entradas.`)));
  }
  const conColchon = M.entradasEquilibrio({ costes: e.costes + pl.colchon, fijos: e.fijos_total, precio_neto: c(mod.ingresos.entradas.precio_neto), barra_por_asistente: c(mod.ingresos.barras.por_asistente) });
  return h('section', { class: 'm-bloque' }, cab,
    h('p', { class: 'nota' }, nb(`A ${dec1(e.semanas_restantes)} semanas del evento, la curva de referencia da por vendido el ${pct(e.proyeccion.pct_curva)} de la venta final. Cada escenario aplica un factor a lo que falta por vender.`)),
    h('dl', { class: 'm-escenarios' }, M.ORDEN_ESCENARIOS.filter((k) => e.proyeccion.escenarios[k]).map((k) => {
      const x = e.proyeccion.escenarios[k];
      const dif = x.entradas - e.equilibrio;
      return h('div', { class: `tarjeta m-escenario m-esc-${x.resultado < 0 ? 'pierde' : 'gana'}` },
        h('dt', {}, h('span', { class: 'e e-verde' }, ESCENARIO[k] || k), ' ', nb(`${Math.round(x.factor * 100)} % de lo que falta`)),
        h('dd', { class: 'num' }, nb(`${miles(x.entradas)} entradas`)),
        h('dd', { class: 'm-resultado' }, x.resultado < 0 ? 'Pérdida prevista: ' : 'Beneficio previsto: ', h('b', { class: 'num' }, eurosSigno(x.resultado))),
        h('dd', { class: 'sub' }, nb(dif < 0 ? `${miles(-dif)} entradas por debajo del equilibrio.` : `${miles(dif)} entradas por encima del equilibrio.`)));
    })),
    h('p', { class: 'nota' }, nb(`Equilibrio: (${euros(e.costes)} de costes del plan − ${euros(e.fijos_total)} de ingresos fijos) / (${L.fmt(c(mod.ingresos.entradas.precio_neto))} netos por entrada + ${L.fmt(c(mod.ingresos.barras.por_asistente))} de barra por asistente) = ${miles(e.equilibrio)} entradas. Con el colchón del ${pl.colchon_pct} % harían falta ${miles(conColchon)}.`)),
    plegable('Ver la curva de referencia', false,
      tabla('m-tabla-corta', ['Semanas que faltan', '% de la venta final ya vendido'],
        M.CURVA_REFERENCIA.map((p) => [String(p.semanas_restantes), pct(p.pct_acumulado)])),
      h('p', { class: 'nota' }, nb(`Por defecto, el último mes concentra el ${pct(M.pctUltimasSemanas(M.CURVA_REFERENCIA))} de la venta. La curva y los factores (${M.ORDEN_ESCENARIOS.map((k) => `${ESCENARIO[k].toLowerCase()} ${Math.round(M.ESCENARIOS[k] * 100)} %`).join(', ')}) son parámetros: se ajustan con la venta real de tus ediciones anteriores.`))));
}

function partidasPNR(e) {
  const filas = [...e.partidas].sort((a, b) => b.importe - a.importe).map((p) => [
    p.descripcion,
    euros(p.importe),
    p.proximo_hito ? nb(`${fechaCorta(p.proximo_hito.fecha)} · ${euros(p.proximo_hito.importe)} (${p.proximo_hito.pct} %)`) : 'Todo pagado',
    p.sin_condiciones ? 'Sin condiciones cargadas' : p.perdido ? nb(`${p.pct_perdido} % · ${euros(p.perdido)}`) : 'Nada',
    p.proximo_cambio ? nb(`${fechaCorta(p.proximo_cambio.fecha)} → ${p.proximo_cambio.pct_perdido} % (${eurosSigno(p.proximo_cambio.sube)})`) : (p.pct_perdido >= 100 ? 'Ya es el 100 %' : '—'),
  ]);
  return h('section', { class: 'm-bloque' },
    h('h2', {}, 'Partidas: próximo pago y lo que se pierde hoy'),
    h('p', { class: 'nota' }, `Todas las fechas son de ${mod.edicion.fecha.slice(0, 4)}.`),
    tabla('', ['Partida', 'Importe', 'Próximo hito de pago', 'Se pierde si cancelas hoy', 'Siguiente cambio'], filas,
      [nb(`Total · ${e.partidas.length} partidas`), euros(e.costes), nb(`Pagado: ${euros(e.pagado)}`), euros(e.comprometido), '']),
    plegable('Ver las condiciones de pago y cancelación de cada partida', false,
      h('ul', { class: 'lista' }, [...e.partidas].sort((a, b) => b.importe - a.importe).map((p) => h('li', { class: 'fila' },
        h('div', { class: 'fila-cab' }, h('span', { class: 'fila-t' }, p.descripcion), h('span', { class: 'num' }, euros(p.importe))),
        h('p', { class: 'fila-d' }, nb((mod.pagos[p.id] && mod.pagos[p.id].condiciones) || 'Sin condiciones cargadas.')))))));
}

// ═════════════════════════════ MÓDULO 2 · CUADRILLA POR FASE ═════════════════════════════
const TITULO_AVISO = (r) => ({
  jornada: `Jornada de más de ${r.jornada_max_h} h`,
  descanso: `Menos de ${r.descanso_min_h} h de descanso entre turnos`,
  pausa: `Más de ${r.pausa_tras_h} h seguidas sin pausa de ${r.pausa_min} min`,
  semana: `Más de ${r.semana_max_h} h en la semana`,
  preaviso: `Turno comunicado con menos de ${r.preaviso_min_dias} días`,
  sin_empresa: 'Sin empresa identificada',
  nocturnas: `Horas nocturnas (${r.nocturno_inicio}–${r.nocturno_fin})`,
  festivo: 'Turnos en domingo o festivo',
});
const AVISOS_LIMITE = ['descanso', 'pausa', 'semana', 'preaviso', 'sin_empresa', 'jornada'];
const AVISOS_APARTE = ['nocturnas', 'festivo'];
const ABIERTOS = ['descanso', 'pausa', 'semana', 'preaviso', 'sin_empresa'];

// Aviso en lenguaje llano: «Técnico de sonido 1: 14 h el viernes y entra el sábado con 8 h de descanso».
export function textoAviso(a, r = M.REGLAS) {
  const quien = a.persona; // la persona es el puesto y un número: «Técnico de sonido 1»
  const d = a.datos;
  switch (a.tipo) {
    case 'jornada': return nb(`${quien}: ${horas(d.efectivas_min)} el ${diaNombre(d.inicio)}, ${horas(d.exceso_min)} por encima de las ${r.jornada_max_h} h.`);
    case 'descanso':
      return d.fin_anterior.slice(0, 10) === d.inicio_siguiente.slice(0, 10)
        ? nb(`${quien}: ${horas(d.efectivas_anterior_min)} desde el ${diaNombre(d.inicio_anterior)}, sale el ${diaNombre(d.fin_anterior)} a las ${hora(d.fin_anterior)} y vuelve a entrar a las ${hora(d.inicio_siguiente)}, con ${horas(d.descanso_min)} de descanso.`)
        : nb(`${quien}: ${horas(d.efectivas_anterior_min)} el ${diaNombre(d.inicio_anterior)} y entra el ${diaNombre(d.inicio_siguiente)} con ${horas(d.descanso_min)} de descanso.`);
    case 'pausa': return nb(`${quien}: ${horas(d.bruto_min)} seguidas el ${diaNombre(d.inicio)} ${d.pausa_min ? `con solo ${d.pausa_min} min de pausa` : 'sin ninguna pausa'}.`);
    case 'nocturnas': return nb(`${quien}: ${horas(d.min)} entre las ${r.nocturno_inicio} y las ${r.nocturno_fin}.`);
    case 'festivo': return nb(`${quien}: ${horas(d.min)} en ${d.dias.map((x) => (M.diaSemana(x) === 0 ? 'domingo' : 'festivo')).filter((x, i, l) => l.indexOf(x) === i).join(' y ')} (${d.dias.map(fechaCorta).join(', ')}).`);
    case 'semana': return nb(`${quien}: ${horas(d.min)} en la semana del ${fechaCorta(d.semana)}, ${horas(d.exceso_min)} por encima de las ${r.semana_max_h} h.`);
    case 'preaviso': return d.dias == null
      ? `${quien}: no consta cuándo se le comunicó el turno del ${diaNombre(d.inicio)}.`
      : nb(`${quien}: turno del ${diaNombre(d.inicio)} comunicado con ${d.dias} ${plural(d.dias, 'día', 'días')} de antelación (el ${fechaCorta(d.avisado_el)}).`);
    case 'sin_empresa': return nb(`${quien}: no consta qué empresa lo da de alta (${d.turnos} ${plural(d.turnos, 'turno', 'turnos')}, ${horas(d.min)}).`);
    default: return quien;
  }
}

function reglaAviso(a, r) {
  const regla = {
    jornada: `máximo de ${r.jornada_max_h} h ordinarias al día`,
    descanso: `${r.descanso_min_h} h entre el fin de una jornada y el inicio de la siguiente`,
    pausa: `pausa de ${r.pausa_min} min si la jornada continuada pasa de ${r.pausa_tras_h} h`,
    nocturnas: `trabajo nocturno, de ${r.nocturno_inicio} a ${r.nocturno_fin}; se cuenta aparte`,
    festivo: 'descanso semanal y festivos; se cuenta aparte',
    semana: `${r.semana_max_h} h semanales de promedio`,
    preaviso: `preaviso mínimo de ${r.preaviso_min_dias} días del día y la hora del turno`,
    sin_empresa: 'toda persona que trabaja en el recinto debe constar de alta por su empresa o como autónoma',
  }[a.tipo];
  const coste = {
    jornada: 'Coste de las horas de exceso',
    descanso: 'Coste de las horas trabajadas dentro del descanso',
    nocturnas: 'Coste de las horas nocturnas',
    festivo: 'Coste de esas horas',
    semana: 'Coste de las horas de exceso',
    preaviso: 'Coste de los turnos afectados',
    sin_empresa: 'Coste de sus turnos',
  }[a.tipo];
  return nb(`Regla: ${regla} (${M.NORMA[a.tipo]}). ${a.coste == null ? 'Sin coste directo en horas.' : `${coste}: ${euros(a.coste)}.`}`);
}

export function vistaCuadrilla(main) {
  const cuerpo = h('div', { id: 'cua-cuerpo' });
  const campo = (id, etiqueta, clave) => h('label', { class: 'm-campo', for: id }, h('span', {}, etiqueta),
    h('input', { type: 'number', id, min: '0', max: '200', step: '5', value: String(ui[clave]), inputmode: 'numeric',
      onchange: (ev) => {
        const v = Math.max(0, Math.min(200, Number(ev.currentTarget.value) || 0));
        ev.currentTarget.value = String(v);
        ui[clave] = v;
        pintarCuadrilla(cuerpo, true);
      } }));
  const dias = [...new Set(mod.cuadrilla.turnos.map((t) => t.inicio.slice(0, 10)))].sort();
  main.append(
    h('p', { class: 'meta' }, nb(`${mod.edicion.nombre} · del ${diaFecha(dias[0])} al ${diaFecha(dias[dias.length - 1])} · montaje, evento y desmontaje`)),
    h('p', { class: 'm-etiqueta-legal' }, AVISO_CUADRILLA),
    h('fieldset', { class: 'm-recargos' },
      h('legend', {}, 'Recargos sobre la tarifa por hora'),
      campo('cua-exceso', nb(`Exceso sobre ${M.REGLAS.jornada_max_h} h (%)`), 'recargo_exceso'),
      campo('cua-nocturno', 'Nocturnidad (%)', 'recargo_nocturno'),
      h('p', { class: 'nota' }, nb('0 % por defecto: los recargos dependen del convenio aplicable. Cambia el porcentaje para ver el coste con el tuyo.'))),
    cuerpo);
  pintarCuadrilla(cuerpo, false);
}

function pintarCuadrilla(cuerpo, anunciar, foco) {
  const reglas = { ...M.REGLAS, recargo_exceso_pct: ui.recargo_exceso, recargo_nocturno_pct: ui.recargo_nocturno };
  const pl = L.plan(data, ctx.avisos(), ctx.colchon());
  const lineas = mod.cuadrilla.lineas_presupuesto.map((id) => pl.lineas.find((l) => l.id === id)).filter(Boolean);
  const presupuesto = lineas.reduce((t, l) => t + l.importe, 0);
  const r = M.resumenCuadrilla(mod.cuadrilla.turnos, reglas, presupuesto);
  cuerpo.replaceChildren(resumenCUA(r), cronogramaCUA(r), avisosCUA(r, reglas, cuerpo), fasesCUA(r), presupuestoCUA(r, lineas));
  if (anunciar) {
    ctx.cambio();
    ctx.anunciar(typeof anunciar === 'function' ? anunciar(r) : `Recargos: exceso ${ui.recargo_exceso} %, nocturnidad ${ui.recargo_nocturno} %. Coste real ${euros(r.coste)} frente a ${euros(r.presupuesto)} presupuestados.`);
  }
  if (foco) { const el = document.getElementById(foco); if (el) el.focus(); }
}

// Los avisos marcados «No aplica por convenio» no cuentan (ui.avisos)
const nLimite = (r) => M.contarAvisos(r.avisos, ui.avisos, AVISOS_LIMITE).n;
const nAparte = (r) => M.contarAvisos(r.avisos, ui.avisos, AVISOS_APARTE).n;

function resumenCUA(r) {
  const dias = new Set(r.por_persona.flatMap((p) => p.detalle.map((t) => t.inicio.slice(0, 10)))).size;
  const desv = r.desviacion;
  const marcados = M.contarAvisos(r.avisos, ui.avisos).no_aplica;
  return h('dl', { class: 'tarjetas m-cifras' },
    tarjeta('Coste real / presupuestado', `${euros(r.coste)} / ${euros(r.presupuesto)}`,
      nb(desv === 0 ? 'Igual que lo presupuestado.' : `${eurosSigno(desv)} (${desv > 0 ? '+' : '−'}${dec1(Math.abs(r.desviacion_pct))} %) ${desv > 0 ? 'por encima de' : 'por debajo de'} la partida de personal del plan.${r.recargos ? ` Incluye ${euros(r.recargos)} de recargos.` : ''}`)),
    tarjeta('Avisos', String(nLimite(r)), nb(`Límites superados. Además, ${nAparte(r)} para contar aparte (nocturnas y domingo).${marcados ? ` ${marcados} ${plural(marcados, 'marcado «No aplica por convenio» no cuenta', 'marcados «No aplica por convenio» no cuentan')}.` : ''}`)),
    tarjeta('Personas', String(r.personas), nb(`${r.turnos} turnos en ${dias} días.`)),
    tarjeta('Horas', horasCortas(r.efectivas_min), nb(`${horasCortas(r.exceso_min)} por encima de las 9 h diarias y ${horasCortas(r.nocturnas_min)} nocturnas.`)));
}

// Texto de la barra: «▲ 14 h»; si el turno es corto y no cabe (al ancho mínimo del cronograma), sin unidad: «▲5,8».
function rotuloTurno(t, conAviso) {
  const largo = `${conAviso ? '▲ ' : ''}${horasCortas(t.efectivas_min)}`;
  const cabe = (t.bruto_min / 60) * 7.4 - 10 >= largo.length * 7.3;
  return cabe ? largo : `${conAviso ? '▲' : ''}${dec1(t.efectivas_min / 60)}`;
}

function cronogramaCUA(r) {
  const turnos = r.por_persona.flatMap((p) => p.detalle);
  const t0 = Math.floor(Math.min(...turnos.map((t) => t.ini_min)) / 1440) * 1440;
  const t1 = Math.ceil(Math.max(...turnos.map((t) => t.fin_min)) / 1440) * 1440;
  const nDias = (t1 - t0) / 1440;
  const dia0 = [...turnos].sort((a, b) => a.ini_min - b.ini_min)[0].inicio.slice(0, 10);
  // avisos que se marcan en el turno (▲) y avisos que se marcan en la persona
  const vigentes = M.avisosVigentes(r.avisos, ui.avisos);
  const enTurno = {};
  const marca = (id, tipo) => { (enTurno[id] = enTurno[id] || []).push(tipo); };
  for (const a of vigentes) {
    if (a.tipo === 'jornada' || a.tipo === 'pausa' || a.tipo === 'preaviso') a.turnos.forEach((id) => marca(id, a.tipo));
    if (a.tipo === 'descanso') marca(a.turnos[1], 'descanso');
  }
  const NOMBRE = { jornada: 'jornada larga', pausa: 'sin pausa', preaviso: 'avisado tarde', descanso: 'entra sin 12 h de descanso' };
  const enPersona = (p) => [
    vigentes.some((a) => a.persona === p.persona && a.tipo === 'sin_empresa') ? 'sin empresa' : null,
    vigentes.some((a) => a.persona === p.persona && a.tipo === 'semana') ? nb(`más de ${M.REGLAS.semana_max_h} h`) : null,
  ].filter(Boolean);

  const pista = () => { const el = h('ul', { class: 'gantt-pista' }); el.style.setProperty('--dias', String(nDias)); return el; };
  const cab = h('div', { class: 'gantt-fila gantt-cab', 'aria-hidden': 'true' }, h('div', { class: 'gantt-nombre' }, 'Persona'),
    h('div', { class: 'gantt-dias' }, Array.from({ length: nDias }, (_, i) => {
      const f = M.sumaDias(dia0, i);
      return h('div', { class: 'gantt-dia' }, h('b', {}, `${diaNombre(f)} ${fechaCorta(f)}`),
        h('span', { class: 'gantt-horas' }, ['0', '6', '12', '18'].map((x) => h('span', {}, x))));
    })));
  const filas = r.por_persona.map((p) => {
    const ul = pista();
    for (const t of p.detalle) {
      const av = enTurno[t.id] || [];
      const li = h('li', { class: `turno fase-${t.fase}${av.length ? ' con-aviso' : ''}`,
        title: nb(`${FASE[t.fase]} · ${diaNombre(t.inicio)} ${hora(t.inicio)}–${hora(t.fin)} · ${horas(t.efectivas_min)}${av.length ? ` · aviso: ${av.map((x) => NOMBRE[x]).join(', ')}` : ''}`) },
      h('span', { 'aria-hidden': 'true' }, rotuloTurno(t, av.length > 0)),
      h('span', { class: 'm-oculto' }, nb(`${FASE[t.fase]}, ${diaNombre(t.inicio)} de ${hora(t.inicio)} a ${hora(t.fin)}, ${horas(t.efectivas_min)}${av.length ? `. Aviso: ${av.map((x) => NOMBRE[x]).join(', ')}` : ''}.`)));
      li.style.left = `${((t.ini_min - t0) / (t1 - t0)) * 100}%`;
      li.style.width = `${((t.fin_min - t.ini_min) / (t1 - t0)) * 100}%`;
      ul.append(li);
    }
    return h('div', { class: 'gantt-fila' },
      h('div', { class: 'gantt-nombre' }, h('b', {}, p.persona), h('span', { class: 'gantt-puesto' }, p.tipo_empresa === 'proveedor' || p.tipo_empresa === 'promotora' ? p.empresa : TIPO_EMPRESA[p.tipo_empresa]),
        enPersona(p).map((x) => h('span', { class: 'aviso-tag' }, x))),
      ul);
  });
  return h('section', { class: 'm-bloque' },
    h('h2', {}, 'Cronograma por persona'),
    h('ul', { class: 'leyenda-linea', 'aria-label': 'Leyenda del cronograma' },
      M.FASES.map((f) => h('li', {}, h('span', { class: `muestra turno-muestra fase-${f}`, 'aria-hidden': 'true' }), FASE[f])),
      h('li', {}, h('span', { class: 'muestra turno-muestra fase-evento con-aviso', 'aria-hidden': 'true' }), '▲ Turno con aviso'),
      h('li', {}, h('span', { class: 'muestra m-muestra-noche', 'aria-hidden': 'true' }), `Horario nocturno (${M.REGLAS.nocturno_inicio}–${M.REGLAS.nocturno_fin})`)),
    h('div', { class: 'm-scroll', tabindex: '0', role: 'region', 'aria-label': 'Cronograma: desplázalo en horizontal si no cabe' },
      h('div', { class: 'gantt' }, cab, filas)),
    h('p', { class: 'nota' }, 'Cada barra es un turno, con sus horas efectivas (sin la pausa). Los turnos de noche del sábado acaban en la madrugada del domingo.'));
}

const ESTADO_AVISO = { por_revisar: 'Por revisar', revisado: 'Revisado con mi gestoría', no_aplica: 'No aplica por convenio' };
const ESTADO_CLASE = { por_revisar: 'est-detectado', revisado: 'est-confirmado', no_aplica: 'est-no_aplica' }; // mismas marcas que «Lo que supera la referencia»
const ACCION_AVISO = { revisado: 'Revisado con mi gestoría', no_aplica: 'No aplica por convenio', por_revisar: 'Reabrir' };
const ORDEN_ACCIONES = ['revisado', 'no_aplica', 'por_revisar'];
const idAviso = (a) => `cav-${M.claveAviso(a)}`;

function marcarAviso(a, nuevo, cuerpo) {
  if (nuevo === 'por_revisar') delete ui.avisos[M.claveAviso(a)]; else ui.avisos[M.claveAviso(a)] = nuevo;
  pintarCuadrilla(cuerpo, (r) => {
    const k = M.contarAvisos(r.avisos, ui.avisos);
    return nb(`Aviso de ${a.persona}: ${ESTADO_AVISO[nuevo].toLowerCase()}. Cuentan ${k.n} avisos, con ${euros(k.coste)} de coste afectado.`);
  }, `${idAviso(a)}-t`);
}

function filaAviso(a, reglas, cuerpo) {
  const e = M.estadoAviso(ui.avisos, a);
  const texto = textoAviso(a, reglas);
  return h('li', { class: `fila m-aviso m-aviso-${e}`, id: idAviso(a) },
    h('p', { class: 'fila-t', id: `${idAviso(a)}-t`, tabindex: '-1' }, h('span', { class: `estado ${ESTADO_CLASE[e]}` }, ESTADO_AVISO[e]), ' ', e === 'no_aplica' ? h('s', {}, texto) : texto),
    h('p', { class: 'fila-d' }, reglaAviso(a, reglas)),
    h('div', { class: 'acciones', role: 'group', 'aria-label': `Acciones del aviso de ${a.persona}` },
      ORDEN_ACCIONES.filter((x) => x !== e).map((x) => h('button', { type: 'button', class: `btn ${x === 'revisado' ? 'btn-pri' : 'btn-sec'}`, onclick: () => marcarAviso(a, x, cuerpo) }, ACCION_AVISO[x]))));
}

function avisosCUA(r, reglas, cuerpo) {
  const titulo = TITULO_AVISO(reglas);
  if (!ui.abiertos) ui.abiertos = new Set(ABIERTOS);
  const grupo = (tipo) => {
    const lista = r.avisos.filter((a) => a.tipo === tipo);
    if (!lista.length) return null;
    const k = M.contarAvisos(r.avisos, ui.avisos, [tipo]);
    const det = plegable(nb(`${titulo[tipo]} · ${k.n} ${plural(k.n, 'aviso', 'avisos')}${k.coste ? ` · ${euros(k.coste)}` : ''}${k.no_aplica ? ` · ${k.no_aplica} no ${plural(k.no_aplica, 'aplica', 'aplican')}` : ''}`), ui.abiertos.has(tipo),
      h('ul', { class: 'lista m-avisos' }, lista.map((a) => filaAviso(a, reglas, cuerpo))));
    det.addEventListener('toggle', () => { if (det.open) ui.abiertos.add(tipo); else ui.abiertos.delete(tipo); }); // el grupo sigue como lo dejó la persona al repintar
    return det;
  };
  return h('section', { class: 'm-bloque' },
    h('h2', {}, 'Avisos'),
    h('p', { class: 'nota' }, 'El coste de cada aviso es el de las horas o turnos a los que afecta, a la tarifa cargada. No es una sanción ni un sobrecoste seguro.'),
    h('p', { class: 'nota' }, 'Cada aviso empieza «Por revisar». «Revisado con mi gestoría» sigue contando, marcado; «No aplica por convenio» deja de contar en el número de avisos y en el coste afectado.'),
    h('h3', {}, `Límites superados (${nLimite(r)})`),
    AVISOS_LIMITE.map(grupo),
    h('h3', {}, `Para contar aparte (${nAparte(r)})`),
    AVISOS_APARTE.map(grupo));
}

function fasesCUA(r) {
  const fila = (nombre, f, personas) => [nombre, String(personas), horasCortas(f.ordinarias_min), horasCortas(f.exceso_min), horasCortas(f.nocturnas_min), euros(f.coste_base), euros(f.recargos), euros(f.coste)];
  return h('section', { class: 'm-bloque' },
    h('h2', {}, 'Horas y coste por fase'),
    tabla('', ['Fase', 'Personas', 'Horas ordinarias', nb(`Exceso sobre ${M.REGLAS.jornada_max_h} h`), 'De ellas, nocturnas', 'Coste a tarifa', 'Recargos (según convenio)', 'Coste'],
      M.FASES.map((f) => fila(FASE[f], r.por_fase[f], r.por_fase[f].personas)),
      fila('Total', r, r.personas)),
    h('p', { class: 'nota' }, 'Las horas nocturnas ya están dentro de las ordinarias o del exceso: se cuentan aparte solo para aplicarles su recargo.'),
    plegable('Ver horas y coste por persona', false,
      tabla('', ['Persona', 'Montaje', 'Evento', 'Desmontaje', 'Horas', 'Coste'], r.por_persona.map((p) => [
        p.persona,
        ...M.FASES.map((f) => (p.por_fase[f].efectivas_min ? horasCortas(p.por_fase[f].efectivas_min) : '—')),
        horasCortas(p.efectivas_min), euros(p.coste)]))));
}

function presupuestoCUA(r, lineas) {
  const filas = lineas.map((l) => {
    const real = r.por_linea[l.id] ? r.por_linea[l.id].coste : 0;
    return [l.descripcion, euros(l.importe), euros(real), eurosSigno(real - l.importe)];
  });
  return h('section', { class: 'm-bloque' },
    h('h2', {}, 'Frente a la partida de personal del plan'),
    tabla('m-tabla-media', ['Línea del plan', 'Presupuestado', 'Real', 'Diferencia'], filas,
      ['Total', euros(r.presupuesto), euros(r.coste), eurosSigno(r.desviacion)]),
    h('p', { class: 'nota' }, 'Real = horas de los turnos × tarifa por hora, más recargos. Presupuestado = importe de esas líneas en el plan del siguiente evento.'));
}
