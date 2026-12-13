// Lógica de los módulos «Punto de no retorno» y «Cuadrilla por fase».
// Módulo puro (sin DOM, sin red, sin imports), como logica.js: lo usan la página (modulos-presentacion.js) y las pruebas
// (test-logica.mjs). Los importes van en céntimos enteros; las fechas son texto ISO (AAAA-MM-DD), que se compara tal cual.
//
// Reglas del módulo 1 (punto de no retorno):
// - % perdido vigente de una partida = el del primer tramo cuya hasta_fecha es POSTERIOR al día de cancelación
//   («si cancelas antes de esa fecha»). El mismo día de hasta_fecha ya manda el tramo siguiente. Pasado el último
//   tramo se pierde el 100 %. Una partida sin tabla de cancelación no compromete nada (y se marca sin_condiciones).
// - Comprometido no recuperable(fecha) = Σ importe × % perdido vigente.
// - Entradas de equilibrio = ceil((costes − ingresos fijos) / (precio neto + barra por asistente)).
// - Proyección: venta final de referencia = vendidas / % que la curva dice que ya debería estar vendido;
//   cada escenario multiplica lo que falta por vender (referencia − vendidas) por su factor. Tope: el aforo.
// - Pérdida si se cancela = comprometido no recuperable − ingresos fijos que no hay que devolver.
// - Fecha límite de decisión = víspera del primer salto tras el cual cancelar cuesta más que la pérdida del escenario bajo.
//
// Reglas del módulo 2 (cuadrilla): ver REGLAS. Son avisos orientativos según la norma general, no asesoría laboral.

// ───────────────────────────── utilidades de fecha ─────────────────────────────
const DIA_MS = 86400000;
const nDia = (iso) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) / DIA_MS;
const isoDia = (n) => new Date(n * DIA_MS).toISOString().slice(0, 10);

export const c = (eur) => Math.round(eur * 100); // euros → céntimos (igual que logica.js)
export const diasEntre = (desde, hasta) => nDia(hasta) - nDia(desde);
export const sumaDias = (iso, n) => isoDia(nDia(iso) + n);
export const diaSemana = (iso) => new Date(nDia(iso) * DIA_MS).getUTCDay(); // 0 = domingo
export const semanasRestantes = (fecha, fechaEvento) => diasEntre(fecha, fechaEvento) / 7;

// ───────────────────────────── módulo 1 · parámetros editables ─────────────────────────────
// Curva de referencia: % de la venta final que suele estar vendido cuando faltan N semanas (se interpola entre puntos).
// Por defecto el último mes (4 semanas) concentra el 46 % de la venta: 100 − 54.
export const CURVA_REFERENCIA = [
  { semanas_restantes: 21, pct_acumulado: 0 },
  { semanas_restantes: 20, pct_acumulado: 6 },
  { semanas_restantes: 18, pct_acumulado: 12 },
  { semanas_restantes: 16, pct_acumulado: 18 },
  { semanas_restantes: 14, pct_acumulado: 23 },
  { semanas_restantes: 12, pct_acumulado: 28 },
  { semanas_restantes: 10, pct_acumulado: 33 },
  { semanas_restantes: 8, pct_acumulado: 39 },
  { semanas_restantes: 6, pct_acumulado: 46 },
  { semanas_restantes: 4, pct_acumulado: 54 },
  { semanas_restantes: 3, pct_acumulado: 61 },
  { semanas_restantes: 2, pct_acumulado: 70 },
  { semanas_restantes: 1, pct_acumulado: 82 },
  { semanas_restantes: 0, pct_acumulado: 100 },
];
// Factor que cada escenario aplica a lo que falta por vender según la curva.
export const ESCENARIOS = { bajo: 0.65, medio: 1, alto: 1.35 };
export const ORDEN_ESCENARIOS = ['bajo', 'medio', 'alto'];
export const SEMANAS_RITMO = 3; // ventana del «ritmo de las últimas semanas»

// ───────────────────────────── módulo 1 · costes ─────────────────────────────
export function pctPerdido(cancelacion, fecha) {
  if (!cancelacion || !cancelacion.length) return 0;
  const tramos = [...cancelacion].sort((a, b) => (a.hasta_fecha < b.hasta_fecha ? -1 : a.hasta_fecha > b.hasta_fecha ? 1 : 0));
  for (const t of tramos) if (fecha < t.hasta_fecha) return t.pct_perdido;
  return 100;
}

export function pctPagado(hitos, fecha) {
  return (hitos || []).reduce((s, h) => s + (h.fecha <= fecha ? h.pct : 0), 0);
}

const parte = (importe, pct) => Math.round(importe * pct / 100);

export const perdidoPartida = (p, fecha) => parte(p.importe, pctPerdido(p.cancelacion, fecha));
export const pagadoPartida = (p, fecha) => parte(p.importe, pctPagado(p.hitos, fecha));

export function comprometidoNoRecuperable(partidas, fecha) {
  return partidas.reduce((s, p) => s + perdidoPartida(p, fecha), 0);
}

export function pagado(partidas, fecha) {
  return partidas.reduce((s, p) => s + pagadoPartida(p, fecha), 0);
}

// Siguiente hito de pago de una partida (posterior a la fecha): { fecha, pct, concepto, importe } o null.
export function proximoHito(p, fecha) {
  const h = [...(p.hitos || [])].sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).find((x) => x.fecha > fecha);
  return h ? { fecha: h.fecha, pct: h.pct, concepto: h.concepto || null, importe: parte(p.importe, h.pct) } : null;
}

// Siguiente cambio del % perdido de una partida: { fecha, pct_perdido, sube } o null (ya está en el 100 % o no tiene tabla).
export function proximoCambioPartida(p, fecha) {
  if (!p.cancelacion || !p.cancelacion.length) return null;
  const ahora = pctPerdido(p.cancelacion, fecha);
  const fechas = [...new Set(p.cancelacion.map((t) => t.hasta_fecha))].sort().filter((f) => f > fecha);
  for (const f of fechas) {
    const pct = pctPerdido(p.cancelacion, f);
    if (pct !== ahora) return { fecha: f, pct_perdido: pct, sube: parte(p.importe, pct) - parte(p.importe, ahora) };
  }
  return null;
}

// Todas las fechas en las que puede cambiar el comprometido (umbrales de las tablas de cancelación), ordenadas.
export function fechasDeSalto(partidas) {
  return [...new Set(partidas.flatMap((p) => (p.cancelacion || []).map((t) => t.hasta_fecha)))].sort();
}

// Próximo salto: primera fecha posterior a `fecha` en la que el comprometido sube, cuánto y por qué partidas.
export function proximoSalto(partidas, fecha) {
  for (const f of fechasDeSalto(partidas).filter((x) => x > fecha)) {
    const vispera = sumaDias(f, -1);
    const antes = comprometidoNoRecuperable(partidas, vispera);
    const despues = comprometidoNoRecuperable(partidas, f);
    if (despues > antes) {
      const quien = partidas.map((p) => ({ id: p.id, descripcion: p.descripcion, sube: perdidoPartida(p, f) - perdidoPartida(p, vispera) }))
        .filter((x) => x.sube > 0).sort((a, b) => b.sube - a.sube);
      return { fecha: f, sube: despues - antes, total: despues, partidas: quien };
    }
  }
  return null;
}

// ───────────────────────────── módulo 1 · ingresos ─────────────────────────────
export function fijosTotal(fijos) {
  return fijos.reduce((s, f) => s + f.importe, 0);
}

// Ingresos fijos ya firmados o concedidos en la fecha.
export function fijosConfirmados(fijos, fecha) {
  return fijos.reduce((s, f) => s + (f.confirmado_el && f.confirmado_el <= fecha ? f.importe : 0), 0);
}

// Parte de los ingresos fijos que NO habría que devolver si se cancela en la fecha.
export function fijosRetenidos(fijos, fecha) {
  return fijos.reduce((s, f) => {
    const firme = f.confirmado_el && f.confirmado_el <= fecha;
    const retiene = f.no_devolver_pct > 0 && f.no_devolver_desde && f.no_devolver_desde <= fecha;
    return s + (firme && retiene ? parte(f.importe, f.no_devolver_pct) : 0);
  }, 0);
}

export function entradasVendidas(ventas, fecha) {
  let v = 0;
  let ultima = '';
  for (const x of ventas) if (x.fecha <= fecha && x.fecha >= ultima) { ultima = x.fecha; v = x.acumulado; }
  return v;
}

// Entradas necesarias para no perder dinero. Todo en céntimos; con división exacta no suma una de más.
export function entradasEquilibrio({ costes, fijos, precio_neto, barra_por_asistente = 0 }) {
  const porEntrada = precio_neto + barra_por_asistente;
  const falta = costes - fijos;
  if (falta <= 0) return 0;
  if (porEntrada <= 0) return null; // sin ingreso por entrada no hay equilibrio posible
  return Math.ceil(falta / porEntrada);
}

export function ritmoReciente(ventas, fecha, semanas = SEMANAS_RITMO) {
  return (entradasVendidas(ventas, fecha) - entradasVendidas(ventas, sumaDias(fecha, -7 * semanas))) / semanas;
}

// Entradas por semana que hacen falta para llegar al equilibrio. 0 si ya se llegó; null si no queda tiempo.
export function ritmoNecesario(faltan, semanas) {
  if (faltan <= 0) return 0;
  if (semanas <= 0) return null;
  return faltan / semanas;
}

// % de la venta final que la curva da por vendido cuando faltan `semanas` (interpolación lineal).
export function pctCurva(curva, semanas) {
  const pts = [...curva].sort((a, b) => b.semanas_restantes - a.semanas_restantes);
  if (semanas >= pts[0].semanas_restantes) return pts[0].pct_acumulado;
  const ultimo = pts[pts.length - 1];
  if (semanas <= ultimo.semanas_restantes) return ultimo.pct_acumulado;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i], b = pts[i + 1];
    if (semanas <= a.semanas_restantes && semanas >= b.semanas_restantes) {
      const t = (a.semanas_restantes - semanas) / (a.semanas_restantes - b.semanas_restantes);
      return a.pct_acumulado + t * (b.pct_acumulado - a.pct_acumulado);
    }
  }
  return ultimo.pct_acumulado;
}

// % de la venta que la curva concentra en las últimas N semanas (por defecto, el último mes).
export const pctUltimasSemanas = (curva, n = 4) => 100 - pctCurva(curva, n);

// Venta final prevista por escenario. null si aún no hay venta o la curva no da venta todavía (pronto para proyectar).
export function proyeccionVenta({ vendidas, semanas, curva = CURVA_REFERENCIA, escenarios = ESCENARIOS, aforo = Infinity }) {
  const pct = pctCurva(curva, semanas);
  if (pct <= 0 || vendidas <= 0) return null;
  const referencia = vendidas * 100 / pct;
  const falta = Math.max(0, referencia - vendidas);
  const out = {};
  for (const [k, factor] of Object.entries(escenarios)) out[k] = Math.min(aforo, Math.round(vendidas + falta * factor));
  return { pct_curva: pct, referencia: Math.min(aforo, Math.round(referencia)), entradas: out };
}

export function resultadoPrevisto({ entradas, costes, fijos, precio_neto, barra_por_asistente = 0 }) {
  return fijos + entradas * (precio_neto + barra_por_asistente) - costes;
}

// Ingresos que ya no dependen de la venta futura: fijos confirmados + entradas ya vendidas (la barra no cuenta: es del día).
export function ingresosAsegurados({ fijos, ventas, precio_neto }, fecha) {
  return fijosConfirmados(fijos, fecha) + entradasVendidas(ventas, fecha) * precio_neto;
}

export function perdidaSiCancela({ partidas, fijos }, fecha) {
  return comprometidoNoRecuperable(partidas, fecha) - fijosRetenidos(fijos, fecha);
}

// Víspera del primer salto tras el cual cancelar cuesta más que la pérdida del escenario bajo.
// Devuelve { fecha, salto, perdida_antes, perdida_despues } o null si cancelar nunca llega a costar más.
export function fechaLimiteDecision({ partidas, fijos, perdida_bajo }) {
  for (const f of fechasDeSalto(partidas)) {
    const despues = perdidaSiCancela({ partidas, fijos }, f);
    if (despues > perdida_bajo) {
      const vispera = sumaDias(f, -1);
      return { fecha: vispera, salto: f, perdida_antes: perdidaSiCancela({ partidas, fijos }, vispera), perdida_despues: despues };
    }
  }
  return null;
}

// Une las líneas del plan (L.plan(...).lineas: id, descripcion, importe en céntimos) con los datos nuevos.
export function modeloDesdeDatos(mod, lineasPlan) {
  return {
    fecha_evento: mod.edicion.fecha,
    aforo: mod.edicion.aforo,
    partidas: lineasPlan.map((l) => {
      const p = mod.pagos[l.id];
      return { id: l.id, descripcion: l.descripcion, importe: l.importe, condiciones: p ? p.condiciones : null,
        hitos: p ? p.hitos : [], cancelacion: p ? p.cancelacion : [], sin_condiciones: !p || !p.cancelacion || !p.cancelacion.length };
    }),
    fijos: mod.ingresos.fijos.map((f) => ({ ...f, importe: c(f.importe) })),
    precio_neto: c(mod.ingresos.entradas.precio_neto),
    barra_por_asistente: c(mod.ingresos.barras.por_asistente),
    ventas: mod.ventas_semanales,
  };
}

// Todo lo que pinta la pantalla del módulo 1, para una «fecha de hoy».
export function estadoPuntoNoRetorno(modelo, hoy, { curva = CURVA_REFERENCIA, escenarios = ESCENARIOS } = {}) {
  const { partidas, fijos, precio_neto, barra_por_asistente, ventas, fecha_evento, aforo } = modelo;
  const costes = partidas.reduce((s, p) => s + p.importe, 0);
  const fijosTot = fijosTotal(fijos);
  const dias = diasEntre(hoy, fecha_evento);
  const semanas = dias / 7;
  const equilibrio = entradasEquilibrio({ costes, fijos: fijosTot, precio_neto, barra_por_asistente });
  const vendidas = entradasVendidas(ventas, hoy);
  const faltan = equilibrio == null ? null : Math.max(0, equilibrio - vendidas);
  const proy = proyeccionVenta({ vendidas, semanas, curva, escenarios, aforo });
  let proyeccion = null;
  if (proy) {
    proyeccion = { pct_curva: proy.pct_curva, referencia: proy.referencia, escenarios: {} };
    for (const k of Object.keys(proy.entradas)) {
      const entradas = proy.entradas[k];
      proyeccion.escenarios[k] = { factor: escenarios[k], entradas,
        resultado: resultadoPrevisto({ entradas, costes, fijos: fijosTot, precio_neto, barra_por_asistente }) };
    }
  }
  const perdidaBajo = proyeccion && proyeccion.escenarios.bajo ? Math.max(0, -proyeccion.escenarios.bajo.resultado) : null;
  const lim = perdidaBajo == null ? null : fechaLimiteDecision({ partidas, fijos, perdida_bajo: perdidaBajo });
  return {
    hoy, fecha_evento, dias_restantes: dias, semanas_restantes: semanas,
    costes, fijos_total: fijosTot,
    comprometido: comprometidoNoRecuperable(partidas, hoy),
    pagado: pagado(partidas, hoy),
    equilibrio, vendidas, faltan,
    ritmo_necesario: faltan == null ? null : ritmoNecesario(faltan, semanas),
    ritmo_reciente: ritmoReciente(ventas, hoy),
    proyeccion,
    perdida_bajo: perdidaBajo,
    fijos_retenidos: fijosRetenidos(fijos, hoy),
    perdida_cancelar: perdidaSiCancela({ partidas, fijos }, hoy),
    ingresos_asegurados: ingresosAsegurados({ fijos, ventas, precio_neto }, hoy),
    proximo_salto: proximoSalto(partidas, hoy),
    limite: lim ? { ...lim, pasada: lim.fecha < hoy } : null,
    partidas: partidas.map((p) => ({ id: p.id, descripcion: p.descripcion, importe: p.importe, sin_condiciones: !!p.sin_condiciones,
      pct_perdido: pctPerdido(p.cancelacion, hoy), perdido: perdidoPartida(p, hoy), pagado: pagadoPartida(p, hoy),
      proximo_hito: proximoHito(p, hoy), proximo_cambio: proximoCambioPartida(p, hoy) })),
  };
}

// Series de la gráfica: escalera de comprometido (toda la temporada: sale de los contratos) y curva de ingresos
// asegurados (solo hasta hoy). Cada punto: { fecha, valor } en céntimos; la escalera se dibuja «en escalón».
export function seriesPuntoNoRetorno(modelo, desde, hasta, hoy) {
  const { partidas, fijos, ventas } = modelo;
  const escalera = [{ fecha: desde, valor: comprometidoNoRecuperable(partidas, desde) }];
  for (const f of fechasDeSalto(partidas)) {
    if (f <= desde || f > hasta) continue;
    const v = comprometidoNoRecuperable(partidas, f);
    if (v !== escalera[escalera.length - 1].valor) escalera.push({ fecha: f, valor: v });
  }
  const cortes = new Set([desde, hoy]);
  // víspera y día de cada confirmación: así el ingreso fijo se ve como un escalón y no como una rampa
  for (const f of fijos) if (f.confirmado_el) { cortes.add(f.confirmado_el); cortes.add(sumaDias(f.confirmado_el, -1)); }
  for (const v of ventas) cortes.add(v.fecha);
  const asegurado = [...cortes].filter((f) => f >= desde && f <= hoy && f <= hasta).sort()
    .map((f) => ({ fecha: f, valor: ingresosAsegurados(modelo, f) }));
  return { escalera, asegurado };
}

// ───────────────────────────── módulo 2 · cuadrilla ─────────────────────────────
// Parámetros editables. Por defecto, los límites generales del Estatuto de los Trabajadores (ET); el convenio aplicable
// puede fijar otros. Los recargos van al 0 % a propósito: dependen del convenio.
export const REGLAS = {
  jornada_max_h: 9, // ET art. 34.3: máximo de horas ordinarias al día
  descanso_min_h: 12, // ET art. 34.3: descanso entre el fin de una jornada y el inicio de la siguiente
  pausa_tras_h: 6, // ET art. 34.4: jornada continuada de más de 6 h…
  pausa_min: 15, // …descanso de al menos 15 minutos
  nocturno_inicio: '22:00', // ET art. 36.1: trabajo nocturno, de 22:00…
  nocturno_fin: '06:00', // …a 06:00
  dias_descanso: [0], // ET art. 37.1: 0 = domingo
  festivos: [], // ET art. 37.2: fechas ISO de festivos del calendario laboral
  semana_max_h: 40, // ET art. 34.1: 40 h semanales (de promedio en cómputo anual)
  preaviso_min_dias: 5, // ET art. 34.2: preaviso mínimo del día y la hora de trabajo
  recargo_exceso_pct: 0, // según convenio
  recargo_nocturno_pct: 0, // según convenio
};
export const TIPOS_AVISO = ['jornada', 'descanso', 'pausa', 'nocturnas', 'festivo', 'semana', 'preaviso', 'sin_empresa'];
export const NORMA = {
  jornada: 'ET art. 34.3', descanso: 'ET art. 34.3', pausa: 'ET art. 34.4', nocturnas: 'ET art. 36.1',
  festivo: 'ET art. 37', semana: 'ET art. 34.1', preaviso: 'ET art. 34.2', sin_empresa: 'Alta en Seguridad Social',
};
export const FASES = ['montaje', 'evento', 'desmontaje'];

// «2027-07-17T22:30» → minutos desde la época, tratando la hora como hora de reloj (sin zona ni cambio de hora).
export function minutos(isoHora) {
  const [f, h = '00:00'] = isoHora.split('T');
  const [hh, mm] = h.split(':').map(Number);
  return nDia(f) * 1440 + hh * 60 + mm;
}
const minDelDia = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const solape = (a1, a2, b1, b2) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));

// Minutos de un intervalo que caen en horario nocturno (el tramo puede cruzar la medianoche).
export function minutosNocturnos(ini, fin, reglas = REGLAS) {
  const n1 = minDelDia(reglas.nocturno_inicio), n2 = minDelDia(reglas.nocturno_fin);
  let total = 0;
  for (let d = Math.floor(ini / 1440) - 1; d <= Math.floor(fin / 1440); d += 1) {
    const a = d * 1440 + n1;
    const b = n2 > n1 ? d * 1440 + n2 : (d + 1) * 1440 + n2;
    total += solape(ini, fin, a, b);
  }
  return total;
}

// Minutos de un intervalo que caen en domingo (día de descanso) o festivo, y qué días son.
export function minutosFestivos(ini, fin, reglas = REGLAS) {
  let total = 0;
  const dias = [];
  for (let d = Math.floor(ini / 1440); d <= Math.floor((fin - 1) / 1440); d += 1) {
    const iso = isoDia(d);
    if (reglas.dias_descanso.includes(diaSemana(iso)) || reglas.festivos.includes(iso)) {
      const m = solape(ini, fin, d * 1440, (d + 1) * 1440);
      if (m > 0) { total += m; dias.push(iso); }
    }
  }
  return { min: total, dias };
}

// Lunes (ISO) de la semana en la que empieza el turno.
export function lunesDe(isoFecha) {
  const d = diaSemana(isoFecha);
  return sumaDias(isoFecha, -((d + 6) % 7));
}

const dinero = (min, tarifaCts, pct = 100) => Math.round(min * tarifaCts * pct / 6000);

// Horas y coste de un turno. Las horas efectivas descuentan la pausa; el exceso es lo que pasa de la jornada máxima;
// las nocturnas se cuentan aparte (no descuentan pausa, con tope en las efectivas).
export function analizarTurno(t, reglas = REGLAS) {
  const ini = minutos(t.inicio), fin = minutos(t.fin);
  const bruto = fin - ini;
  const pausa = Math.min(bruto, Math.max(0, t.pausa_min || 0));
  const efectivas = bruto - pausa;
  const exceso = Math.max(0, efectivas - reglas.jornada_max_h * 60);
  const nocturnas = Math.min(efectivas, minutosNocturnos(ini, fin, reglas));
  const fest = minutosFestivos(ini, fin, reglas);
  const tarifa = c(t.tarifa_hora);
  const costeBase = dinero(efectivas, tarifa);
  const recargoExceso = dinero(exceso, tarifa, reglas.recargo_exceso_pct);
  const recargoNocturno = dinero(nocturnas, tarifa, reglas.recargo_nocturno_pct);
  return { id: t.id, persona: t.persona, puesto: t.puesto, empresa: t.empresa, tipo_empresa: t.tipo_empresa, linea: t.linea || null,
    fase: t.fase, inicio: t.inicio, fin: t.fin, avisado_el: t.avisado_el || null, ini_min: ini, fin_min: fin, tarifa,
    bruto_min: bruto, pausa_min: pausa, efectivas_min: efectivas, ordinarias_min: efectivas - exceso, exceso_min: exceso,
    nocturnas_min: nocturnas, festivo_min: Math.min(efectivas, fest.min), festivo_dias: fest.dias,
    coste_base: costeBase, recargo_exceso: recargoExceso, recargo_nocturno: recargoNocturno,
    coste: costeBase + recargoExceso + recargoNocturno };
}

const sinEmpresa = (t) => t.tipo_empresa === 'sin_identificar' || (!t.empresa && t.tipo_empresa !== 'autonomo');

// Avisos de la cuadrilla. Cada aviso: { tipo, persona, puesto, turnos: [id], coste, datos }.
// `coste` es el importe de las horas o turnos a los que afecta el aviso (céntimos), no una sanción; null si no hay
// horas concretas que valorar (pausa).
export function avisosCuadrilla(turnos, reglas = REGLAS) {
  const an = turnos.map((t) => analizarTurno(t, reglas));
  const personas = [...new Set(an.map((t) => t.persona))];
  const avisos = [];
  const nuevo = (tipo, ts, coste, datos) => avisos.push({ tipo, persona: ts[0].persona, puesto: ts[0].puesto, turnos: ts.map((t) => t.id), coste, datos });
  for (const persona of personas) {
    const ts = an.filter((t) => t.persona === persona).sort((a, b) => a.ini_min - b.ini_min);

    for (const t of ts) {
      if (t.efectivas_min > reglas.jornada_max_h * 60) {
        nuevo('jornada', [t], dinero(t.exceso_min, t.tarifa, 100 + reglas.recargo_exceso_pct), { efectivas_min: t.efectivas_min, exceso_min: t.exceso_min, inicio: t.inicio });
      }
    }
    for (let i = 1; i < ts.length; i += 1) {
      const descanso = ts[i].ini_min - ts[i - 1].fin_min;
      if (descanso < reglas.descanso_min_h * 60) {
        const falta = reglas.descanso_min_h * 60 - descanso;
        nuevo('descanso', [ts[i - 1], ts[i]], dinero(Math.min(falta, ts[i].efectivas_min), ts[i].tarifa),
          { descanso_min: descanso, falta_min: falta, inicio_anterior: ts[i - 1].inicio, fin_anterior: ts[i - 1].fin, inicio_siguiente: ts[i].inicio, efectivas_anterior_min: ts[i - 1].efectivas_min });
      }
    }
    for (const t of ts) {
      if (t.bruto_min > reglas.pausa_tras_h * 60 && t.pausa_min < reglas.pausa_min) {
        nuevo('pausa', [t], null, { bruto_min: t.bruto_min, pausa_min: t.pausa_min, inicio: t.inicio });
      }
    }
    const noct = ts.filter((t) => t.nocturnas_min > 0);
    if (noct.length) {
      nuevo('nocturnas', noct, noct.reduce((s, t) => s + dinero(t.nocturnas_min, t.tarifa, 100 + reglas.recargo_nocturno_pct), 0),
        { min: noct.reduce((s, t) => s + t.nocturnas_min, 0), por_turno: noct.map((t) => ({ id: t.id, inicio: t.inicio, min: t.nocturnas_min })) });
    }
    const fest = ts.filter((t) => t.festivo_min > 0);
    if (fest.length) {
      nuevo('festivo', fest, fest.reduce((s, t) => s + dinero(t.festivo_min, t.tarifa), 0),
        { min: fest.reduce((s, t) => s + t.festivo_min, 0), dias: [...new Set(fest.flatMap((t) => t.festivo_dias))].sort() });
    }
    const semanas = new Map();
    for (const t of ts) {
      const k = lunesDe(t.inicio.slice(0, 10));
      semanas.set(k, [...(semanas.get(k) || []), t]);
    }
    for (const [lunes, lista] of semanas) {
      const min = lista.reduce((s, t) => s + t.efectivas_min, 0);
      if (min > reglas.semana_max_h * 60) {
        const exceso = min - reglas.semana_max_h * 60;
        const coste = lista.reduce((s, t) => s + t.coste_base, 0);
        nuevo('semana', lista, Math.round(coste * exceso / min), { semana: lunes, min, exceso_min: exceso });
      }
    }
    const tarde = new Map();
    for (const t of ts) {
      const dias = t.avisado_el ? diasEntre(t.avisado_el, t.inicio.slice(0, 10)) : null;
      if (dias == null || dias < reglas.preaviso_min_dias) {
        const k = t.avisado_el || 'sin_fecha';
        const g = tarde.get(k) || { lista: [], dias_min: dias };
        g.lista.push(t);
        if (dias != null && (g.dias_min == null || dias < g.dias_min)) g.dias_min = dias;
        tarde.set(k, g);
      }
    }
    for (const [k, g] of tarde) {
      nuevo('preaviso', g.lista, g.lista.reduce((s, t) => s + t.coste, 0), { avisado_el: k === 'sin_fecha' ? null : k, dias: g.dias_min, inicio: g.lista[0].inicio });
    }
    if (ts.some(sinEmpresa)) {
      const lista = ts.filter(sinEmpresa);
      nuevo('sin_empresa', lista, lista.reduce((s, t) => s + t.coste, 0), { turnos: lista.length, min: lista.reduce((s, t) => s + t.efectivas_min, 0) });
    }
  }
  const orden = (a) => TIPOS_AVISO.indexOf(a.tipo);
  return avisos.map((a, i) => ({ ...a, _i: i })).sort((a, b) => orden(a) - orden(b) || a._i - b._i).map(({ _i, ...a }) => a);
}

const acumulaVacio = () => ({ turnos: 0, efectivas_min: 0, ordinarias_min: 0, exceso_min: 0, nocturnas_min: 0, coste_base: 0, recargos: 0, coste: 0 });
function acumula(acc, t) {
  acc.turnos += 1;
  acc.efectivas_min += t.efectivas_min;
  acc.ordinarias_min += t.ordinarias_min;
  acc.exceso_min += t.exceso_min;
  acc.nocturnas_min += t.nocturnas_min;
  acc.coste_base += t.coste_base;
  acc.recargos += t.recargo_exceso + t.recargo_nocturno;
  acc.coste += t.coste;
  return acc;
}

// Resumen de la cuadrilla: horas y coste por persona, por fase y por línea de presupuesto; avisos; comparación con lo
// presupuestado (céntimos; null si no se pasa).
export function resumenCuadrilla(turnos, reglas = REGLAS, presupuesto = null) {
  const an = turnos.map((t) => analizarTurno(t, reglas));
  const total = an.reduce(acumula, acumulaVacio());
  const por_fase = {};
  for (const f of FASES) {
    const ts = an.filter((t) => t.fase === f);
    por_fase[f] = { ...ts.reduce(acumula, acumulaVacio()), personas: new Set(ts.map((t) => t.persona)).size };
  }
  const por_linea = {};
  for (const t of an) {
    const k = t.linea || 'sin_linea';
    por_linea[k] = acumula(por_linea[k] || acumulaVacio(), t);
  }
  const por_persona = [...new Set(an.map((t) => t.persona))].map((persona) => {
    const ts = an.filter((t) => t.persona === persona).sort((a, b) => a.ini_min - b.ini_min);
    const fases = {};
    for (const f of FASES) fases[f] = ts.filter((t) => t.fase === f).reduce(acumula, acumulaVacio());
    // `turnos` es el número de turnos (como en el total); la lista analizada va en `detalle`
    return { persona, puesto: ts[0].puesto, empresa: ts[0].empresa, tipo_empresa: ts[0].tipo_empresa, detalle: ts,
      por_fase: fases, ...ts.reduce(acumula, acumulaVacio()) };
  });
  const avisos = avisosCuadrilla(turnos, reglas);
  const avisos_por_tipo = Object.fromEntries(TIPOS_AVISO.map((t) => [t, 0]));
  for (const a of avisos) avisos_por_tipo[a.tipo] += 1;
  const turnos_con_aviso = {};
  for (const a of avisos) for (const id of a.turnos) (turnos_con_aviso[id] = turnos_con_aviso[id] || []).push(a.tipo);
  return {
    personas: por_persona.length, ...total, por_fase, por_linea, por_persona, avisos, avisos_por_tipo, turnos_con_aviso,
    presupuesto,
    desviacion: presupuesto == null ? null : total.coste - presupuesto,
    desviacion_pct: presupuesto ? Math.round(((total.coste - presupuesto) / presupuesto) * 1000) / 10 : null,
  };
}

// ── Estado de cada aviso de la cuadrilla (lo decide la persona; la demo no guarda nada) ──
// por_revisar: punto de partida. revisado: «Revisado con mi gestoría»; sigue contando. no_aplica: «No aplica por convenio»;
// deja de contar en el número de avisos y en el coste afectado. `estados` es { claveAviso: estado }; sin clave, por_revisar.
export const ESTADOS_AVISO = ['por_revisar', 'revisado', 'no_aplica'];
export const claveAviso = (a) => `${a.tipo}-${a.turnos.join('-')}`;
export const estadoAviso = (estados, a) => (estados && estados[claveAviso(a)]) || 'por_revisar';
export const avisosVigentes = (avisos, estados) => avisos.filter((a) => estadoAviso(estados, a) !== 'no_aplica');
export const hayAvisosMarcados = (estados) => Object.values(estados || {}).some((e) => e !== 'por_revisar');
// Recuento de los avisos de unos tipos: los que cuentan (n, coste en céntimos), cuántos están revisados y cuántos no aplican.
export function contarAvisos(avisos, estados, tipos = TIPOS_AVISO) {
  const suyos = avisos.filter((a) => tipos.includes(a.tipo));
  const vigentes = avisosVigentes(suyos, estados);
  return { n: vigentes.length, coste: vigentes.reduce((t, a) => t + (a.coste || 0), 0),
    revisados: vigentes.filter((a) => estadoAviso(estados, a) === 'revisado').length, no_aplica: suyos.length - vigentes.length };
}
