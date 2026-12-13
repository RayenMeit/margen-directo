// Datos NUEVOS de los módulos «Punto de no retorno» y «Cuadrilla por fase» (prototipo, 11/12/2026).
// Todo es ficticio y cuelga del plan 2027 de la demo (data.plan): las claves de `pagos` son los id de data.lineas_compra.
// Es JSON puro a propósito: data.js lo genera tools/generar-data.mjs desde data.json, así que esto puede pasar tal cual
// a data.json (ver INTEGRACION.md). Importes en euros, como en data.js; la lógica los pasa a céntimos.
// Fechas ISO (AAAA-MM-DD); horas de turno ISO sin zona (AAAA-MM-DDTHH:MM, hora local del recinto).
export default {
  "aviso": "Ejemplo con datos ficticios. Ninguna cifra, persona ni empresa corresponde a un caso real.",

  "edicion": {
    "nombre": "Festival Ría Norte 2027",
    "fecha": "2027-07-17",
    "aforo": 3500,
    "hoy": "2027-03-29",
    "hoy_min": "2027-02-01",
    "hoy_max": "2027-07-12"
  },

  "pagos": {
    "L01": { "condiciones": "Contratos de actuación: 50 % a la firma (15/02) y 50 % el día del concierto. Cancelar cuesta el 50 % hasta 30 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-02-15", "pct": 50, "concepto": "firma" }, { "fecha": "2027-07-17", "pct": 50, "concepto": "día del evento" }],
      "cancelacion": [{ "hasta_fecha": "2027-02-15", "pct_perdido": 0 }, { "hasta_fecha": "2027-06-17", "pct_perdido": 50 }] },
    "L02": { "condiciones": "Sonido, luz y pantalla: 50 % a la firma (05/04) y 50 % a 7 días del evento. Cancelar cuesta el 50 % hasta 15 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-04-05", "pct": 50, "concepto": "firma" }, { "fecha": "2027-07-24", "pct": 50, "concepto": "factura final" }],
      "cancelacion": [{ "hasta_fecha": "2027-04-05", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-02", "pct_perdido": 50 }] },
    "L03": { "condiciones": "Escenario: 30 % de reserva (19/04) y 70 % la semana del montaje. Cancelar cuesta el 30 % hasta 30 días antes, el 60 % hasta 7 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-04-19", "pct": 30, "concepto": "reserva" }, { "fecha": "2027-07-12", "pct": 70, "concepto": "antes del montaje" }],
      "cancelacion": [{ "hasta_fecha": "2027-04-19", "pct_perdido": 0 }, { "hasta_fecha": "2027-06-17", "pct_perdido": 30 }, { "hasta_fecha": "2027-07-10", "pct_perdido": 60 }] },
    "L04": { "condiciones": "Coste propio: se devenga mes a mes. Lo trabajado no se recupera aunque se cancele.",
      "hitos": [{ "fecha": "2027-02-28", "pct": 17, "concepto": "nómina" }, { "fecha": "2027-03-31", "pct": 17, "concepto": "nómina" }, { "fecha": "2027-04-30", "pct": 17, "concepto": "nómina" }, { "fecha": "2027-05-31", "pct": 17, "concepto": "nómina" }, { "fecha": "2027-06-30", "pct": 16, "concepto": "nómina" }, { "fecha": "2027-07-31", "pct": 16, "concepto": "nómina" }],
      "cancelacion": [{ "hasta_fecha": "2027-03-01", "pct_perdido": 0 }, { "hasta_fecha": "2027-05-01", "pct_perdido": 30 }, { "hasta_fecha": "2027-07-01", "pct_perdido": 65 }] },
    "L05": { "condiciones": "Auxiliares: sin anticipo, factura a 30 días. Cancelación gratuita hasta 7 días antes; el 50 % hasta 48 h antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-08-16", "pct": 100, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-07-10", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-15", "pct_perdido": 50 }] },
    "L06": { "condiciones": "Seguridad: sin anticipo, factura a 30 días. Sin coste hasta 30 días antes; el 25 % hasta 10 días antes, el 60 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-08-16", "pct": 100, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-06-17", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-07", "pct_perdido": 25 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 60 }] },
    "L07": { "condiciones": "Grupos electrógenos (presupuesto): 30 % de reserva (01/06) y resto con la factura. El 30 % hasta 7 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-06-01", "pct": 30, "concepto": "reserva" }, { "fecha": "2027-07-26", "pct": 70, "concepto": "factura final" }],
      "cancelacion": [{ "hasta_fecha": "2027-06-01", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-10", "pct_perdido": 30 }] },
    "L08": { "condiciones": "Grupos electrógenos: 30 % de reserva (01/06) y resto con la factura. El 30 % hasta 7 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-06-01", "pct": 30, "concepto": "reserva" }, { "fecha": "2027-07-26", "pct": 70, "concepto": "factura final" }],
      "cancelacion": [{ "hasta_fecha": "2027-06-01", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-10", "pct_perdido": 30 }] },
    "L09": { "condiciones": "Cuadros de distribución: 30 % de reserva (01/06) y resto con la factura. El 30 % hasta 7 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-06-01", "pct": 30, "concepto": "reserva" }, { "fecha": "2027-07-26", "pct": 70, "concepto": "factura final" }],
      "cancelacion": [{ "hasta_fecha": "2027-06-01", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-10", "pct_perdido": 30 }] },
    "L10": { "condiciones": "Gasóleo: se paga lo consumido. Solo se pierde si se cancela con los depósitos ya cargados (víspera).",
      "hitos": [{ "fecha": "2027-07-26", "pct": 100, "concepto": "factura final" }],
      "cancelacion": [{ "hasta_fecha": "2027-07-16", "pct_perdido": 0 }] },
    "L11": { "condiciones": "Electricista de guardia: sin anticipo. Sin coste hasta 7 días antes; el 50 % hasta 48 h antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-07-26", "pct": 100, "concepto": "factura final" }],
      "cancelacion": [{ "hasta_fecha": "2027-07-10", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-15", "pct_perdido": 50 }] },
    "L12": { "condiciones": "Técnicos: sin anticipo, factura a 30 días. Sin coste hasta 15 días antes; el 50 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-08-16", "pct": 100, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-07-02", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 50 }] },
    "L13": { "condiciones": "Carpa: 20 % de reserva (17/05) y resto a 30 días. El 20 % hasta 14 días antes, el 50 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-05-17", "pct": 20, "concepto": "reserva" }, { "fecha": "2027-08-16", "pct": 80, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-05-17", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-03", "pct_perdido": 20 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 50 }] },
    "L14": { "condiciones": "WC químicos: 20 % de reserva (17/05) y resto a 30 días. El 20 % hasta 14 días antes, el 50 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-05-17", "pct": 20, "concepto": "reserva" }, { "fecha": "2027-08-16", "pct": 80, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-05-17", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-03", "pct_perdido": 20 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 50 }] },
    "L15": { "condiciones": "Limpieza: sin anticipo, factura a 30 días. Sin coste hasta 7 días antes; el 50 % hasta 48 h antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-08-16", "pct": 100, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-07-10", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-15", "pct_perdido": 50 }] },
    "L16": { "condiciones": "Residuos: sin anticipo, factura a 30 días. Sin coste hasta 7 días antes; el 50 % hasta 48 h antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-08-16", "pct": 100, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-07-10", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-15", "pct_perdido": 50 }] },
    "L17": { "condiciones": "Vallas: 20 % de reserva (17/05) y resto a 30 días. El 20 % hasta 14 días antes, el 50 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-05-17", "pct": 20, "concepto": "reserva" }, { "fecha": "2027-08-16", "pct": 80, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-05-17", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-03", "pct_perdido": 20 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 50 }] },
    "L18": { "condiciones": "Seguro de RC: prima completa al contratar (15/06). Si no hay evento, la aseguradora devuelve el 20 %.",
      "hitos": [{ "fecha": "2027-06-15", "pct": 100, "concepto": "prima" }],
      "cancelacion": [{ "hasta_fecha": "2027-06-15", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-17", "pct_perdido": 80 }] },
    "L19": { "condiciones": "Portes: 20 % de reserva (17/05) y resto a 30 días. El 20 % hasta 14 días antes, el 50 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-05-17", "pct": 20, "concepto": "reserva" }, { "fecha": "2027-08-16", "pct": 80, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-05-17", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-03", "pct_perdido": 20 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 50 }] },
    "L20": { "condiciones": "Carretilla telescópica: 20 % de reserva (17/05) y resto a 30 días. El 20 % hasta 14 días antes, el 50 % hasta 3 días antes y el 100 % después.",
      "hitos": [{ "fecha": "2027-05-17", "pct": 20, "concepto": "reserva" }, { "fecha": "2027-08-16", "pct": 80, "concepto": "factura a 30 días" }],
      "cancelacion": [{ "hasta_fecha": "2027-05-17", "pct_perdido": 0 }, { "hasta_fecha": "2027-07-03", "pct_perdido": 20 }, { "hasta_fecha": "2027-07-14", "pct_perdido": 50 }] }
  },

  "ingresos": {
    "fijos": [
      { "linea": "V2", "descripcion": "Patrocinio principal (firmado)", "importe": 25000, "confirmado_el": "2027-02-08",
        "no_devolver_pct": 20, "no_devolver_desde": "2027-06-01",
        "nota": "Si se cancela después del 01/06 el contrato deja retener el 20 % por la visibilidad ya dada en la campaña." },
      { "linea": "V3", "descripcion": "Subvención municipal (concedida)", "importe": 15000, "confirmado_el": "2027-03-15",
        "no_devolver_pct": 0, "no_devolver_desde": null,
        "nota": "Sin evento no hay subvención: se devuelve entera." }
    ],
    "entradas": { "linea": "V1", "precio_neto": 25, "inicio_venta": "2027-02-22" },
    "barras": { "linea": "V4", "por_asistente": 9.22, "nota": "22.600 € / 2.450 asistentes en 2026 = 9,22 € por asistente." }
  },

  "ventas_semanales": [
    { "fecha": "2027-03-01", "acumulado": 105 },
    { "fecha": "2027-03-08", "acumulado": 160 },
    { "fecha": "2027-03-15", "acumulado": 205 },
    { "fecha": "2027-03-22", "acumulado": 250 },
    { "fecha": "2027-03-29", "acumulado": 290 },
    { "fecha": "2027-04-05", "acumulado": 325 },
    { "fecha": "2027-04-12", "acumulado": 365 },
    { "fecha": "2027-04-19", "acumulado": 400 },
    { "fecha": "2027-04-26", "acumulado": 440 },
    { "fecha": "2027-05-03", "acumulado": 490 },
    { "fecha": "2027-05-10", "acumulado": 545 },
    { "fecha": "2027-05-17", "acumulado": 600 },
    { "fecha": "2027-05-24", "acumulado": 665 },
    { "fecha": "2027-05-31", "acumulado": 740 },
    { "fecha": "2027-06-07", "acumulado": 830 },
    { "fecha": "2027-06-14", "acumulado": 930 },
    { "fecha": "2027-06-21", "acumulado": 1050 },
    { "fecha": "2027-06-28", "acumulado": 1190 },
    { "fecha": "2027-07-05", "acumulado": 1360 },
    { "fecha": "2027-07-12", "acumulado": 1570 }
  ],

  "cuadrilla": {
    "lineas_presupuesto": ["L05", "L11", "L12"],
    "turnos": [
      { "id": "T01", "persona": "Técnico de sonido 1", "puesto": "técnico de sonido", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-15T09:00", "fin": "2027-07-15T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T02", "persona": "Técnico de sonido 1", "puesto": "técnico de sonido", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-16T08:00", "fin": "2027-07-16T23:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T03", "persona": "Técnico de sonido 1", "puesto": "técnico de sonido", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "evento", "inicio": "2027-07-17T07:00", "fin": "2027-07-17T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T04", "persona": "Técnico de sonido 1", "puesto": "técnico de sonido", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "desmontaje", "inicio": "2027-07-18T10:00", "fin": "2027-07-18T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },

      { "id": "T05", "persona": "Técnico de monitores 1", "puesto": "técnica de monitores", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-15T09:00", "fin": "2027-07-15T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T06", "persona": "Técnico de monitores 1", "puesto": "técnica de monitores", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-16T10:00", "fin": "2027-07-16T19:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T07", "persona": "Técnico de monitores 1", "puesto": "técnica de monitores", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "evento", "inicio": "2027-07-17T15:00", "fin": "2027-07-18T03:00", "pausa_min": 45, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T08", "persona": "Técnico de monitores 1", "puesto": "técnica de monitores", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "desmontaje", "inicio": "2027-07-18T12:00", "fin": "2027-07-18T18:00", "pausa_min": 0, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },

      { "id": "T09", "persona": "Técnico de luces 1", "puesto": "técnico de luces", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-15T09:00", "fin": "2027-07-15T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T10", "persona": "Técnico de luces 1", "puesto": "técnico de luces", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-16T09:00", "fin": "2027-07-16T20:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T11", "persona": "Técnico de luces 1", "puesto": "técnico de luces", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "evento", "inicio": "2027-07-17T16:00", "fin": "2027-07-18T03:30", "pausa_min": 30, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },

      { "id": "T12", "persona": "Técnico de vídeo y pantalla 1", "puesto": "técnica de vídeo y pantalla", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-15T09:00", "fin": "2027-07-15T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T13", "persona": "Técnico de vídeo y pantalla 1", "puesto": "técnica de vídeo y pantalla", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "montaje", "inicio": "2027-07-16T09:00", "fin": "2027-07-16T18:00", "pausa_min": 60, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },
      { "id": "T14", "persona": "Técnico de vídeo y pantalla 1", "puesto": "técnica de vídeo y pantalla", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L12", "fase": "evento", "inicio": "2027-07-17T12:00", "fin": "2027-07-18T01:00", "pausa_min": 45, "tarifa_hora": 32.5, "avisado_el": "2027-06-28" },

      { "id": "T15", "persona": "Backliner 1", "puesto": "backliner", "empresa": "Autónomo", "tipo_empresa": "autonomo", "linea": "L12", "fase": "evento", "inicio": "2027-07-17T10:00", "fin": "2027-07-18T03:00", "pausa_min": 60, "tarifa_hora": 30, "avisado_el": "2027-07-14" },

      { "id": "T16", "persona": "Rigger 1", "puesto": "rigger", "empresa": "Autónomo", "tipo_empresa": "autonomo", "linea": "L12", "fase": "montaje", "inicio": "2027-07-15T08:00", "fin": "2027-07-15T15:00", "pausa_min": 0, "tarifa_hora": 35, "avisado_el": "2027-07-01" },
      { "id": "T17", "persona": "Rigger 1", "puesto": "rigger", "empresa": "Autónomo", "tipo_empresa": "autonomo", "linea": "L12", "fase": "desmontaje", "inicio": "2027-07-18T03:30", "fin": "2027-07-18T10:30", "pausa_min": 20, "tarifa_hora": 35, "avisado_el": "2027-07-01" },

      { "id": "T18", "persona": "Electricista de guardia 1", "puesto": "electricista de guardia", "empresa": "Energía Ejemplo S.L.", "tipo_empresa": "proveedor", "linea": "L11", "fase": "montaje", "inicio": "2027-07-15T08:00", "fin": "2027-07-15T20:00", "pausa_min": 60, "tarifa_hora": 34, "avisado_el": "2027-07-05" },
      { "id": "T19", "persona": "Electricista de guardia 1", "puesto": "electricista de guardia", "empresa": "Energía Ejemplo S.L.", "tipo_empresa": "proveedor", "linea": "L11", "fase": "montaje", "inicio": "2027-07-16T08:00", "fin": "2027-07-16T20:00", "pausa_min": 60, "tarifa_hora": 34, "avisado_el": "2027-07-05" },
      { "id": "T20", "persona": "Electricista de guardia 1", "puesto": "electricista de guardia", "empresa": "Energía Ejemplo S.L.", "tipo_empresa": "proveedor", "linea": "L11", "fase": "evento", "inicio": "2027-07-17T12:00", "fin": "2027-07-18T04:00", "pausa_min": 60, "tarifa_hora": 34, "avisado_el": "2027-07-05" },
      { "id": "T21", "persona": "Electricista de guardia 1", "puesto": "electricista de guardia", "empresa": "Energía Ejemplo S.L.", "tipo_empresa": "proveedor", "linea": "L11", "fase": "desmontaje", "inicio": "2027-07-18T16:00", "fin": "2027-07-18T20:00", "pausa_min": 0, "tarifa_hora": 34, "avisado_el": "2027-07-05" },

      { "id": "T22", "persona": "Coordinador de accesos 1", "puesto": "coordinadora de accesos", "empresa": "Productora Ejemplo", "tipo_empresa": "promotora", "linea": "L05", "fase": "montaje", "inicio": "2027-07-15T09:00", "fin": "2027-07-15T19:00", "pausa_min": 60, "tarifa_hora": 15.5, "avisado_el": "2027-06-21" },
      { "id": "T23", "persona": "Coordinador de accesos 1", "puesto": "coordinadora de accesos", "empresa": "Productora Ejemplo", "tipo_empresa": "promotora", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T09:00", "fin": "2027-07-16T20:00", "pausa_min": 60, "tarifa_hora": 15.5, "avisado_el": "2027-06-21" },
      { "id": "T24", "persona": "Coordinador de accesos 1", "puesto": "coordinadora de accesos", "empresa": "Productora Ejemplo", "tipo_empresa": "promotora", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T10:00", "fin": "2027-07-18T02:00", "pausa_min": 90, "tarifa_hora": 15.5, "avisado_el": "2027-06-21" },
      { "id": "T25", "persona": "Coordinador de accesos 1", "puesto": "coordinadora de accesos", "empresa": "Productora Ejemplo", "tipo_empresa": "promotora", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T14:00", "fin": "2027-07-18T22:00", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-06-21" },

      { "id": "T26", "persona": "Auxiliar de accesos 1", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T10:00", "fin": "2027-07-16T19:00", "pausa_min": 60, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T27", "persona": "Auxiliar de accesos 1", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T15:00", "fin": "2027-07-18T02:00", "pausa_min": 45, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T28", "persona": "Auxiliar de accesos 1", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T14:00", "fin": "2027-07-18T20:00", "pausa_min": 15, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },

      { "id": "T29", "persona": "Auxiliar de accesos 2", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T10:00", "fin": "2027-07-16T19:00", "pausa_min": 60, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T30", "persona": "Auxiliar de accesos 2", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T16:00", "fin": "2027-07-18T01:00", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },

      { "id": "T31", "persona": "Auxiliar de sala 1", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T12:00", "fin": "2027-07-16T20:00", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T32", "persona": "Auxiliar de sala 1", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T15:00", "fin": "2027-07-18T00:00", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T33", "persona": "Auxiliar de sala 1", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T10:00", "fin": "2027-07-18T16:00", "pausa_min": 15, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },

      { "id": "T34", "persona": "Auxiliar de sala 2", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T17:00", "fin": "2027-07-18T02:00", "pausa_min": 20, "tarifa_hora": 15.5, "avisado_el": "2027-07-15" },
      { "id": "T35", "persona": "Auxiliar de sala 2", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T14:00", "fin": "2027-07-18T20:00", "pausa_min": 15, "tarifa_hora": 15.5, "avisado_el": "2027-07-15" },

      { "id": "T42", "persona": "Auxiliar de accesos 3", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T10:00", "fin": "2027-07-16T19:00", "pausa_min": 60, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T43", "persona": "Auxiliar de accesos 3", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T15:00", "fin": "2027-07-18T01:00", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T44", "persona": "Auxiliar de accesos 3", "puesto": "auxiliar de accesos", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T14:00", "fin": "2027-07-18T20:00", "pausa_min": 15, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },

      { "id": "T45", "persona": "Auxiliar de sala 3", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T12:00", "fin": "2027-07-16T20:00", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },
      { "id": "T46", "persona": "Auxiliar de sala 3", "puesto": "auxiliar de sala", "empresa": "Servicios Demo", "tipo_empresa": "proveedor", "linea": "L05", "fase": "evento", "inicio": "2027-07-17T16:00", "fin": "2027-07-18T01:30", "pausa_min": 30, "tarifa_hora": 15.5, "avisado_el": "2027-07-05" },

      { "id": "T36", "persona": "Mozo de carga 1", "puesto": "carga y descarga", "empresa": null, "tipo_empresa": "sin_identificar", "linea": "L05", "fase": "montaje", "inicio": "2027-07-15T08:00", "fin": "2027-07-15T17:00", "pausa_min": 60, "tarifa_hora": 14, "avisado_el": "2027-07-08" },
      { "id": "T37", "persona": "Mozo de carga 1", "puesto": "carga y descarga", "empresa": null, "tipo_empresa": "sin_identificar", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T08:00", "fin": "2027-07-16T17:00", "pausa_min": 60, "tarifa_hora": 14, "avisado_el": "2027-07-08" },
      { "id": "T38", "persona": "Mozo de carga 1", "puesto": "carga y descarga", "empresa": null, "tipo_empresa": "sin_identificar", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T08:00", "fin": "2027-07-18T17:00", "pausa_min": 60, "tarifa_hora": 14, "avisado_el": "2027-07-08" },

      { "id": "T39", "persona": "Mozo de carga 2", "puesto": "carga y descarga", "empresa": null, "tipo_empresa": "sin_identificar", "linea": "L05", "fase": "montaje", "inicio": "2027-07-15T08:00", "fin": "2027-07-15T17:00", "pausa_min": 60, "tarifa_hora": 14, "avisado_el": "2027-07-08" },
      { "id": "T40", "persona": "Mozo de carga 2", "puesto": "carga y descarga", "empresa": null, "tipo_empresa": "sin_identificar", "linea": "L05", "fase": "montaje", "inicio": "2027-07-16T08:00", "fin": "2027-07-16T17:00", "pausa_min": 60, "tarifa_hora": 14, "avisado_el": "2027-07-08" },
      { "id": "T41", "persona": "Mozo de carga 2", "puesto": "carga y descarga", "empresa": null, "tipo_empresa": "sin_identificar", "linea": "L05", "fase": "desmontaje", "inicio": "2027-07-18T08:00", "fin": "2027-07-18T15:00", "pausa_min": 30, "tarifa_hora": 14, "avisado_el": "2027-07-08" }
    ]
  }
};
