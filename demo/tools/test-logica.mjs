// Pruebas de modulos-logica.js con node:assert. Ejecutar: node test-logica.mjs
// Las pruebas «con los datos de la demo» usan demo-ref/ (copia de lectura de data.js y logica.js de la demo).
import assert from 'node:assert/strict';
import * as M from '../modulos-logica.js';
import mod from '../modulos-data.js';
import data from '../data.js';
import * as L from '../logica.js';

let ok = 0;
const fallos = [];
function prueba(nombre, fn) {
  try { fn(); ok += 1; console.log(`  ✓ ${nombre}`); }
  catch (e) { fallos.push(nombre); console.log(`  ✗ ${nombre}\n      ${String(e.message).split('\n').join('\n      ')}`); }
}
const grupo = (t) => console.log(`\n${t}`);

// ── datos mínimos de prueba ──
const ARTISTAS = { id: 'A', descripcion: 'Artistas', importe: 3800000,
  hitos: [{ fecha: '2027-02-15', pct: 50 }, { fecha: '2027-07-17', pct: 50 }],
  cancelacion: [{ hasta_fecha: '2027-02-15', pct_perdido: 0 }, { hasta_fecha: '2027-06-17', pct_perdido: 50 }] };
const TECNICA = { id: 'T', descripcion: 'Técnica', importe: 2150000,
  hitos: [{ fecha: '2027-04-05', pct: 50 }, { fecha: '2027-07-24', pct: 50 }],
  cancelacion: [{ hasta_fecha: '2027-07-02', pct_perdido: 50 }, { hasta_fecha: '2027-04-05', pct_perdido: 0 }] }; // desordenada a propósito
const SIN_TABLA = { id: 'S', descripcion: 'Sin condiciones', importe: 100000, hitos: [], cancelacion: [] };
const PARTIDAS = [ARTISTAS, TECNICA, SIN_TABLA];
const FIJOS = [
  { linea: 'V2', importe: 2500000, confirmado_el: '2027-02-08', no_devolver_pct: 20, no_devolver_desde: '2027-06-01' },
  { linea: 'V3', importe: 1500000, confirmado_el: '2027-03-15', no_devolver_pct: 0, no_devolver_desde: null },
];
const VENTAS = [{ fecha: '2027-03-01', acumulado: 100 }, { fecha: '2027-03-08', acumulado: 160 }, { fecha: '2027-03-15', acumulado: 205 },
  { fecha: '2027-03-22', acumulado: 250 }, { fecha: '2027-03-29', acumulado: 290 }];
const turno = (o) => ({ id: 'X1', persona: 'Ana P.', puesto: 'técnica', empresa: 'Proveedor Demo', tipo_empresa: 'proveedor', linea: 'L12',
  fase: 'evento', inicio: '2027-07-14T09:00', fin: '2027-07-14T17:00', pausa_min: 30, tarifa_hora: 20, avisado_el: '2027-07-01', ...o });
const tipos = (avisos) => avisos.map((a) => a.tipo);

grupo('Fechas y utilidades');
prueba('c: euros a céntimos sin error de coma flotante', () => { assert.equal(M.c(9.22), 922); assert.equal(M.c(15.5), 1550); assert.equal(M.c(1.005 * 1000), 100500); });
prueba('diasEntre y sumaDias cruzan mes y año', () => {
  assert.equal(M.diasEntre('2027-03-29', '2027-07-17'), 110);
  assert.equal(M.diasEntre('2027-07-17', '2027-03-29'), -110);
  assert.equal(M.sumaDias('2027-02-28', 1), '2027-03-01');
  assert.equal(M.sumaDias('2027-01-01', -1), '2026-12-31');
  assert.equal(M.sumaDias('2028-02-28', 1), '2028-02-29'); // bisiesto
});
prueba('diaSemana: el 17/07/2027 es sábado y el 18, domingo', () => { assert.equal(M.diaSemana('2027-07-17'), 6); assert.equal(M.diaSemana('2027-07-18'), 0); });
prueba('semanasRestantes: 110 días = 15,71 semanas; el día del evento, 0', () => {
  assert.ok(Math.abs(M.semanasRestantes('2027-03-29', '2027-07-17') - 110 / 7) < 1e-12);
  assert.equal(M.semanasRestantes('2027-07-17', '2027-07-17'), 0);
});
prueba('lunesDe: lunes de la semana (un domingo pertenece a la semana que empezó el lunes anterior)', () => {
  assert.equal(M.lunesDe('2027-07-18'), '2027-07-12');
  assert.equal(M.lunesDe('2027-07-12'), '2027-07-12');
  assert.equal(M.lunesDe('2027-07-19'), '2027-07-19');
});

grupo('Módulo 1 · cancelación y pagos');
prueba('pctPerdido: antes de la firma, 0 %', () => assert.equal(M.pctPerdido(ARTISTAS.cancelacion, '2027-02-14'), 0));
prueba('pctPerdido: el mismo día del umbral ya manda el tramo siguiente (firma → 50 %)', () => assert.equal(M.pctPerdido(ARTISTAS.cancelacion, '2027-02-15'), 50));
prueba('pctPerdido: víspera del segundo umbral, todavía 50 %', () => assert.equal(M.pctPerdido(ARTISTAS.cancelacion, '2027-06-16'), 50));
prueba('pctPerdido: desde 30 días antes del evento, 100 %', () => { assert.equal(M.pctPerdido(ARTISTAS.cancelacion, '2027-06-17'), 100); assert.equal(M.pctPerdido(ARTISTAS.cancelacion, '2027-07-17'), 100); });
prueba('pctPerdido: acepta tramos desordenados', () => { assert.equal(M.pctPerdido(TECNICA.cancelacion, '2027-04-04'), 0); assert.equal(M.pctPerdido(TECNICA.cancelacion, '2027-07-01'), 50); assert.equal(M.pctPerdido(TECNICA.cancelacion, '2027-07-02'), 100); });
prueba('pctPerdido: sin tabla de cancelación no compromete nada', () => { assert.equal(M.pctPerdido([], '2027-07-01'), 0); assert.equal(M.pctPerdido(undefined, '2027-07-01'), 0); });
prueba('pctPagado: el hito cuenta desde su fecha, incluida', () => {
  assert.equal(M.pctPagado(ARTISTAS.hitos, '2027-02-14'), 0);
  assert.equal(M.pctPagado(ARTISTAS.hitos, '2027-02-15'), 50);
  assert.equal(M.pctPagado(ARTISTAS.hitos, '2027-07-17'), 100);
  assert.equal(M.pctPagado(undefined, '2027-07-17'), 0);
});
prueba('perdidoPartida y pagadoPartida en céntimos', () => { assert.equal(M.perdidoPartida(ARTISTAS, '2027-03-01'), 1900000); assert.equal(M.pagadoPartida(TECNICA, '2027-04-05'), 1075000); });
prueba('comprometidoNoRecuperable: suma por partida y sube en cada umbral', () => {
  assert.equal(M.comprometidoNoRecuperable(PARTIDAS, '2027-02-14'), 0);
  assert.equal(M.comprometidoNoRecuperable(PARTIDAS, '2027-02-15'), 1900000);
  assert.equal(M.comprometidoNoRecuperable(PARTIDAS, '2027-04-05'), 1900000 + 1075000);
  assert.equal(M.comprometidoNoRecuperable(PARTIDAS, '2027-06-17'), 3800000 + 1075000);
  assert.equal(M.comprometidoNoRecuperable(PARTIDAS, '2027-07-02'), 3800000 + 2150000);
});
prueba('pagado: suma de hitos vencidos', () => { assert.equal(M.pagado(PARTIDAS, '2027-04-04'), 1900000); assert.equal(M.pagado(PARTIDAS, '2027-07-24'), 5950000); });
prueba('proximoHito: el siguiente posterior a hoy; null si no queda ninguno', () => {
  assert.deepEqual(M.proximoHito(ARTISTAS, '2027-02-15'), { fecha: '2027-07-17', pct: 50, concepto: null, importe: 1900000 });
  assert.equal(M.proximoHito(ARTISTAS, '2027-07-17'), null);
  assert.equal(M.proximoHito(SIN_TABLA, '2027-01-01'), null);
});
prueba('proximoCambioPartida: siguiente fecha en la que cambia el % perdido', () => {
  assert.deepEqual(M.proximoCambioPartida(ARTISTAS, '2027-03-01'), { fecha: '2027-06-17', pct_perdido: 100, sube: 1900000 });
  assert.equal(M.proximoCambioPartida(ARTISTAS, '2027-06-17'), null);
  assert.equal(M.proximoCambioPartida(SIN_TABLA, '2027-03-01'), null);
});
prueba('fechasDeSalto: umbrales únicos y ordenados', () => assert.deepEqual(M.fechasDeSalto(PARTIDAS), ['2027-02-15', '2027-04-05', '2027-06-17', '2027-07-02']));
prueba('proximoSalto: fecha, importe y partidas que lo causan', () => {
  const s = M.proximoSalto(PARTIDAS, '2027-03-29');
  assert.equal(s.fecha, '2027-04-05'); assert.equal(s.sube, 1075000); assert.equal(s.total, 2975000);
  assert.deepEqual(s.partidas, [{ id: 'T', descripcion: 'Técnica', sube: 1075000 }]);
});
prueba('proximoSalto: el salto de hoy ya no cuenta; tras el último no hay más', () => {
  assert.equal(M.proximoSalto(PARTIDAS, '2027-04-05').fecha, '2027-06-17');
  assert.equal(M.proximoSalto(PARTIDAS, '2027-07-02'), null);
});

grupo('Módulo 1 · ingresos, equilibrio y ritmo');
prueba('fijosTotal, fijosConfirmados (por fecha de firma o concesión)', () => {
  assert.equal(M.fijosTotal(FIJOS), 4000000);
  assert.equal(M.fijosConfirmados(FIJOS, '2027-02-07'), 0);
  assert.equal(M.fijosConfirmados(FIJOS, '2027-02-08'), 2500000);
  assert.equal(M.fijosConfirmados(FIJOS, '2027-03-15'), 4000000);
});
prueba('fijosRetenidos: solo lo que no hay que devolver, y solo desde su fecha', () => {
  assert.equal(M.fijosRetenidos(FIJOS, '2027-05-31'), 0);
  assert.equal(M.fijosRetenidos(FIJOS, '2027-06-01'), 500000);
});
prueba('entradasVendidas: último corte hasta la fecha; 0 antes del primero', () => {
  assert.equal(M.entradasVendidas(VENTAS, '2027-02-28'), 0);
  assert.equal(M.entradasVendidas(VENTAS, '2027-03-01'), 100);
  assert.equal(M.entradasVendidas(VENTAS, '2027-03-20'), 205);
  assert.equal(M.entradasVendidas(VENTAS, '2027-12-31'), 290);
  assert.equal(M.entradasVendidas([...VENTAS].reverse(), '2027-03-20'), 205); // el orden de la lista no importa
});
prueba('entradasEquilibrio: división exacta no suma una entrada de más', () => {
  assert.equal(M.entradasEquilibrio({ costes: 10000000, fijos: 4000000, precio_neto: 2500, barra_por_asistente: 500 }), 2000);
});
prueba('entradasEquilibrio: un céntimo más de coste obliga a una entrada más', () => {
  assert.equal(M.entradasEquilibrio({ costes: 10000001, fijos: 4000000, precio_neto: 2500, barra_por_asistente: 500 }), 2001);
});
prueba('entradasEquilibrio: 0 si los fijos ya cubren los costes; null si la entrada no deja nada', () => {
  assert.equal(M.entradasEquilibrio({ costes: 3000000, fijos: 4000000, precio_neto: 2500 }), 0);
  assert.equal(M.entradasEquilibrio({ costes: 5000000, fijos: 4000000, precio_neto: 0, barra_por_asistente: 0 }), null);
});
prueba('entradasEquilibrio: sin barra por asistente', () => assert.equal(M.entradasEquilibrio({ costes: 10227100, fijos: 4000000, precio_neto: 2500 }), 2491));
prueba('ritmoReciente: media de las últimas 3 semanas', () => {
  assert.ok(Math.abs(M.ritmoReciente(VENTAS, '2027-03-29') - (290 - 160) / 3) < 1e-12);
  assert.equal(M.ritmoReciente(VENTAS, '2027-03-29', 1), 40);
  assert.equal(M.ritmoReciente(VENTAS, '2027-02-01'), 0);
});
prueba('ritmoNecesario: faltan / semanas; 0 si ya se llegó; null sin tiempo', () => {
  assert.equal(M.ritmoNecesario(1500, 15), 100);
  assert.equal(M.ritmoNecesario(0, 15), 0);
  assert.equal(M.ritmoNecesario(-20, 15), 0);
  assert.equal(M.ritmoNecesario(10, 0), null);
});

grupo('Módulo 1 · curva, proyección y decisión');
prueba('pctCurva: puntos exactos, interpolación y extremos', () => {
  assert.equal(M.pctCurva(M.CURVA_REFERENCIA, 4), 54);
  assert.equal(M.pctCurva(M.CURVA_REFERENCIA, 0), 100);
  assert.equal(M.pctCurva(M.CURVA_REFERENCIA, -1), 100);
  assert.equal(M.pctCurva(M.CURVA_REFERENCIA, 30), 0);
  assert.equal(M.pctCurva(M.CURVA_REFERENCIA, 5), 50); // entre 6 → 46 y 4 → 54
  assert.equal(M.pctCurva(M.CURVA_REFERENCIA, 0.5), 91);
});
prueba('pctCurva: curva propia y desordenada', () => {
  const curva = [{ semanas_restantes: 0, pct_acumulado: 100 }, { semanas_restantes: 10, pct_acumulado: 20 }];
  assert.equal(M.pctCurva(curva, 5), 60);
});
prueba('curva por defecto: el último mes concentra el 46 % de la venta', () => assert.equal(M.pctUltimasSemanas(M.CURVA_REFERENCIA), 46));
prueba('la curva por defecto es creciente y termina en el 100 %', () => {
  const pts = [...M.CURVA_REFERENCIA].sort((a, b) => b.semanas_restantes - a.semanas_restantes);
  for (let i = 1; i < pts.length; i += 1) assert.ok(pts[i].pct_acumulado > pts[i - 1].pct_acumulado);
  assert.equal(pts[pts.length - 1].pct_acumulado, 100);
});
prueba('proyeccionVenta: tres escenarios sobre lo que falta por vender', () => {
  const p = M.proyeccionVenta({ vendidas: 540, semanas: 4 }); // 54 % vendido → referencia 1.000; faltan 460
  assert.equal(p.pct_curva, 54); assert.equal(p.referencia, 1000);
  assert.deepEqual(p.entradas, { bajo: 839, medio: 1000, alto: 1161 });
});
prueba('proyeccionVenta: el aforo es el tope', () => {
  const p = M.proyeccionVenta({ vendidas: 1800, semanas: 4, aforo: 3500 });
  assert.deepEqual(p.entradas, { bajo: 2797, medio: 3333, alto: 3500 });
});
prueba('proyeccionVenta: sin venta o demasiado pronto, null; el día del evento, lo vendido', () => {
  assert.equal(M.proyeccionVenta({ vendidas: 0, semanas: 10 }), null);
  assert.equal(M.proyeccionVenta({ vendidas: 50, semanas: 25 }), null);
  assert.deepEqual(M.proyeccionVenta({ vendidas: 1900, semanas: 0 }).entradas, { bajo: 1900, medio: 1900, alto: 1900 });
});
prueba('proyeccionVenta: escenarios y curva configurables', () => {
  const curva = [{ semanas_restantes: 10, pct_acumulado: 0 }, { semanas_restantes: 0, pct_acumulado: 100 }];
  assert.deepEqual(M.proyeccionVenta({ vendidas: 500, semanas: 5, curva, escenarios: { pesimista: 0.5, optimista: 2 } }).entradas, { pesimista: 750, optimista: 1500 });
});
prueba('resultadoPrevisto: fijos + entradas × (precio + barra) − costes', () => {
  assert.equal(M.resultadoPrevisto({ entradas: 2000, costes: 10000000, fijos: 4000000, precio_neto: 2500, barra_por_asistente: 500 }), 0);
  assert.equal(M.resultadoPrevisto({ entradas: 1000, costes: 10000000, fijos: 4000000, precio_neto: 2500, barra_por_asistente: 500 }), -3000000);
});
prueba('ingresosAsegurados: fijos confirmados + entradas vendidas a precio neto (sin barra)', () => {
  const m = { fijos: FIJOS, ventas: VENTAS, precio_neto: 2500 };
  assert.equal(M.ingresosAsegurados(m, '2027-02-01'), 0);
  assert.equal(M.ingresosAsegurados(m, '2027-03-01'), 2500000 + 100 * 2500);
  assert.equal(M.ingresosAsegurados(m, '2027-03-29'), 4000000 + 290 * 2500);
});
prueba('perdidaSiCancela: comprometido menos fijos que no hay que devolver', () => {
  assert.equal(M.perdidaSiCancela({ partidas: PARTIDAS, fijos: FIJOS }, '2027-05-31'), 2975000);
  assert.equal(M.perdidaSiCancela({ partidas: PARTIDAS, fijos: FIJOS }, '2027-06-01'), 2975000 - 500000);
});
prueba('fechaLimiteDecision: víspera del primer salto que supera la pérdida del escenario bajo', () => {
  const lim = M.fechaLimiteDecision({ partidas: PARTIDAS, fijos: FIJOS, perdida_bajo: 2400000 });
  assert.deepEqual(lim, { fecha: '2027-04-04', salto: '2027-04-05', perdida_antes: 1900000, perdida_despues: 2975000 });
});
prueba('fechaLimiteDecision: si la pérdida baja es exactamente lo comprometido, aún no se supera (estricto)', () => {
  assert.equal(M.fechaLimiteDecision({ partidas: PARTIDAS, fijos: FIJOS, perdida_bajo: 1900000 }).salto, '2027-04-05');
  assert.equal(M.fechaLimiteDecision({ partidas: PARTIDAS, fijos: FIJOS, perdida_bajo: 1899999 }).salto, '2027-02-15');
});
prueba('fechaLimiteDecision: si el escenario bajo no pierde, el límite es la víspera de la primera firma', () => {
  assert.equal(M.fechaLimiteDecision({ partidas: PARTIDAS, fijos: FIJOS, perdida_bajo: 0 }).fecha, '2027-02-14');
});
prueba('fechaLimiteDecision: null si cancelar nunca llega a costar más', () => {
  assert.equal(M.fechaLimiteDecision({ partidas: PARTIDAS, fijos: FIJOS, perdida_bajo: 99999999 }), null);
});

grupo('Módulo 1 · con los datos de la demo (plan 2027, hoy 29/03/2027)');
const pl = L.plan(data, L.estadosIniciales(data), data.plan.colchon_pct);
const modelo = M.modeloDesdeDatos(mod, pl.lineas);
prueba('modeloDesdeDatos: 19 partidas del plan (102.271 €), todas con condiciones; euros → céntimos', () => {
  assert.equal(modelo.partidas.length, 19);
  assert.equal(modelo.partidas.reduce((s, p) => s + p.importe, 0), 10227100);
  assert.ok(modelo.partidas.every((p) => !p.sin_condiciones));
  assert.equal(modelo.precio_neto, 2500); assert.equal(modelo.barra_por_asistente, 922);
  assert.equal(M.fijosTotal(modelo.fijos), 4000000);
});
prueba('modeloDesdeDatos: una línea sin datos de pago queda marcada y no compromete', () => {
  const m = M.modeloDesdeDatos(mod, [{ id: 'L99', descripcion: 'Nueva', importe: 50000 }]);
  assert.equal(m.partidas[0].sin_condiciones, true);
  assert.equal(M.comprometidoNoRecuperable(m.partidas, '2027-07-17'), 0);
});
prueba('los hitos de pago de cada partida suman el 100 % y las tablas de cancelación no bajan', () => {
  for (const [id, p] of Object.entries(mod.pagos)) {
    assert.equal(p.hitos.reduce((s, h) => s + h.pct, 0), 100, `hitos de ${id}`);
    const t = [...p.cancelacion].sort((a, b) => (a.hasta_fecha < b.hasta_fecha ? -1 : 1));
    for (let i = 1; i < t.length; i += 1) assert.ok(t[i].pct_perdido >= t[i - 1].pct_perdido, `cancelación de ${id}`);
  }
  assert.deepEqual(Object.keys(mod.pagos).sort(), data.lineas_compra.map((l) => l.id).sort());
});
const e = M.estadoPuntoNoRetorno(modelo, mod.edicion.hoy);
prueba('estado: 110 días, costes 102.271 €, equilibrio 1.820 entradas, vendidas 290, faltan 1.530', () => {
  assert.equal(e.dias_restantes, 110); assert.equal(e.costes, 10227100);
  assert.equal(e.equilibrio, 1820); assert.equal(e.vendidas, 290); assert.equal(e.faltan, 1530);
});
prueba('estado: comprometido 20.260 €, pagado 19.714 €, pérdida si se cancela hoy 20.260 €', () => {
  assert.equal(e.comprometido, 2026000); assert.equal(e.pagado, 1971400);
  assert.equal(e.fijos_retenidos, 0); assert.equal(e.perdida_cancelar, 2026000);
});
prueba('estado: ritmo necesario 97,4 por semana frente a 43,3 de las últimas tres', () => {
  assert.ok(Math.abs(e.ritmo_necesario - 1530 / (110 / 7)) < 1e-9);
  assert.ok(Math.abs(e.ritmo_reciente - 130 / 3) < 1e-9);
});
prueba('estado: escenarios bajo 1.109, medio 1.550 y alto 1.990 entradas, con su resultado', () => {
  const s = e.proyeccion.escenarios;
  assert.deepEqual([s.bajo.entradas, s.medio.entradas, s.alto.entradas], [1109, 1550, 1990]);
  assert.deepEqual([s.bajo.resultado, s.medio.resultado, s.alto.resultado], [-2432102, -923000, 582680]);
  assert.equal(e.perdida_bajo, 2432102);
});
prueba('estado: próximo salto el 05/04 (+10.750 €) y fecha límite el 04/04, todavía por llegar', () => {
  assert.equal(e.proximo_salto.fecha, '2027-04-05'); assert.equal(e.proximo_salto.sube, 1075000);
  assert.equal(e.proximo_salto.partidas[0].id, 'L02');
  assert.equal(e.limite.fecha, '2027-04-04'); assert.equal(e.limite.pasada, false);
  assert.equal(e.limite.perdida_despues, 3101000);
});
prueba('estado: una semana después el límite ya está pasado; antes de vender no hay proyección ni límite', () => {
  assert.equal(M.estadoPuntoNoRetorno(modelo, '2027-04-05').limite.pasada, true);
  const antes = M.estadoPuntoNoRetorno(modelo, '2027-02-01');
  assert.equal(antes.proyeccion, null); assert.equal(antes.limite, null); assert.equal(antes.comprometido, 0);
});
prueba('estado: el día del evento todo el coste está comprometido', () => {
  const fin = M.estadoPuntoNoRetorno(modelo, mod.edicion.fecha);
  assert.equal(fin.comprometido, fin.costes); assert.equal(fin.proximo_salto, null); assert.equal(fin.ritmo_necesario, null);
});
prueba('estado: por partida, lo perdido hoy suma el comprometido', () => {
  assert.equal(e.partidas.reduce((s, p) => s + p.perdido, 0), e.comprometido);
  const l01 = e.partidas.find((p) => p.id === 'L01');
  assert.equal(l01.pct_perdido, 50); assert.equal(l01.proximo_hito.fecha, '2027-07-17'); assert.equal(l01.proximo_cambio.fecha, '2027-06-17');
});
prueba('seriesPuntoNoRetorno: la escalera no baja y acaba en el total; lo asegurado llega solo hasta hoy', () => {
  const s = M.seriesPuntoNoRetorno(modelo, mod.edicion.hoy_min, mod.edicion.fecha, mod.edicion.hoy);
  for (let i = 1; i < s.escalera.length; i += 1) assert.ok(s.escalera[i].valor > s.escalera[i - 1].valor);
  assert.equal(s.escalera[0].valor, 0);
  assert.equal(s.escalera[s.escalera.length - 1].valor, 10227100);
  const ult = s.asegurado[s.asegurado.length - 1];
  assert.equal(ult.fecha, '2027-03-29'); assert.equal(ult.valor, 4000000 + 290 * 2500);
  assert.ok(s.asegurado.every((p) => p.fecha <= '2027-03-29'));
});

grupo('Módulo 2 · horas de un turno');
prueba('minutos: hora de reloj, sin zona', () => { assert.equal(M.minutos('2027-07-18T00:00') - M.minutos('2027-07-17T22:30'), 90); assert.equal(M.minutos('2027-07-17') % 1440, 0); });
prueba('minutosNocturnos: turno de día, 0', () => assert.equal(M.minutosNocturnos(M.minutos('2027-07-14T06:00'), M.minutos('2027-07-14T22:00')), 0));
prueba('minutosNocturnos: turno que cruza la medianoche (20:00–03:00 → 5 h)', () => assert.equal(M.minutosNocturnos(M.minutos('2027-07-17T20:00'), M.minutos('2027-07-18T03:00')), 300));
prueba('minutosNocturnos: madrugada (03:30–10:30 → 2 h 30) y noche entera (21:00–07:00 → 8 h)', () => {
  assert.equal(M.minutosNocturnos(M.minutos('2027-07-18T03:30'), M.minutos('2027-07-18T10:30')), 150);
  assert.equal(M.minutosNocturnos(M.minutos('2027-07-17T21:00'), M.minutos('2027-07-18T07:00')), 480);
});
prueba('minutosNocturnos: franja nocturna configurable (23:00–05:00)', () => {
  const r = { ...M.REGLAS, nocturno_inicio: '23:00', nocturno_fin: '05:00' };
  assert.equal(M.minutosNocturnos(M.minutos('2027-07-17T20:00'), M.minutos('2027-07-18T06:00'), r), 360);
});
prueba('minutosFestivos: sábado 20:00 a domingo 03:00 → 3 h en domingo', () => {
  assert.deepEqual(M.minutosFestivos(M.minutos('2027-07-17T20:00'), M.minutos('2027-07-18T03:00')), { min: 180, dias: ['2027-07-18'] });
});
prueba('minutosFestivos: acabar a las 00:00 del domingo no cuenta como domingo; festivo configurable', () => {
  assert.deepEqual(M.minutosFestivos(M.minutos('2027-07-17T15:00'), M.minutos('2027-07-18T00:00')), { min: 0, dias: [] });
  const r = { ...M.REGLAS, festivos: ['2027-07-16'] };
  assert.deepEqual(M.minutosFestivos(M.minutos('2027-07-16T08:00'), M.minutos('2027-07-16T12:00'), r), { min: 240, dias: ['2027-07-16'] });
});
prueba('analizarTurno: turno que cruza la medianoche (sáb 15:00 – dom 03:00, 45 min de pausa)', () => {
  const t = M.analizarTurno(turno({ inicio: '2027-07-17T15:00', fin: '2027-07-18T03:00', pausa_min: 45, tarifa_hora: 32.5 }));
  assert.equal(t.bruto_min, 720); assert.equal(t.efectivas_min, 675); assert.equal(t.ordinarias_min, 540); assert.equal(t.exceso_min, 135);
  assert.equal(t.nocturnas_min, 300); assert.equal(t.festivo_min, 180); assert.deepEqual(t.festivo_dias, ['2027-07-18']);
  assert.equal(t.coste, Math.round(675 * 3250 / 60)); assert.equal(t.coste, 36563);
});
prueba('analizarTurno: pausa ausente (sin el campo) cuenta como 0 minutos', () => {
  const sin = { ...turno({}) }; delete sin.pausa_min;
  const t = M.analizarTurno(sin);
  assert.equal(t.pausa_min, 0); assert.equal(t.efectivas_min, 480); assert.equal(t.coste, 16000);
});
prueba('analizarTurno: exactamente 9 h efectivas no generan exceso; 9 h 1 min, sí', () => {
  assert.equal(M.analizarTurno(turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T17:30', pausa_min: 30 })).exceso_min, 0);
  assert.equal(M.analizarTurno(turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T17:31', pausa_min: 30 })).exceso_min, 1);
});
prueba('analizarTurno: recargos configurables (exceso 75 %, nocturnidad 25 %)', () => {
  const r = { ...M.REGLAS, recargo_exceso_pct: 75, recargo_nocturno_pct: 25 };
  const t = M.analizarTurno(turno({ inicio: '2027-07-14T14:00', fin: '2027-07-15T02:00', pausa_min: 60, tarifa_hora: 20 }), r);
  assert.equal(t.efectivas_min, 660); assert.equal(t.exceso_min, 120); assert.equal(t.nocturnas_min, 240);
  assert.equal(t.coste_base, 22000); assert.equal(t.recargo_exceso, 3000); assert.equal(t.recargo_nocturno, 2000); assert.equal(t.coste, 27000);
});
prueba('analizarTurno: por defecto los recargos son 0 %', () => {
  const t = M.analizarTurno(turno({ inicio: '2027-07-14T14:00', fin: '2027-07-15T02:00', pausa_min: 60 }));
  assert.equal(t.recargo_exceso + t.recargo_nocturno, 0); assert.equal(t.coste, t.coste_base);
});

grupo('Módulo 2 · reglas de aviso');
prueba('turno normal entre semana: ningún aviso', () => assert.deepEqual(M.avisosCuadrilla([turno({})]), []));
prueba('jornada: más de 9 h efectivas avisa; exactamente 9 h, no', () => {
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T17:30', pausa_min: 30 })])), []);
  const a = M.avisosCuadrilla([turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T19:00', pausa_min: 60 })]);
  assert.deepEqual(tipos(a), ['jornada']); assert.equal(a[0].datos.exceso_min, 60); assert.equal(a[0].coste, 2000);
});
prueba('descanso: exactamente 12 h entre turnos no avisa', () => {
  const a = M.avisosCuadrilla([turno({ id: 'X1', inicio: '2027-07-13T12:00', fin: '2027-07-13T20:00' }), turno({ id: 'X2', inicio: '2027-07-14T08:00', fin: '2027-07-14T16:00' })]);
  assert.deepEqual(tipos(a), []);
});
prueba('descanso: 11 h 59 min avisa, con lo que falta y su coste', () => {
  const a = M.avisosCuadrilla([turno({ id: 'X1', inicio: '2027-07-13T12:00', fin: '2027-07-13T20:01' }), turno({ id: 'X2', inicio: '2027-07-14T08:00', fin: '2027-07-14T16:00' })]);
  assert.deepEqual(tipos(a), ['descanso']); assert.equal(a[0].datos.descanso_min, 719); assert.equal(a[0].datos.falta_min, 1);
  assert.deepEqual(a[0].turnos, ['X1', 'X2']);
});
prueba('descanso: solo entre turnos de la MISMA persona, y aunque lleguen desordenados', () => {
  const t1 = turno({ id: 'X1', inicio: '2027-07-13T14:00', fin: '2027-07-13T22:00' });
  const t2 = turno({ id: 'X2', inicio: '2027-07-14T06:00', fin: '2027-07-14T14:00' });
  assert.deepEqual(tipos(M.avisosCuadrilla([t1, { ...t2, persona: 'Otra P.' }])), []);
  assert.deepEqual(tipos(M.avisosCuadrilla([t2, t1])), ['descanso']);
});
prueba('pausa: más de 6 h seguidas sin pausa (ausente) avisa; exactamente 6 h, no; con 15 min, tampoco', () => {
  const sin = turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T15:00' }); delete sin.pausa_min;
  const a = M.avisosCuadrilla([sin]);
  assert.deepEqual(tipos(a), ['pausa']); assert.equal(a[0].coste, null);
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T14:00', pausa_min: 0 })])), []);
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T15:00', pausa_min: 15 })])), []);
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ inicio: '2027-07-14T08:00', fin: '2027-07-14T15:00', pausa_min: 14 })])), ['pausa']);
});
prueba('nocturnas: se cuentan aparte, por persona', () => {
  const a = M.avisosCuadrilla([turno({ inicio: '2027-07-14T18:00', fin: '2027-07-15T01:00', pausa_min: 30 })]);
  assert.deepEqual(tipos(a), ['nocturnas']); assert.equal(a[0].datos.min, 180); assert.equal(a[0].coste, 6000);
});
prueba('festivo: turno en domingo', () => {
  const a = M.avisosCuadrilla([turno({ inicio: '2027-07-18T09:00', fin: '2027-07-18T17:00' })]);
  assert.deepEqual(tipos(a), ['festivo']); assert.equal(a[0].datos.min, 450); assert.deepEqual(a[0].datos.dias, ['2027-07-18']);
});
prueba('semana: más de 40 h en la semana avisa; exactamente 40 h, no', () => {
  const dia = (n, fin) => turno({ id: `S${n}`, inicio: `2027-07-${12 + n}T08:00`, fin: `2027-07-${12 + n}T${fin}`, pausa_min: 60 });
  const cuarenta = [0, 1, 2, 3, 4].map((n) => dia(n, '17:00')); // 5 × 8 h
  assert.deepEqual(tipos(M.avisosCuadrilla(cuarenta)), []);
  const mas = [...cuarenta.slice(0, 4), dia(4, '17:30')]; // 40 h 30 min
  const a = M.avisosCuadrilla(mas);
  assert.deepEqual(tipos(a), ['semana']); assert.equal(a[0].datos.exceso_min, 30); assert.equal(a[0].datos.semana, '2027-07-12');
});
prueba('preaviso: 5 días justos no avisa; 4 días, sí; sin fecha de aviso, también', () => {
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ avisado_el: '2027-07-09' })])), []);
  const a = M.avisosCuadrilla([turno({ avisado_el: '2027-07-10' })]);
  assert.deepEqual(tipos(a), ['preaviso']); assert.equal(a[0].datos.dias, 4);
  const b = M.avisosCuadrilla([turno({ avisado_el: null })]);
  assert.deepEqual(tipos(b), ['preaviso']); assert.equal(b[0].datos.dias, null);
});
prueba('sin_empresa: no consta quién da de alta; un autónomo sin empresa no avisa', () => {
  const a = M.avisosCuadrilla([turno({ empresa: null, tipo_empresa: 'sin_identificar' })]);
  assert.deepEqual(tipos(a), ['sin_empresa']); assert.equal(a[0].coste, 15000);
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ empresa: null, tipo_empresa: 'autonomo' })])), []);
  assert.deepEqual(tipos(M.avisosCuadrilla([turno({ empresa: '', tipo_empresa: 'proveedor' })])), ['sin_empresa']);
});
prueba('las reglas son parámetros: con jornada máxima de 10 h y descanso de 8 h desaparecen los avisos', () => {
  const ts = [turno({ id: 'X1', inicio: '2027-07-13T08:00', fin: '2027-07-13T19:00', pausa_min: 60 }), turno({ id: 'X2', inicio: '2027-07-14T04:00', fin: '2027-07-14T06:00', pausa_min: 0 })];
  assert.deepEqual(tipos(M.avisosCuadrilla(ts)), ['jornada', 'descanso', 'nocturnas']);
  assert.deepEqual(tipos(M.avisosCuadrilla(ts, { ...M.REGLAS, jornada_max_h: 10, descanso_min_h: 8, nocturno_inicio: '23:00', nocturno_fin: '03:00' })), []);
});

grupo('Módulo 2 · con los datos de la demo (cuadrilla del 15 al 18/07/2027)');
const presupuesto = mod.cuadrilla.lineas_presupuesto.reduce((s, id) => s + pl.lineas.find((l) => l.id === id).importe, 0);
const r = M.resumenCuadrilla(mod.cuadrilla.turnos, M.REGLAS, presupuesto);
prueba('resumen: 16 personas, 46 turnos, 404 h 05 min', () => {
  assert.equal(r.personas, 16); assert.equal(r.turnos, 46); assert.equal(r.efectivas_min, 24245);
});
prueba('resumen: coste real 9.652,07 € frente a 9.208 € presupuestados (+444,07 €, +4,8 %)', () => {
  assert.equal(presupuesto, 920800); assert.equal(r.coste, 965207); assert.equal(r.desviacion, 44407); assert.equal(r.desviacion_pct, 4.8);
});
prueba('resumen: las fases, las líneas y las personas suman el total', () => {
  const suma = (lista, k) => lista.reduce((s, x) => s + x[k], 0);
  for (const k of ['coste', 'efectivas_min', 'exceso_min', 'nocturnas_min', 'turnos']) {
    assert.equal(suma(Object.values(r.por_fase), k), r[k], `fases · ${k}`);
    assert.equal(suma(Object.values(r.por_linea), k), r[k], `líneas · ${k}`);
    assert.equal(suma(r.por_persona, k), r[k], `personas · ${k}`);
  }
  assert.equal(r.ordinarias_min + r.exceso_min, r.efectivas_min);
});
prueba('resumen: cada persona lleva su número de turnos y el detalle de cada uno, en orden', () => {
  const sonido = r.por_persona.find((p) => p.persona === 'Técnico de sonido 1');
  assert.equal(sonido.turnos, 4); assert.deepEqual(sonido.detalle.map((t) => t.id), ['T01', 'T02', 'T03', 'T04']);
  assert.equal(sonido.efectivas_min, 2340); assert.equal(sonido.por_fase.montaje.efectivas_min, 1320);
  assert.equal(r.por_fase.evento.personas, 13);
});
prueba('resumen: sin presupuesto no hay desviación', () => {
  const s = M.resumenCuadrilla(mod.cuadrilla.turnos);
  assert.equal(s.presupuesto, null); assert.equal(s.desviacion, null); assert.equal(s.desviacion_pct, null);
});
prueba('resumen: los datos disparan todos los tipos de aviso', () => {
  for (const t of M.TIPOS_AVISO) assert.ok(r.avisos_por_tipo[t] > 0, `falta un aviso de tipo ${t}`);
  assert.deepEqual(r.avisos_por_tipo, { jornada: 14, descanso: 3, pausa: 1, nocturnas: 14, festivo: 16, semana: 2, preaviso: 2, sin_empresa: 2 });
});
prueba('caso Técnico de sonido 1: 14 h el viernes y entra el sábado con 8 h de descanso', () => {
  const d = r.avisos.find((a) => a.tipo === 'descanso' && a.persona === 'Técnico de sonido 1');
  assert.equal(d.datos.efectivas_anterior_min, 840); assert.equal(d.datos.descanso_min, 480); assert.deepEqual(d.turnos, ['T02', 'T03']);
});
prueba('casos límite en los datos: Electricista de guardia 1 y Coordinador de accesos 1 descansan 12 h justas (sin aviso) e Auxiliar de sala 3 hace 9 h justas (sin aviso)', () => {
  assert.equal(r.avisos.filter((a) => a.tipo === 'descanso' && ['Electricista de guardia 1', 'Coordinador de accesos 1'].includes(a.persona)).length, 0);
  assert.equal(r.avisos.filter((a) => a.tipo === 'jornada' && a.persona === 'Auxiliar de sala 3').length, 0);
});
prueba('con recargos del 75 % (exceso) y 25 % (nocturnidad) el coste sube y la base no cambia', () => {
  const s = M.resumenCuadrilla(mod.cuadrilla.turnos, { ...M.REGLAS, recargo_exceso_pct: 75, recargo_nocturno_pct: 25 }, presupuesto);
  assert.equal(s.coste_base, r.coste_base); assert.ok(s.recargos > 0); assert.equal(s.coste, s.coste_base + s.recargos);
  assert.equal(r.recargos, 0);
});

grupo('Módulo 2 · estado de cada aviso (por revisar · revisado con mi gestoría · no aplica por convenio)');
const LIMITE = ['descanso', 'pausa', 'semana', 'preaviso', 'sin_empresa', 'jornada'];
const APARTE = ['nocturnas', 'festivo'];
const aDescanso = r.avisos.find((a) => a.tipo === 'descanso' && a.persona === 'Técnico de sonido 1');
prueba('estado: sin marcar, todo está «por revisar» y cuenta (24 de límite y 30 aparte); las claves son únicas', () => {
  assert.equal(new Set(r.avisos.map(M.claveAviso)).size, r.avisos.length);
  assert.ok(r.avisos.every((a) => M.estadoAviso({}, a) === 'por_revisar'));
  const l = M.contarAvisos(r.avisos, {}, LIMITE); const a = M.contarAvisos(r.avisos, {}, APARTE);
  assert.equal(l.n, 24); assert.equal(a.n, 30); assert.equal(M.contarAvisos(r.avisos, {}).n, r.avisos.length);
  assert.equal(l.no_aplica + l.revisados + a.no_aplica + a.revisados, 0);
  assert.equal(M.hayAvisosMarcados({}), false);
});
prueba('estado: «No aplica por convenio» quita el aviso del número y del coste afectado, y solo ese', () => {
  const antes = M.contarAvisos(r.avisos, {}, LIMITE);
  const estados = { [M.claveAviso(aDescanso)]: 'no_aplica' };
  const despues = M.contarAvisos(r.avisos, estados, LIMITE);
  assert.equal(despues.n, antes.n - 1); assert.equal(despues.coste, antes.coste - aDescanso.coste); assert.equal(despues.no_aplica, 1);
  assert.deepEqual(M.contarAvisos(r.avisos, estados, APARTE), M.contarAvisos(r.avisos, {}, APARTE));
  assert.equal(M.avisosVigentes(r.avisos, estados).length, r.avisos.length - 1);
  assert.ok(!M.avisosVigentes(r.avisos, estados).includes(aDescanso));
  assert.equal(M.hayAvisosMarcados(estados), true);
});
prueba('estado: «Revisado con mi gestoría» sigue contando (mismo número y coste), marcado', () => {
  const estados = { [M.claveAviso(aDescanso)]: 'revisado' };
  const k = M.contarAvisos(r.avisos, estados, LIMITE);
  assert.equal(k.n, 24); assert.equal(k.coste, M.contarAvisos(r.avisos, {}, LIMITE).coste); assert.equal(k.revisados, 1); assert.equal(k.no_aplica, 0);
  assert.equal(M.avisosVigentes(r.avisos, estados).length, r.avisos.length);
});
prueba('estado: reabrir deja el aviso como al entrar; marcar todos «no aplica» deja 0 avisos y 0 €', () => {
  const todos = Object.fromEntries(r.avisos.map((a) => [M.claveAviso(a), 'no_aplica']));
  const k = M.contarAvisos(r.avisos, todos);
  assert.equal(k.n, 0); assert.equal(k.coste, 0); assert.equal(k.no_aplica, r.avisos.length);
  const reabierto = { ...todos, [M.claveAviso(aDescanso)]: 'por_revisar' };
  assert.equal(M.contarAvisos(r.avisos, reabierto).n, 1);
  assert.deepEqual(M.contarAvisos(r.avisos, {}), M.contarAvisos(r.avisos, { [M.claveAviso(aDescanso)]: 'por_revisar' }));
});
prueba('estado: marcar avisos no cambia el coste real de la cuadrilla (9.652,07 €) ni con recargos (10.833 €)', () => {
  const estados = Object.fromEntries(r.avisos.map((a) => [M.claveAviso(a), 'no_aplica']));
  assert.equal(M.contarAvisos(r.avisos, estados).n, 0);
  assert.equal(r.coste, 965207);
  const s = M.resumenCuadrilla(mod.cuadrilla.turnos, { ...M.REGLAS, recargo_exceso_pct: 75, recargo_nocturno_pct: 25 }, presupuesto);
  assert.equal(Math.round(s.coste / 100), 10833);
});

console.log(`\n${ok} pruebas correctas, ${fallos.length} con fallo.`);
if (fallos.length) { console.log(`Fallan: ${fallos.join(' | ')}`); process.exit(1); }
