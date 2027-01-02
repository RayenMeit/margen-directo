// Partida a Partida · interfaz (por dentro, margen-directo). Endurecida el 24/11/2026: sin CDN (supabase-js autoalojado con SRI), CSP estricta,
// todo dato del servidor escapado al pintarlo, y justificacion de avisos para el cliente (decision 5).
const { createClient } = window.supabase;
const SUPABASE_URL = "https://tovyggiuyofqthpcvcle.supabase.co";
const SUPABASE_KEY = "sb_publishable_kOMT6OayT5okpvmv9IK-Uw_h0LKy5Xx";
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = (s, el=document) => el.querySelector(s);
const app = $("#app");
const eur = v => (v==null||isNaN(v)) ? "—" : new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR",maximumFractionDigits:0,useGrouping:"always"}).format(v);
const eur2 = v => (v==null||isNaN(v)) ? "—" : new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR",minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:"always"}).format(v);
const pct = v => (v==null||isNaN(v)) ? "—" : new Intl.NumberFormat("es-ES",{maximumFractionDigits:1}).format(v)+" %";
const esc = s => String(s??"").replace(/[&<>"'`]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]));
// Los mensajes que el servidor escribe para el usuario (raise exception: P0001) se enseñan. Lo demás, en la consola y una frase sencilla.
const frase = e => { if(!e) return ""; if(e.code==="P0001" && e.message) return e.message; console.error(e);
  if(e.code==="42501") return "No tienes permiso para hacer esto.";
  if(/fetch|network|load failed/i.test(e.message||"")) return "No hay conexión. Comprueba tu red y vuelve a intentarlo.";
  return "No se ha podido completar. Vuelve a intentarlo y, si sigue igual, avisa a Brain Streaming."; };
const fecha = d => d ? new Date(d+"T00:00:00").toLocaleDateString("es-ES",{day:"2-digit",month:"short",year:"numeric"}) : "—";
const HOOK = "Lo que te quedó del último evento. Lo que te va a quedar del siguiente.";
let S = { user:null, perfil:null, route:{}, cache:{} };

// ---------- enrutado por hash: #/ · #/org/<id> · #/p/<id>/<tab>
function parse(){ const h=location.hash.replace(/^#\/?/,""); const p=h.split("/"); return {kind:p[0]||"", id:p[1]||null, tab:p[2]||null}; }
window.addEventListener("hashchange", render);

// ---------- sesión
let booting=false;
sb.auth.onAuthStateChange((_e, session)=>{ const had=!!S.user; S.user = session?.user||null; if(had!==!!S.user) boot(); });
async function boot(){
  if(booting) return; booting=true; try{ await boot2(); } finally { booting=false; }
}
async function boot2(){
  const { data:{ session } } = await sb.auth.getSession();
  S.user = session?.user||null;
  if(!S.user){ $("#who").textContent=""; $("#logout").hidden=true; return renderLogin(); }
  const { data:perfil, error } = await sb.from("perfiles").select("id,rol,nombre,org_id").eq("id", S.user.id).maybeSingle();
  if(error){ return showError("No se pudo leer tu perfil. "+frase(error)); }
  S.perfil = perfil;
  $("#who").textContent = `${perfil?.nombre||S.user.email} · ${perfil?.rol||"?"}`;
  $("#logout").hidden=false;
  render();
}
$("#logout").onclick = async ()=>{ await sb.auth.signOut(); S.cache={}; location.hash=""; };

function renderLogin(msg="", err=false){
  app.innerHTML = `<div class="login card">
    <h1>Partida a <span style="color:var(--ac)">Partida</span></h1>
    <p class="hook">${HOOK}</p>
    <p class="sub">Entra con tu correo. Te enviamos un enlace de acceso; no hay contraseña.</p>
    <form id="f"><input type="email" required placeholder="tu@correo.es" autocomplete="email"><button class="btn pri" style="width:100%">Enviarme el enlace</button></form>
    <div class="msg ${err?"err":""}">${esc(msg)}</div>
    <p class="foot">Brain Streaming, S.L. · Los datos se guardan en la UE (Frankfurt). Acceso solo por invitación.</p>
  </div>`;
  $("#f").onsubmit = async e=>{
    e.preventDefault();
    const email = $("#f input").value.trim();
    const { error } = await sb.auth.signInWithOtp({ email, options:{ emailRedirectTo: location.origin+location.pathname, shouldCreateUser:false } });
    // Misma respuesta tenga o no acceso el correo: la pantalla no ayuda a averiguar quién es cliente.
    if(error && !/not allowed|not found|signups? not allowed/i.test(error.message)) renderLogin("No se ha podido enviar ahora. Espera un minuto y vuelve a intentarlo.", true);
    else renderLogin("Si ese correo tiene acceso, te llegará un enlace en unos minutos. Revisa también la carpeta de spam. Si no llega, pide la invitación a tu contacto en Brain Streaming.");
  };
}
function showError(m){ app.innerHTML = `<div class="card err">${esc(m)}</div>`; }

// ---------- render principal
async function render(){
  if(!S.user) return;
  S.route = parse();
  if(S.route.kind==="p" && S.route.id) return renderProyecto(S.route.id, S.route.tab||"cierre");
  if(S.route.kind==="org" && S.route.id) return renderOrg(S.route.id);
  if(S.route.kind==="nuevo" && S.perfil?.rol==="admin") return renderNuevo();
  return renderHome();
}

async function renderHome(){
  const admin = S.perfil?.rol==="admin";
  const q = sb.from("organizaciones").select("id,nombre,tipo,zona,es_demo,nda_firmado,proyectos(id,nombre,tipo,estado,fecha_inicio,fecha_fin)").order("nombre");
  const { data:orgs, error } = await q;
  if(error) return showError(frase(error));
  if(!admin && orgs?.length===1 && orgs[0].proyectos?.length===1){ location.hash = `#/p/${orgs[0].proyectos[0].id}/cierre`; return; }
  app.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><h1>${admin?"Cartera":"Tus proyectos"}</h1>${admin?`<a class="btn pri" href="#/nuevo">+ Nuevo cliente o proyecto</a>`:""}</div><p class="hook">${HOOK}</p>
  <div class="grid g2">${(orgs||[]).map(o=>`<div class="card">
    ${o.es_demo?`<div class="demo">Datos ficticios de demostración</div>`:(admin?`<div style="margin-bottom:8px">${o.nda_firmado?`<span class="pill confirmado">NDA firmado</span>`:`<span class="pill alta">Sin NDA: no se cargan documentos</span>`}</div>`:"")}
    <h2>${esc(o.nombre)}</h2><div class="meta" style="color:var(--tx2);font-size:13px;margin-bottom:8px">${esc(o.tipo||"")} · ${esc(o.zona||"")}</div>
    <div class="list">${(o.proyectos||[]).sort((a,b)=>(b.fecha_inicio||"").localeCompare(a.fecha_inicio||"")).map(p=>`<a class="row" href="#/p/${p.id}/cierre"><span class="nm">${esc(p.nombre)}</span><span class="meta">${esc(p.tipo)} · ${esc(p.estado)} · ${fecha(p.fecha_inicio)}</span></a>`).join("")||`<div class="meta">Sin proyectos</div>`}</div>
  </div>`).join("")||`<div class="card">No hay nada asignado a tu usuario todavía.</div>`}</div>
  ${foot()}`;
}
async function renderOrg(id){ location.hash="#/"; }

function foot(){ return `<p class="foot">Estimaciones a partir de los documentos cargados y de una base de precios del sector; no es contabilidad ni sustituye a la gestoría. Solo lo confirmado cuenta.</p>`; }

async function renderProyecto(pid, tab){
  const admin = S.perfil?.rol==="admin";
  if(!admin && (tab==="hoja" || tab==="cargar")) tab = "cierre"; // pestañas solo de administrador: sin permiso se cae en Cierre
  const { data:p, error } = await sb.from("proyectos").select("*, organizaciones(id,nombre,zona,es_demo,nda_firmado)").eq("id",pid).maybeSingle();
  if(error||!p) return showError(error?frase(error):"Proyecto no encontrado");
  const tabs = [["cierre","Cierre · lo que te quedó"],["plan","Plan · lo que te va a quedar"],["mes","Avisos y sorpresas"],["lineas","Líneas y documentos"]];
  if(admin) tabs.push(["hoja","Hoja para el cliente"],["cargar","＋ Cargar (admin)"]);
  app.innerHTML = `<div class="crumb"><a href="#/">${admin?"Cartera":"Inicio"}</a> › ${esc(p.organizaciones?.nombre||"")}</div>
  ${p.organizaciones?.es_demo?`<div class="demo">Ejemplo ficticio para demostración. Ninguna cifra corresponde a un cliente real.</div>`:""}
  <h1>${esc(p.nombre)}</h1><p class="sub">${esc(p.tipo)} · ${esc(p.estado)} · ${fecha(p.fecha_inicio)}${p.fecha_fin&&p.fecha_fin!==p.fecha_inicio?" → "+fecha(p.fecha_fin):""}</p>
  <div class="tabs">${tabs.map(([k,l])=>`<a class="tab ${k===tab?"on":""}" href="#/p/${pid}/${k}">${l}</a>`).join("")}</div>
  <div id="panel"><div class="card">Cargando…</div></div>${foot()}`;
  const panel = $("#panel");
  if(tab==="cierre") return tabCierre(p, panel);
  if(tab==="plan") return tabPlan(p, panel, admin);
  if(tab==="mes") return tabMes(p, panel, admin);
  if(tab==="lineas") return tabLineas(p, panel, admin);
  if(tab==="hoja" && admin) return tabHoja(p, panel);
  if(tab==="cargar" && admin) return tabCargar(p, panel);
}

// ---------- ADMIN: alta de cliente y proyecto
async function renderNuevo(){
  const { data:orgs } = await sb.from("organizaciones").select("id,nombre,es_demo").order("nombre");
  app.innerHTML = `<div class="crumb"><a href="#/">Cartera</a> › Nuevo</div><h1>Nuevo cliente o proyecto</h1>
  <p class="sub">Para la revisión sin coste: organización + el evento ya hecho. Sin NDA firmado se crea la ficha, pero no se pueden cargar documentos ni líneas.</p>
  <form id="fn" class="card frm">
    <h2>Organización</h2>
    <label>Existente<select name="org_id"><option value="">— nueva organización —</option>${(orgs||[]).filter(o=>!o.es_demo).map(o=>`<option value="${o.id}">${esc(o.nombre)}</option>`).join("")}</select></label>
    <div class="g2 grid">
      <label>Nombre (si es nueva)<input name="org_nombre" placeholder="Productora, promotora, sala, banda…"></label>
      <label>Tipo<select name="org_tipo">${["productora","promotora","management","banda","sala","freelance","otro"].map(t=>`<option>${t}</option>`).join("")}</select></label>
      <label>Zona<input name="zona" placeholder="Galicia, Madrid…"></label>
      <label>Tramo<select name="tramo"><option value="5">Freelance (hasta 5 documentos)</option><option value="10">10</option><option value="15">Empresa (hasta 15)</option></select></label>
    </div>
    <label class="chk"><input type="checkbox" name="nda_firmado"> NDA firmado (sin esto no se carga nada real)</label>
    <h2 style="margin-top:16px">Proyecto</h2>
    <div class="g2 grid">
      <label>Nombre del evento o gira<input name="proyecto" required></label>
      <label>Tipo<select name="proyecto_tipo">${["evento","gira","temporada","servicio"].map(t=>`<option>${t}</option>`).join("")}</select></label>
      <label>Estado<select name="estado"><option>cerrado</option><option>en_curso</option><option>planificado</option></select></label>
      <label>Fecha de inicio<input type="date" name="fecha_inicio"></label>
      <label>Fecha de fin<input type="date" name="fecha_fin"></label>
      <label>Sede o recinto<input name="sede" placeholder="Opcional"></label>
      <label>Ciudad<input name="ciudad" placeholder="Opcional"></label>
      <label>Aforo<input type="number" name="aforo" min="0"></label>
    </div>
    <label>Notas<input name="notas" placeholder="Qué entregó el cliente, plazo de 72 h, etc."></label>
    <button class="btn pri">Crear y pasar a cargar líneas</button><div class="msg" id="fnm"></div>
  </form>`;
  $("#fn").onsubmit = async e=>{
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target).entries());
    d.nda_firmado = !!e.target.nda_firmado.checked;
    $("#fnm").textContent = "Creando…";
    const { data:pid, error } = await sb.rpc("alta_proyecto", { d });
    if(error){ $("#fnm").className="msg err"; $("#fnm").textContent = frase(error); return; }
    location.hash = `#/p/${pid}/cargar`;
  };
}

// ---------- ADMIN: cargar líneas, NDA, acceso del cliente, sorpresas
const COLS = ["tipo","familia","descripcion","proveedor","cantidad","unidad","dias","precio_unit","documento","tipo_documento","fecha_documento","fase","sede","origen"];
const ALIAS = {"concepto":"descripcion","partida":"descripcion","descripción":"descripcion","precio":"precio_unit","precio unitario":"precio_unit","€/ud":"precio_unit","días":"dias","ud":"unidad","uds":"cantidad","cant":"cantidad","factura":"documento","nº":"documento","numero":"documento","número":"documento","doc":"documento","tipo documento":"tipo_documento","fecha":"fecha_documento","proveedor/cliente":"proveedor","tercero":"proveedor","fila":"origen","línea":"origen","linea":"origen","página":"origen","pagina":"origen","importe":"importe","total":"importe","base":"importe"};
const TDOC = {presupuesto_proveedor:"Presupuesto de proveedor",factura_recibida:"Factura recibida",liquidacion:"Liquidación",presupuesto_venta:"Presupuesto de venta",factura_emitida:"Factura emitida",otro:"Otro"};
// Mismas reglas que leer_numero y leer_fecha en el servidor: «3.600» son tres mil seiscientos y 05/08 es 5 de agosto.
function leerNumero(t){
  let s = String(t??"").replace(/€|eur(os)?|\s/gi,"").replace("−","-");
  if(s==="") return { vacio:true, v:null };
  let duda = "";
  if(/^-?\d+$/.test(s)){}
  else if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) && !/^-?0\./.test(s)) s = s.replace(/\./g,"").replace(",",".");
  else if(/^-?\d{1,3}(,\d{3})+\.\d+$/.test(s) || /^-?\d{1,3}(,\d{3}){2,}$/.test(s)) s = s.replace(/,/g,"");
  else if(/^-?\d+,\d+$/.test(s)){ if(/^-?[1-9]\d{0,2},\d{3}$/.test(s)) duda = `«${String(t).trim()}» se lee con decimales, no como miles`; s = s.replace(",","."); }
  else if(/^-?\d+\.\d+$/.test(s)){}
  else return { mal:true, v:null };
  return { v:Number(s), duda };
}
function leerFecha(t){
  const s = String(t??"").trim(); if(!s) return { vacio:true, v:null };
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), a, me, d;
  if(m) [a,me,d] = [+m[1],+m[2],+m[3]];
  else { m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})$/); if(!m) return { mal:true, v:null }; [d,me,a] = [+m[1],+m[2],+m[3]]; if(a<100) a += 2000; }
  const f = new Date(Date.UTC(a,me-1,d)); if(f.getUTCMonth()!==me-1 || f.getUTCDate()!==d) return { mal:true, v:null };
  return { v:`${a}-${String(me).padStart(2,"0")}-${String(d).padStart(2,"0")}` };
}
// Celdas separadas por `sep`; respeta las comillas que pone Excel cuando la celda lleva un salto de línea o el separador.
function celdas(txt, sep){
  const out=[]; let fila=[], c="", q=false;
  for(let i=0;i<txt.length;i++){ const ch=txt[i];
    if(q){ if(ch==='"'){ if(txt[i+1]==='"'){ c+='"'; i++; } else q=false; } else c+=ch; }
    else if(ch==='"' && c==="") q=true;
    else if(ch===sep){ fila.push(c); c=""; }
    else if(ch==="\n"){ fila.push(c); out.push(fila); fila=[]; c=""; }
    else c+=ch; }
  fila.push(c); out.push(fila);
  return out.map(f=>f.map(x=>x.replace(/\s+/g," ").trim())).filter(f=>f.some(Boolean));
}
function parsePegado(txt){
  txt = txt.replace(/\r/g,""); if(!txt.trim()) return { filas:[], ignoradas:[], faltan:[] };
  const l1 = txt.trimStart().split("\n")[0];
  const sep = l1.includes("\t") ? "\t" : (l1.split(";").length >= l1.split(",").length ? ";" : ",");
  const cel = celdas(txt, sep), cab = cel[0].map(c=>c.toLowerCase());
  const conCab = cab.filter(c=>COLS.includes(c) || ALIAS[c]).length >= 2;
  const nombres = conCab ? cab.map(c=>ALIAS[c]||c) : COLS, vale = n => COLS.includes(n) || n==="importe";
  const filas = (conCab ? cel.slice(1) : cel).map(v=>{ const o={}; nombres.forEach((n,i)=>{ if(vale(n) && !o[n]) o[n]=v[i]??""; }); return o; });
  return { filas, ignoradas: conCab ? cel[0].filter((c,i)=>c && !vale(nombres[i])) : [], faltan: conCab ? ["descripcion","cantidad","precio_unit"].filter(c=>!nombres.includes(c)) : [] };
}
const norma = t => String(t??"").trim().toLowerCase();
// Revisa cada fila antes de importar: errores (no deja), dudas (avisa) y repetidas (ya están en el evento).
function revisarFilas(filas, hay, fams){
  const vistas = new Set();
  return filas.map((f,i)=>{
    const q=leerNumero(f.cantidad), di=leerNumero(f.dias), pu=leerNumero(f.precio_unit), fd=leerFecha(f.fecha_documento), im=leerNumero(f.importe);
    const t0=norma(f.tipo)||"compra", t={coste:"compra",gasto:"compra",c:"compra",compra:"compra",ingreso:"venta",i:"venta",v:"venta",venta:"venta"}[t0], td=norma(f.tipo_documento);
    const mal=[], duda=[];
    if(!f.descripcion) mal.push("falta la descripción");
    if(!t) mal.push(`tipo «${f.tipo}» no válido`);
    if(td && !TDOC[td]) mal.push(`tipo_documento «${f.tipo_documento}» no válido`);
    [["cantidad",q],["dias",di],["precio_unit",pu]].forEach(([k,x])=>{ if(x.mal) mal.push(`no se entiende «${f[k]}» en ${k}`); if(x.duda) duda.push(x.duda); });
    if(fd.mal) mal.push(`no se entiende la fecha «${f.fecha_documento}»`);
    const r={ n:i+1, f, tipo:t, q:q.v??1, di:di.v??1, pu:pu.v??0, fecha:fd.v, mal, duda };
    r.importe = r.q*r.di*r.pu;
    if(!pu.mal && !r.pu) duda.push("precio 0");
    if(r.importe<0) duda.push("importe negativo");
    if(im.v!=null && Math.abs(im.v-r.importe)>0.02+Math.abs(r.importe)*0.001) duda.push(`en tu Excel el importe es ${eur2(im.v)}`);
    if(f.documento && t==="compra" && !td) duda.push("sin tipo_documento: contará como factura");
    if(f.documento && !f.origen) duda.push("sin origen");
    if(f.familia && !fams.includes(f.familia.toUpperCase())) duda.push("familia fuera de la base: no se compara");
    const igual = (a,b)=>!norma(a)||!norma(b)||norma(a)===norma(b);
    r.repetida = hay.some(l=>l.tipo===t && norma(l.descripcion)===norma(f.descripcion) && Number(l.cantidad)===r.q && Number(l.dias)===r.di && Number(l.precio_unit)===r.pu
      && norma(l.documentos?.numero)===norma(f.documento) && igual(l.proveedor,f.proveedor) && igual(l.origen,f.origen) && (!td || !l.documentos || l.documentos.tipo===td));
    const k=[t,norma(f.descripcion),r.q,r.di,r.pu,norma(f.documento),norma(f.proveedor),norma(f.origen)].join("|");
    if(vistas.has(k)) duda.push("igual que otra fila de este pegado"); vistas.add(k);
    return r;
  });
}
const conComa = n => String(n).replace(".",",");
// Lo escrito y no guardado se conserva al cambiar de pestaña (solo en memoria) y se avisa antes de cerrar la página.
const borrador = (k,v)=>{ S.cache.b = S.cache.b||{}; if(v!==undefined){ if(v===null) delete S.cache.b[k]; else S.cache.b[k]=v; } return S.cache.b[k]; };
window.addEventListener("beforeunload", e=>{ if(Object.keys(S.cache.b||{}).length) e.preventDefault(); });
async function tabCargar(p, panel){
  const org = p.organizaciones || {};
  const real = !org.es_demo;
  const [{ data:cat }, { data:hay, error:eh }] = await Promise.all([ sb.rpc("catalogo_familias"), sb.from("lineas").select("*, documentos(numero,tipo)").eq("proyecto_id",p.id) ]);
  if(eh) return panel.innerHTML=`<div class="card err">${esc(frase(eh))}</div>`;
  const conLote = (hay||[]).filter(l=>l.lote).sort((a,b)=>String(b.creado).localeCompare(String(a.creado)));
  const ultimo = conLote.length ? conLote.filter(l=>l.lote===conLote[0].lote) : [];
  const fams = (cat||[]).map(c=>c.familia);
  panel.innerHTML = `<div>
    <div class="card"><h2>1 · NDA y acceso del cliente</h2>
      ${real ? (org.nda_firmado ? `<p><span class="pill confirmado">NDA firmado</span></p>` : `<p><span class="pill alta">Sin NDA</span> No se pueden cargar documentos ni dar acceso.</p><button class="btn" id="nda">Marcar NDA firmado (ya lo tengo firmado)</button>`) : `<p class="msg">Organización de demostración.</p>`}
      <form id="fa" class="frm" style="margin-top:14px"><label>Correo del cliente<input type="email" name="email" required placeholder="cliente@empresa.es"></label><label>Nombre<input name="nombre" placeholder="Opcional"></label><button class="btn">Dar acceso (verá solo su organización)</button><div class="msg" id="fam"></div></form>
      <p class="msg">El cliente entra en app.brainstreaming.tech con su correo y un enlace; sin contraseña.</p>
    </div>
  </div>
  <div class="card" style="margin-top:14px"><h2>2 · Pegar líneas desde Excel</h2>
    <p class="msg">Copia las filas en Excel (con o sin cabecera) y pégalas aquí. Columnas en este orden si no hay cabecera: <span class="mono">${COLS.join(" · ")}</span>. «tipo» = compra (coste) o venta (ingreso). Los documentos se crean por su número y proveedor, y las sedes por su nombre. «3.600» son tres mil seiscientos y las fechas van en día/mes/año. <b>Precios siempre sin IVA.</b></p>
    <p class="msg"><b>origen</b> es la prueba que verá el cliente: «línea 4», «página 2». <b>tipo_documento</b>: pon presupuesto_proveedor en los presupuestos; si hay factura de la misma partida, el presupuesto no suma. Si el proveedor facturó otra cosa, te preguntará en «Líneas y documentos». <b>Entradas, accesos y cashless:</b> familia ENTRADAS_ACCESOS, con la comisión en euros por entrada y el porcentaje en la descripción.</p>
    <textarea id="tx" rows="8" placeholder="tipo	familia	descripcion	proveedor	cantidad	unidad	dias	precio_unit	documento">${esc(borrador("tx"+p.id)||"")}</textarea>
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn" id="prev">Previsualizar</button><button class="btn pri" id="imp" disabled>Importar y recalcular avisos</button><a class="btn ghost" href="#/p/${p.id}/cierre">Ver cierre</a></div>
    <div id="pv" style="margin-top:12px"></div>${ultimo.length?`<p class="msg" id="ult">Última importación: ${ultimo.length} línea${ultimo.length>1?"s":""}, ${new Date(ultimo[0].creado).toLocaleString("es-ES",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}. <button class="btn sm" id="deshacer">Deshacerla</button></p>`:""}
    <details style="margin-top:10px"><summary class="msg">Familias de la base de precios (${fams.length}) y unidades</summary><div class="msg mono" style="line-height:1.8">${(cat||[]).map(c=>`${esc(c.familia)} <span style="opacity:.6">(${(c.unidades||[]).map(esc).join(", ")})</span>`).join("<br>")}</div></details>
  </div>
    <div class="card" style="margin-top:14px"><h2>3 · Sorpresas del evento</h2>
      <form id="fi" class="frm"><label>Qué pasó<input name="titulo" required placeholder="Ej.: segundo grupo electrógeno a última hora"></label><label>Detalle<input name="detalle"></label>
      <div class="grid g2"><label>Importe estimado (€)<input name="importe_est" type="number" step="0.01"></label><label>Quién lo paga<select name="asume"><option value="nosotros">nosotros</option><option value="proveedor">proveedor</option><option value="recinto">recinto</option><option value="seguro">seguro</option><option value="no_se">sin decidir</option></select></label></div>
      <button class="btn">Añadir sorpresa</button><div class="msg" id="fim"></div></form>
    </div>
`;
  const nda = $("#nda"); if(nda) nda.onclick = async ()=>{ if(!confirm("¿Confirmas que el NDA con esta organización está firmado por ambas partes?")) return; const { error } = await sb.rpc("marcar_nda",{ oid: org.id, firmado: true }); if(error) alert(frase(error)); else renderProyecto(p.id,"cargar"); };
  $("#fa").onsubmit = async e=>{ e.preventDefault(); const f=Object.fromEntries(new FormData(e.target).entries()); $("#fam").className="msg"; $("#fam").textContent="Creando acceso…";
    const { data, error } = await sb.functions.invoke("invitar-cliente", { body:{ email:f.email, nombre:f.nombre||undefined, org_id: org.id } });
    if(error){ let m=""; try{ m=(await error.context.json()).error||m; }catch(_){} $("#fam").className="msg err"; $("#fam").textContent=m||frase(error); return; }
    $("#fam").textContent = `Hecho: ${data.email} ${data.existente?"(ya existía) ":""}tiene acceso a ${data.org}. Avísale de que entre en app.brainstreaming.tech.`; e.target.reset(); };
  $("#fi").onsubmit = async e=>{ e.preventDefault(); const f=Object.fromEntries(new FormData(e.target).entries());
    const { error } = await sb.from("incidencias").insert({ proyecto_id:p.id, titulo:f.titulo, detalle:f.detalle||null, importe_est:f.importe_est?Number(f.importe_est):null, asume:f.asume, estado:"abierta" });
    $("#fim").className = error?"msg err":"msg"; $("#fim").textContent = error?frase(error):"Añadida. Se verá en «Avisos y sorpresas»."; if(!error) e.target.reset(); };
  $("#tx").oninput = e=>{ borrador("tx"+p.id, e.target.value.trim()?e.target.value:null); $("#pv").innerHTML=""; $("#imp").disabled=true; };
  let filas = [];
  const listo = ()=>{ const van = filas.filter(r=>!r.repetida || $("#rep")?.checked); $("#imp").disabled = !van.length || filas.some(r=>r.mal.length) || !$("#siniva")?.checked; return van; };
  $("#prev").onclick = ()=>{
    const pg = parsePegado($("#tx").value); filas = revisarFilas(pg.filas, hay||[], fams);
    if(!filas.length){ $("#pv").innerHTML = `<p class="msg">No hay filas. Copia el rango en Excel y pégalo arriba.</p>`; $("#imp").disabled=true; return; }
    const suma = t => filas.filter(r=>r.tipo===t && !r.repetida).reduce((a,r)=>a+(r.importe||0),0), mal=filas.filter(r=>r.mal.length).length, dud=filas.filter(r=>r.duda.length&&!r.mal.length).length, rep=filas.filter(r=>r.repetida).length;
    $("#pv").innerHTML = `<p class="msg"><b>Compara estos totales con el papel.</b> ${filas.length} filas · costes ${eur2(suma("compra"))} · ingresos ${eur2(suma("venta"))}${mal?` · <span class="neg">${mal} con fallo: corrígelas para poder importar</span>`:""}${dud?` · <span class="mid">${dud} para mirar</span>`:""}</p>
    ${pg.faltan.length?`<p class="msg neg">No encuentro la columna ${pg.faltan.map(esc).join(", ")}. Revisa la cabecera.</p>`:""}
    ${pg.ignoradas.length?`<p class="msg mid">Columnas que no se usan: ${pg.ignoradas.map(esc).join(", ")}.</p>`:""}
    <div style="overflow:auto;max-height:420px"><table><tr><th>Fila</th><th>Partida</th><th class="n">Cant.</th><th class="n">Días</th><th class="n">Precio</th><th class="n">Importe</th><th>Documento</th></tr>${filas.map(r=>`<tr><td>${r.n}</td><td>${esc(r.f.descripcion||"—")}<div class="meta" style="color:var(--tx2);font-size:12px">${esc(r.tipo==="venta"?"Ingreso":"Coste")}${r.f.familia?" · "+esc(r.f.familia):""}${r.f.proveedor?" · "+esc(r.f.proveedor):""}</div>${r.mal.length?`<div class="msg neg">${esc(r.mal.join(" · "))}</div>`:""}${r.repetida?`<div class="msg mid">Ya está en este evento</div>`:""}${r.duda.length?`<div class="msg mid">${esc(r.duda.join(" · "))}</div>`:""}</td><td class="n">${num(r.q)} ${esc(r.f.unidad||"ud")}</td><td class="n">${num(r.di)}</td><td class="n">${eur2(r.pu)}</td><td class="n">${eur2(r.importe)}</td><td>${r.f.documento?`<span class="mono">${esc(r.f.documento)}</span><div class="meta" style="color:var(--tx2);font-size:12px">${esc(TDOC[norma(r.f.tipo_documento)]||"")}${r.fecha?" "+fecha(r.fecha):""}</div>`:"—"}</td></tr>`).join("")}</table></div>
    <div class="frm">${rep?`<label class="chk"><input type="checkbox" id="rep"> Importar también las ${rep} que ya están (se sumarían otra vez)</label>`:""}
    <label class="chk"><input type="checkbox" id="siniva"> He comprobado que los precios van sin IVA</label></div>`;
    $("#siniva").onchange = listo; if(rep) $("#rep").onchange = listo; listo();
  };
  const deshacer = async ids=>{ if(!confirm(`Se borrarán ${ids.length} líneas de este evento y se recalcularán los avisos. No se puede recuperar. ¿Seguir?`)) return; const { error } = await sb.rpc("borrar_lineas",{ ids }); if(error) return alert(frase(error)); tabCargar(p, panel); };
  const du = $("#deshacer"); if(du) du.onclick = ()=>deshacer(ultimo.map(l=>l.id));
  $("#imp").onclick = async ()=>{
    const van = listo(); if($("#imp").disabled) return;
    $("#imp").disabled = true; $("#pv").insertAdjacentHTML("afterbegin", `<p class="msg" id="impm" role="status">Importando…</p>`);
    const { data, error } = await sb.rpc("importar_lineas", { pid:p.id, filas: van.map(r=>({ ...r.f, tipo:r.tipo, cantidad:conComa(r.q), dias:conComa(r.di), precio_unit:conComa(r.pu), fecha_documento:r.fecha||"", repetida:r.repetida?"si":"" })) });
    if(error){ $("#impm").className="msg err"; $("#impm").textContent="No se ha importado nada. "+frase(error); $("#imp").disabled=false; return; }
    borrador("tx"+p.id, null);
    const { data:n, error:ea } = await sb.rpc("calcular_avisos", { pid:p.id });
    await tabCargar(p, panel);
    $("#pv").innerHTML = `<p class="msg" role="status">Importadas ${data.lineas} líneas · ${data.documentos_nuevos} documentos nuevos${data.repetidas?` · ${data.repetidas} repetidas que no se han cargado`:""} · ${ea?`<span class="neg">los avisos no se han calculado: ${esc(frase(ea))}</span>`:`${n??0} avisos nuevos`}. <a href="#/p/${p.id}/lineas">Revisar las líneas →</a></p>`;
  };
}

async function tabCierre(p, panel){
  const { data:c, error } = await sb.rpc("cierre_proyecto", { pid:p.id });
  if(error) return panel.innerHTML=`<div class="card err">${esc(frase(error))}</div>`;
  const m = c.margen_pct; const cls = m>=20?"pos":m>=15?"mid":"neg";
  const maxF = Math.max(...(c.por_familia||[]).map(f=>f.importe),1);
  panel.innerHTML = `<div class="grid g3">
    <div class="card"><h3>Lo que entró</h3><div class="kpi">${eur(c.ingresos)}</div></div>
    <div class="card"><h3>Lo que salió</h3><div class="kpi">${eur(c.costes)}</div></div>
    <div class="card"><h3>Lo que te quedó</h3><div class="kpi ${cls}">${eur(c.resultado)}</div><div class="meta" style="color:var(--tx2)">margen ${pct(m)} sobre ingreso${c.resultado_corregido!=null&&c.resultado_corregido!==c.resultado?` · corregido con avisos confirmados: <b>${eur(c.resultado_corregido)}</b>`:""}</div></div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h2>Dónde se fue el dinero</h2><table>${(c.por_familia||[]).map(f=>`<tr><td>${esc(f.familia)}</td><td style="width:40%"><div class="bar"><i style="width:${Math.round(f.importe/maxF*100)}%"></i></div></td><td class="n">${eur(f.importe)}</td><td class="n" style="color:var(--tx2)">${pct(f.importe/c.costes*100)}</td></tr>`).join("")}</table></div>
    <div class="card"><h2>Por sede o fecha</h2><table><tr><th>Sede</th><th class="n">Entró</th><th class="n">Salió</th><th class="n">Quedó</th></tr>${(c.por_sede||[]).map(s=>`<tr><td>${esc(s.sede)}<div class="meta" style="color:var(--tx2);font-size:12px">${fecha(s.fecha)} · ${esc(s.ciudad||"")}${s.aforo?" · aforo "+s.aforo:""}</div></td><td class="n">${eur(s.ingresos)}</td><td class="n">${eur(s.costes)}</td><td class="n ${s.resultado>=0?"pos":"neg"}">${eur(s.resultado)}</td></tr>`).join("")}</table>
    <h2 style="margin-top:18px">Avisos</h2>
    <div class="grid g3"><div><h3>Detectados</h3><div class="kpi small">${c.avisos?.detectados??0}<span class="u">${eur(c.avisos?.eur_detectado)}</span></div></div><div><h3>Confirmados</h3><div class="kpi small pos">${c.avisos?.confirmados??0}<span class="u">${eur(c.avisos?.eur_confirmado)}</span></div></div><div><h3>Sorpresas</h3><div class="kpi small mid">${c.incidencias?.n??0}<span class="u">${eur(c.incidencias?.eur_nosotros)} asumidas</span></div></div></div>
    <p class="msg">Lo detectado es una pista; solo lo confirmado cuenta. <a href="#/p/${p.id}/mes">Revisar avisos →</a></p></div>
  </div>`;
}

async function tabPlan(p, panel, admin){
  const { data:planes, error } = await sb.from("planes").select("*").eq("basado_en", p.id).order("creado",{ascending:false});
  if(error) return panel.innerHTML=`<div class="card err">${esc(frase(error))}</div>`;
  if(!planes?.length){
    panel.innerHTML = `<div class="card"><h2>Todavía no hay plan para el siguiente evento</h2><p class="sub">El plan parte del cierre: cada partida de este evento, con su precio de referencia donde hubo aviso confirmado, más un colchón de imprevistos.</p>${admin?`<button class="btn pri" id="gp">Generar plan con colchón del 8 %</button>`:`<p class="msg">Diego lo prepara tras el cierre.</p>`}</div>`;
    if(admin) $("#gp").onclick = async ()=>{ const { error } = await sb.rpc("generar_plan",{ pid:p.id, nombre_plan:`${p.nombre} · siguiente edición (previsión)`, colchon:8 }); if(error) alert(frase(error)); else tabPlan(p,panel,admin); };
    return;
  }
  const pl = planes[0];
  const [{ data:r, error:e1 }, { data:ls, error:e2 }] = await Promise.all([ sb.rpc("resumen_plan",{ plid:pl.id }), sb.from("plan_lineas").select("*").eq("plan_id",pl.id).order("importe",{ascending:false}) ]);
  if(e1||e2) return panel.innerHTML=`<div class="card err">${esc(frase(e1||e2))}</div>`;
  const res = r.resultado_previsto; const cls = res>=0 ? (res/(r.ingresos_previstos||1)>=0.15?"pos":"mid") : "neg";
  const rk = {asumir:"Asumir",vigilar:"Vigilar",mitigar:"Mitigar"};
  panel.innerHTML = `<div class="card" style="margin-bottom:14px"><h2>${esc(pl.nombre)}</h2><div class="meta" style="color:var(--tx2)">Estado: ${esc(pl.estado)} · colchón ${pct(r.colchon_pct)} ${pl.fecha_prevista?" · fecha prevista "+fecha(pl.fecha_prevista):""} · generado el ${new Date(pl.creado).toLocaleDateString("es-ES")}</div>${admin?`<button class="btn sm" id="gp2" style="margin-top:10px">Generar de nuevo con los avisos de hoy</button><div class="msg">El plan no cambia solo: si confirmas o descartas avisos después, genéralo otra vez. El anterior se conserva.</div>`:""}</div>
  <div class="grid g3">
    <div class="card"><h3>Ingresos previstos</h3><div class="kpi">${eur(r.ingresos_previstos)}</div><div class="msg">mismo nivel que el último evento; edítalo cuando tengas el presupuesto de venta</div></div>
    <div class="card"><h3>Costes previstos + colchón</h3><div class="kpi">${eur(r.costes_previstos+r.colchon_eur)}</div><div class="msg">${eur(r.costes_previstos)} + ${eur(r.colchon_eur)} de imprevistos</div></div>
    <div class="card"><h3>Lo que te va a quedar</h3><div class="kpi ${cls}">${eur(res)}</div><div class="msg">estimación con colchón, no garantía</div></div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h2>Riesgo por partida</h2><table><tr><th>Criterio</th><th class="n">Partidas</th><th class="n">Importe</th></tr>${(r.por_riesgo||[]).map(x=>`<tr><td><span class="pill ${x.riesgo==="mitigar"?"alta":x.riesgo==="vigilar"?"media":""}">${rk[x.riesgo]||esc(x.riesgo)}</span></td><td class="n">${x.n}</td><td class="n">${eur(x.importe)}</td></tr>`).join("")}</table>
    <p class="msg"><b>Asumir:</b> precio en línea con el sector. <b>Vigilar:</b> pide una segunda oferta antes de firmar. <b>Mitigar:</b> hubo aviso confirmado: ya va al precio de referencia; cámbialo de proveedor o negocia.</p></div>
    <div class="card"><h2>Partidas del plan</h2><table><tr><th>Partida</th><th>Riesgo</th><th class="n">Importe</th></tr>${(ls||[]).map(l=>`<tr><td>${esc(l.descripcion)}<div class="meta" style="color:var(--tx2);font-size:12px">${esc(l.familia)} · ${l.cantidad} ${esc(l.unidad)} × ${l.dias} d × ${eur2(l.precio_unit)}${l.nota?" · "+esc(l.nota):""}</div></td><td><span class="pill ${l.riesgo==="mitigar"?"alta":l.riesgo==="vigilar"?"media":""}">${rk[l.riesgo]||esc(l.riesgo)}</span></td><td class="n">${eur(l.importe)}</td></tr>`).join("")}</table></div>
  </div>`;
  const g2 = $("#gp2"); if(g2) g2.onclick = async ()=>{ g2.disabled=true; const { error } = await sb.rpc("generar_plan",{ pid:p.id, nombre_plan:pl.nombre, colchon:Number(pl.colchon_pct) }); if(error){ alert(frase(error)); g2.disabled=false; } else tabPlan(p,panel,admin); };
}

async function tabMes(p, panel, admin){
  const [{ data:av, error:e1 }, { data:inc, error:e2 }] = await Promise.all([
    sb.from("avisos").select("*").eq("proyecto_id",p.id).not("codigo","like","%-OLD").order("eur_riesgo",{ascending:false}),
    sb.from("incidencias").select("*").eq("proyecto_id",p.id).neq("estado","rechazada").order("importe_est",{ascending:false}) ]);
  if(e1||e2) return panel.innerHTML=`<div class="card err">${esc(frase(e1||e2))}</div>`;
  // De dónde sale cada referencia: interno. La tabla solo la lee el administrador (RLS).
  const org = {};
  if(admin && av?.length){ const { data:og } = await sb.from("avisos_origen").select("aviso_id,partida_ref,nivel,zona_ref").in("aviso_id", av.map(a=>a.id)); (og||[]).forEach(o=>{ org[o.aviso_id]=o; }); }
  const estados = [["confirmado","Confirmar"],["justificado","Justificar"],["no_aplica","No aplica"],["detectado","Reabrir"]];
  const asume = {nosotros:"lo asumimos nosotros",proveedor:"lo asume el proveedor",recinto:"lo asume el recinto",seguro:"va al seguro",no_se:"sin decidir"};
  panel.innerHTML = `<div class="grid g2">
    <div class="card"><h2>Avisos antes de firmar el siguiente</h2><p class="msg">Cada aviso compara una línea con la base de precios del sector o detecta un documento repetido. ${admin?"Confírmalo, justifícalo o descártalo.":"Si un aviso tiene explicación, justifícalo con una frase. Confirmarlo lo hace Diego contigo."}</p>
      ${admin?`<div style="margin:8px 0 4px"><button class="btn sm" id="recalc">Recalcular avisos</button></div>`:""}
      ${(av||[]).map(a=>`<div class="aviso"><div><div class="t"><span class="pill ${esc(a.severidad)}">${esc(a.severidad)}</span> <span class="tag">${esc(a.codigo)}</span> ${esc(a.titulo)}</div><div class="d">${esc(a.detalle||"")}</div>${org[a.id]?`<div class="d tag">Interno: «${esc(org[a.id].partida_ref)}» · zona ${esc(org[a.id].zona_ref)} · ${org[a.id].nivel?.startsWith("familia")?"media de la familia":"partida comparable"}</div>`:""}<div class="d">Riesgo: <b class="mono">${eur(a.eur_riesgo)}</b> · estado <span class="pill ${esc(a.estado)}">${esc(a.estado)}</span></div>${a.estado==="justificado"&&a.justificacion?`<div class="d">Justificación: ${esc(a.justificacion)}</div>`:""}</div>
        <div class="acts">${admin?estados.filter(([k])=>k!==a.estado).map(([k,l])=>`<button class="btn sm" data-a="${esc(a.id)}" data-e="${k}">${l}</button>`).join(""):(["detectado","justificado"].includes(a.estado)?`<button class="btn sm" data-a="${esc(a.id)}" data-e="justificado">${a.estado==="justificado"?"Cambiar justificación":"Justificar"}</button>`:"")}</div></div>`).join("")||`<div class="msg">Sin avisos.</div>`}
    </div>
    <div class="card"><h2>Sorpresas de este evento</h2><p class="msg">Gastos que no estaban en el presupuesto. Son la materia prima del colchón del próximo plan.</p>
      <table><tr><th>Qué pasó</th><th>Quién lo paga</th><th class="n">€</th></tr>${(inc||[]).map(i=>`<tr><td>${esc(i.titulo)}<div class="meta" style="color:var(--tx2);font-size:12px">${esc(i.detalle||"")}</div></td><td>${asume[i.asume]||esc(i.asume)}</td><td class="n">${eur(i.importe_est)}</td></tr>`).join("")||`<tr><td colspan="3" class="msg">Ninguna registrada.</td></tr>`}</table>
    </div></div>`;
  panel.querySelectorAll("button[data-a]").forEach(b=> b.onclick = async ()=>{
    const args = { aid:b.dataset.a, nuevo:b.dataset.e };
    if(b.dataset.e==="justificado"){
      const j = prompt(admin ? "Justificación (opcional):" : "¿Por qué este aviso tiene explicación? (obligatorio, máximo 2000 caracteres)");
      if(j===null) return;
      if(!admin && !j.trim()){ alert("Escribe la justificación."); return; }
      if(j.trim()) args.justificacion = j.trim().slice(0,2000);
    }
    b.disabled=true; const { error } = await sb.rpc("estado_aviso", args); if(error) alert(frase(error)); tabMes(p,panel,admin); });
  const rc = $("#recalc"); if(rc) rc.onclick = async ()=>{ rc.disabled=true; const { data, error } = await sb.rpc("calcular_avisos",{ pid:p.id }); if(error) alert(frase(error)); else tabMes(p,panel,admin); };
}

// ---------- ADMIN: hoja de revisión que recibe el cliente (se guarda como PDF desde el navegador)
// Lleva solo lo confirmado, lo que queda por revisar y lo justificado. Nunca los avisos orientativos, los descartados
// ni el origen de las referencias.
const ASUME_HOJA = {nosotros:"lo asumió la organización",proveedor:"lo asumió el proveedor",recinto:"lo asumió el recinto",seguro:"va al seguro",no_se:"sin acordar quién lo asume"};
const sinPunto = s => String(s||"").trim().replace(/[.\s]+$/,"");
function refDe(a, l){ // precio de referencia que usa el aviso: pagado − diferencia / unidades
  const u = Number(l.cantidad)*Number(l.dias); return u ? Number(l.precio_unit) - Number(a.eur_riesgo)/u : null;
}
const U_HOJA = u => ({"ud":"€","pack":"€","licencia":"€","ud/día":"€ por unidad y día","m²/evento":"€/m²","dia":"€/día"}[u] || `€/${u}`);
const num = v => (v==null||isNaN(v)) ? "—" : new Intl.NumberFormat("es-ES",{minimumFractionDigits:Number.isInteger(Math.round(v*100)/100)?0:2,maximumFractionDigits:2,useGrouping:"always"}).format(v);
const eurH = v => (v==null||isNaN(v)) ? "—" : new Intl.NumberFormat("es-ES",{maximumFractionDigits:0,useGrouping:"always"}).format(v)+"\u00a0€";
// Números de documento sin partir al final de la línea (recibe texto ya escapado)
const entero = t => t.replace(/[A-Z0-9]+-[A-Z0-9]+(?:[-\/][A-Z0-9]+)*/g, m=>`<span class="h-nw">${m}</span>`);

function proponerPuntos(conf, inc, linea, docs){
  const out = [];
  for(const a of conf.filter(x=>x.codigo!=="D03")){ const l=linea[a.linea_id]; if(!l) continue;
    out.push(`La tarifa de «${l.descripcion}» antes del evento: se pagó a ${num(l.precio_unit)} ${U_HOJA(l.unidad)} y la referencia está en ${num(refDe(a,l))} ${U_HOJA(l.unidad)}.`); }
  for(const a of conf.filter(x=>x.codigo==="D03")){ const l=linea[a.linea_id]; if(!l) continue;
    const ds = Object.values(linea).filter(x=>x.tipo==="compra"&&x.descripcion.toLowerCase()===l.descripcion.toLowerCase()&&docs[x.documento_id]).map(x=>docs[x.documento_id].numero).filter(Boolean);
    out.push(`Que «${l.descripcion}» se cobre una sola vez${ds.length>1?`: aparece en ${ds.join(" y en ")}`:""}.`); }
  for(const i of inc) out.push(`Quién asume «${sinPunto(i.titulo)}» si se repite${i.importe_est?` (esta vez, ${eurH(i.importe_est)} estimados, ${ASUME_HOJA[i.asume]||"sin acordar quién lo asume"})`:""}.`);
  return out;
}

async function tabHoja(p, panel){
  const [rc, ra, rl, rd, ri, rp, rh, rb] = await Promise.all([
    sb.rpc("cierre_proyecto",{ pid:p.id }),
    sb.from("avisos").select("*").eq("proyecto_id",p.id).not("codigo","like","%-OLD").order("eur_riesgo",{ascending:false}),
    sb.from("lineas").select("*").eq("proyecto_id",p.id),
    sb.from("documentos").select("*").eq("proyecto_id",p.id),
    sb.from("incidencias").select("*").eq("proyecto_id",p.id).in("estado",["abierta","aprobada"]).order("importe_est",{ascending:false}),
    sb.from("planes").select("*").eq("basado_en",p.id).order("creado",{ascending:false}).limit(1),
    sb.from("hojas_revision").select("comentario,puntos").eq("proyecto_id",p.id).maybeSingle(),
    sb.rpc("cobertura_referencia",{ pid:p.id }) ]);
  const err = [rc,ra,rl,rd,ri,rp,rh,rb].find(x=>x.error); if(err) return panel.innerHTML=`<div class="card err">${esc(frase(err.error))}</div>`;
  const c = rc.data, inc = ri.data||[], pl = rp.data?.[0];
  const linea = Object.fromEntries((rl.data||[]).map(l=>[l.id,l])), docs = Object.fromEntries((rd.data||[]).map(d=>[d.id,d]));
  let plan = null; if(pl){ const r = await sb.rpc("resumen_plan",{ plid:pl.id }); if(r.error) return panel.innerHTML=`<div class="card err">${esc(frase(r.error))}</div>`; plan = r.data; }
  const noCuenta = new Set(c.no_cuentan||[]), cob = rb.data||{};
  const av = (ra.data||[]).filter(a=>!noCuenta.has(a.linea_id));
  const conf = av.filter(a=>a.estado==="confirmado"), det = av.filter(a=>a.estado==="detectado"&&Number(a.eur_riesgo)>0), just = av.filter(a=>a.estado==="justificado"&&Number(a.eur_riesgo)>0);
  const filas = [...conf,...det,...just];
  const suma = conf.reduce((s,a)=>s+Number(a.eur_riesgo),0);
  const notas = av.filter(a=>a.estado==="detectado"&&!(Number(a.eur_riesgo)>0)).length;
  const demo = p.organizaciones?.es_demo;
  // Prueba de cada partida señalada: documento y sitio exacto. Sin ella no se puede sacar el PDF.
  const clave = t => String(t||"").trim().toLowerCase();
  const pruebaDe = a => { const l = linea[a.linea_id]; if(!l) return [];
    return a.codigo!=="D03" ? [l] : Object.values(linea).filter(x=>x.tipo==="compra"&&x.documento_id&&!noCuenta.has(x.id)&&clave(x.descripcion)===clave(l.descripcion)); };
  const sinProbar = [...new Map(filas.flatMap(a=>{ const ls=pruebaDe(a); return ls.length?ls.filter(l=>!docs[l.documento_id]?.numero||!l.origen).map(l=>[l.id,l]):[[a.id,{descripcion:a.titulo}]]; })).values()];
  const cita = l => { const d=docs[l.documento_id]; return `<span class="h-nw">${esc(d?.numero||"sin documento")}</span>${l.origen?", "+esc(/^\d+$/.test(l.origen)?"línea "+l.origen:l.origen):""}`; };
  const n1 = (n,uno,varios)=>`${n} ${n===1?uno:varios}`;
  const recuento = `${cob.comparadas?`De ${n1(cob.partidas,"partida","partidas")} de coste, he podido comparar ${cob.comparadas} con precios de referencia.`:"No he podido comparar ninguna partida con precios de referencia."} ${filas.length?`Señalo ${filas.length}.`:"No señalo ninguna."}${cob.sin_referencia&&cob.comparadas?` De ${cob.sin_referencia===1?"la otra":`las otras ${cob.sin_referencia}`} no tengo precios suficientes: no digo si ${cob.sin_referencia===1?"es cara":"son caras"}.`:""}`;
  // Sobre qué cantidad sale la diferencia, para poder rehacer la cuenta con el papel.
  const sobre = l => { const q=Number(l.cantidad), d=Number(l.dias); return l.unidad==="h" ? `${num(q*d)} h` : /día/.test(l.unidad)||l.unidad==="dia" ? `${num(q)} × ${num(d)} día${d===1?"":"s"}` : q*d!==1 ? `${num(q)}${d!==1?` × ${num(d)}`:""} ${l.unidad==="ud"?"unidades":l.unidad}` : ""; };
  const nRef = {}; if(filas.length){ const { data:og } = await sb.from("avisos_origen").select("aviso_id,n").in("aviso_id", filas.map(a=>a.id)); (og||[]).forEach(o=>{ nRef[o.aviso_id]=o.n; }); }
  const guardada = borrador("h"+p.id) || rh.data || {};
  // El plan se queda como estaba si después cambian líneas o avisos: la hoja no puede mezclar las dos cosas.
  const holgura = 1 + conf.reduce((s,a)=>{ const l=linea[a.linea_id]; return s+(l?0.005*Number(l.cantidad)*Number(l.dias):0); },0);
  const planViejo = !!plan && (Math.abs(Number(plan.costes_previstos)-(Number(c.costes)-suma))>holgura || Math.abs(Number(plan.ingresos_previstos)-Number(c.ingresos))>1);
  const porDecidir = (c.por_decidir||[]).length, vacia = !(rl.data||[]).length;
  const noPDF = vacia || !!sinProbar.length || planViejo || !!porDecidir;
  const avisosAdmin = [
    vacia ? "Este evento no tiene líneas: no hay hoja que sacar." : "",
    porDecidir ? `${porDecidir} partida${porDecidir>1?"s":""} de presupuesto sin decidir si suma${porDecidir>1?"n":""}. Decídelo en «Líneas y documentos» para poder guardar el PDF.` : "",
    planViejo ? "El plan es anterior a los últimos cambios y sus cifras no coinciden. Actualízalo para poder guardar el PDF." : "",
    det.length ? `${det.length} aviso${det.length>1?"s":""} por revisar: saldrá${det.length>1?"n":""} como «Por revisar» y no cuenta${det.length>1?"n":""}. Lo normal es confirmarlos o descartarlos antes de enviar.` : "",
    notas ? `${notas} orientativo${notas>1?"s":""} sin decidir: no sale${notas>1?"n":""} en la hoja.` : "",
    pl ? "" : "Todavía no hay plan: la hoja saldrá sin «Lo que te va a quedar». Genéralo en la pestaña Plan.",
    sinProbar.length ? `${sinProbar.length} sin documento o sin línea: complétalo abajo para poder guardar el PDF.` : "",
    (!demo && !p.organizaciones?.nda_firmado) ? "Esta organización no tiene el NDA firmado." : "" ].filter(Boolean);
  const EST = {confirmado:"Confirmado",detectado:"Por revisar",justificado:"Justificado"};
  const fila = a => { const l = linea[a.linea_id]||{}; const dup = a.codigo==="D03";
    return `<tr><td><b>${esc(l.descripcion||a.titulo)}</b><span class="h-s">${dup?"Cobrada en más de un documento":`Pagado a ${num(l.precio_unit)} ${esc(U_HOJA(l.unidad))} · referencia ${num(refDe(a,l))} ${esc(U_HOJA(l.unidad))}${nRef[a.id]>=3?` (${nRef[a.id]} precios)`:""}${sobre(l)?` · sobre ${esc(sobre(l))}`:""}`}</span><span class="h-s">Prueba: ${pruebaDe(a).map(cita).join(" y ")||"sin documento"}</span>${a.estado==="justificado"&&a.justificacion?`<span class="h-s">Motivo: ${esc(a.justificacion)}</span>`:""}</td><td>${EST[a.estado]}</td><td class="h-n">${a.estado==="confirmado"?"":"("}+${eurH(a.eur_riesgo)}${a.estado==="confirmado"?"":")"}</td></tr>`; };
  panel.innerHTML = `<div class="card noprint" style="margin-bottom:14px"><h2>Hoja para el cliente</h2>
    <p class="msg">Escribe los puntos, guarda y pulsa «Guardar como PDF». En la ventana de impresión elige «Guardar como PDF», tamaño A4 y sin encabezados ni pies.</p>
    ${avisosAdmin.map(t=>`<p class="msg mid">${esc(t)}</p>`).join("")}
    ${sinProbar.length?`<form id="h-pru" class="frm">${sinProbar.map(l=>docs[l.documento_id]?.numero?`<label>Dónde está «${esc(l.descripcion)}» en ${esc(docs[l.documento_id].numero)}<input data-l="${esc(l.id)}" maxlength="120" placeholder="línea 4, página 2…"></label>`:`<p class="msg neg">«${esc(l.descripcion)}» no tiene documento. Descarta el aviso o importa la partida con su documento.</p>`).join("")}<button class="btn">Guardar las pruebas</button></form>`:""}
    ${planViejo?`<button class="btn" id="h-plan">Actualizar el plan</button>`:""}
    <div class="frm"><label>Comentario tuyo para el cliente (opcional)<textarea id="h-com" rows="3" maxlength="1200">${esc(guardada.comentario||"")}</textarea></label>
    <label>Qué dejar por escrito antes de firmar (un punto por línea)<textarea id="h-pun" rows="7" maxlength="4000">${esc(guardada.puntos||"")}</textarea></label></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="h-prop">Proponer puntos con los datos</button><button class="btn" id="h-save">Guardar</button><button class="btn pri" id="h-pdf" ${noPDF?"disabled":""}>Guardar como PDF</button></div><div class="msg" id="h-msg" role="status"></div></div>
  <article class="hoja" id="hoja" aria-label="Vista previa de la hoja">
    <header class="h-cab"><div><p class="h-marca">Brain Streaming</p><p class="h-tipo">Hoja de revisión</p></div><p class="h-fecha">${new Date().toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}</p></header>
    ${demo?`<p class="h-demo">Ejemplo con datos ficticios. Ninguna cifra corresponde a un cliente real.</p>`:""}
    <h2 class="h-t">${esc(p.nombre)}</h2>
    <p class="h-s">${esc(p.organizaciones?.nombre||"")} · ${fecha(p.fecha_inicio)}${p.fecha_fin&&p.fecha_fin!==p.fecha_inicio?" a "+fecha(p.fecha_fin):""} · ${(rd.data||[]).length} documentos y ${(rl.data||[]).length} líneas revisadas · Importes sin IVA</p>
    <section><h3>Lo que te quedó</h3>
      <div class="h-kpis"><div><span>Entró</span><b>${eurH(c.ingresos)}</b></div><div><span>Salió</span><b>${eurH(c.costes)}</b></div><div class="on"><span>Quedó</span><b>${eurH(c.resultado)}</b></div><div><span>Por encima o repetido</span><b>${eurH(suma)}</b></div></div>
      <p>${suma>0?`Sin esos <b>${eurH(suma)}</b> te habrían quedado <b>${eurH(Number(c.resultado)+suma)}</b>. Abajo está de dónde salen.`:"No hay nada confirmado por encima de la referencia ni repetido."}</p>
      <p id="h-vcom"></p></section>
    <section><h3>Partidas señaladas</h3><p>${recuento}</p>${filas.length?`<table><thead><tr><th>Partida</th><th>Estado</th><th class="h-n">Diferencia</th></tr></thead><tbody>${filas.map(fila).join("")}</tbody></table><p class="h-s">«Confirmado» es lo que he comprobado en tus documentos.${det.length||just.length?" Lo que va entre paréntesis no suma.":""} La referencia es el precio habitual del sector: estar por encima puede tener su motivo.</p>`:""}</section>
    ${inc.length?`<section><h3>Lo que no estaba en el presupuesto</h3><table><thead><tr><th>Qué pasó</th><th>Quién lo paga</th><th class="h-n">Estimado</th></tr></thead><tbody>${inc.map(i=>`<tr><td><b>${esc(i.titulo)}</b>${i.detalle?`<span class="h-s">${esc(i.detalle)}</span>`:""}</td><td>${esc(ASUME_HOJA[i.asume]||"")}</td><td class="h-n">${eurH(i.importe_est)}</td></tr>`).join("")}</tbody></table><p class="h-s">Importes estimados. Esta lista va aparte: no está sumada en las cifras de arriba.</p></section>`:""}
    ${plan?`<section><h3>Lo que te va a quedar del siguiente</h3><table><tbody><tr><td>Ingresos, los mismos del último evento</td><td class="h-n">${eurH(plan.ingresos_previstos)}</td></tr><tr><td>Costes, ya sin lo que iba por encima o repetido</td><td class="h-n">−${eurH(plan.costes_previstos)}</td></tr><tr><td>Colchón para imprevistos (${pct(plan.colchon_pct)} de los costes)</td><td class="h-n">−${eurH(plan.colchon_eur)}</td></tr><tr class="h-tot"><td>Te quedaría, gastando todo el colchón</td><td class="h-n">${eurH(plan.resultado_previsto)}</td></tr></tbody></table><p>Si no hace falta el colchón, te quedarían <b>${eurH(Number(plan.ingresos_previstos)-Number(plan.costes_previstos))}</b>.</p><p class="h-s">Son estimaciones, no garantías.</p></section>`:""}
    <section id="h-spun"><h3>Qué dejar por escrito antes de firmar</h3><ol id="h-vpun"></ol></section>
    <p><b>¿Vas a firmar el siguiente?</b> Mándame los presupuestos antes: diego@brainstreaming.es</p>
    <footer><p>Revisado por Diego Mato, producción técnica de eventos en directo · brainstreaming.tech</p><p>Compara tus documentos con los precios de referencia de Brain Streaming. No es contabilidad ni sustituye a la gestoría. Documento confidencial.</p></footer>
  </article>`;
  const com = $("#h-com"), pun = $("#h-pun"), msg = t=>{ $("#h-msg").textContent=t; };
  const puntos = ()=> pun.value.split("\n").map(x=>x.replace(/^\s*(?:[-•·]|\d+[.)])\s+/,"").trim()).filter(Boolean);
  const ver = ()=>{ $("#h-vcom").textContent = com.value.trim(); $("#h-vcom").hidden = !com.value.trim(); const ps=puntos(); $("#h-vpun").innerHTML = ps.map(x=>`<li>${entero(esc(x))}</li>`).join(""); $("#h-spun").hidden = !ps.length; };
  com.oninput = pun.oninput = ()=>{ borrador("h"+p.id,{ comentario:com.value, puntos:pun.value }); ver(); msg("Cambios sin guardar."); }; ver(); if(borrador("h"+p.id)) msg("Cambios sin guardar.");
  const hp = $("#h-plan"); if(hp) hp.onclick = async ()=>{ hp.disabled=true; const { error } = await sb.rpc("generar_plan",{ pid:p.id, nombre_plan:pl.nombre, colchon:Number(pl.colchon_pct) }); if(error){ msg("No se ha actualizado. "+frase(error)); hp.disabled=false; } else tabHoja(p, panel); };
  $("#h-prop").onclick = ()=>{ const ya=puntos(); const nuevos=proponerPuntos(conf,inc,Object.fromEntries(Object.entries(linea).filter(([k])=>!noCuenta.has(k))),docs).filter(x=>!ya.includes(x)); pun.value=[...ya,...nuevos].join("\n"); if(nuevos.length) borrador("h"+p.id,{ comentario:com.value, puntos:pun.value }); ver(); msg(nuevos.length?`${nuevos.length} puntos propuestos: repásalos y guarda.`:"No hay puntos nuevos que proponer."); };
  const guardar = async ()=>{ const hoja={ comentario:com.value.trim(), puntos:pun.value.trim() }; const { data, error } = await sb.from("hojas_revision").upsert({ proyecto_id:p.id, comentario:hoja.comentario, puntos:hoja.puntos, actualizado:new Date().toISOString() }, { onConflict:"proyecto_id" }).select("proyecto_id"); if(error||!data?.length){ msg("No se ha guardado: "+(error?frase(error):"sin permiso")); return false; } borrador("h"+p.id,null); msg("Guardado."); return true; };
  $("#h-save").onclick = guardar;
  const fp = $("#h-pru"); if(fp) fp.onsubmit = async e=>{ e.preventDefault();
    for(const i of fp.querySelectorAll("input[data-l]")){ const v=i.value.trim(); if(!v) continue;
      const { data, error } = await sb.from("lineas").update({ origen:v }).eq("id",i.dataset.l).select("id");
      if(error||!data?.length) return msg("No se ha guardado: "+(error?frase(error):"sin permiso")); }
    if(await guardar()) tabHoja(p, panel); };
  $("#h-pdf").onclick = async ()=>{ if(!await guardar()) return; const t=document.title; await Promise.all(['700 20px Aleo','400 14px Poppins','600 14px Poppins'].map(f=>document.fonts.load(f).catch(()=>{}))); document.title = `Hoja de revision - ${p.nombre}`.replace(/[^\p{L}\p{N} ._-]/gu,"").trim(); window.print(); document.title=t; };
}

async function tabLineas(p, panel, admin){
  const [{ data:ls, error:e1 }, { data:docs, error:e2 }, { data:ci, error:e3 }] = await Promise.all([
    sb.from("lineas").select("*, documentos(numero,tipo)").eq("proyecto_id",p.id).order("tipo").order("importe",{ascending:false}),
    sb.from("documentos").select("*").eq("proyecto_id",p.id).order("fecha"),
    sb.rpc("cierre_proyecto",{ pid:p.id }) ]);
  if(e1||e2||e3) return panel.innerHTML=`<div class="card err">${esc(frase(e1||e2||e3))}</div>`;
  const noCuenta = new Set(ci?.no_cuentan||[]), decidir = new Set(ci?.por_decidir||[]);
  const compra = (ls||[]).filter(l=>l.tipo==="compra"), venta=(ls||[]).filter(l=>l.tipo==="venta");
  const row = l => `<tr><td>${esc(l.descripcion)}<div class="meta" style="color:var(--tx2);font-size:12px">${esc(l.familia)}${l.proveedor?" · "+esc(l.proveedor):""}${l.documentos?" · "+esc(l.documentos.numero)+(l.origen?", "+esc(l.origen):""):" · sin documento"}${noCuenta.has(l.id)?` <span class="pill">${l.cuenta==="no"?"Marcada para que no sume":"Presupuesto ya facturado: no suma"}</span>`:""}</div>${admin&&decidir.has(l.id)?`<div class="msg mid">Este proveedor ya ha facturado, pero no veo esta partida en sus facturas. Ahora suma.</div><button class="btn sm" data-c="si" data-l="${esc(l.id)}">Es un gasto aparte: suma</button> <button class="btn sm" data-c="no" data-l="${esc(l.id)}">Ya está en la factura: no suma</button>`:""}${admin?`<div style="margin-top:4px"><button class="btn sm" data-ed="${esc(l.id)}" aria-label="Editar ${esc(l.descripcion)}">Editar</button> <button class="btn sm" data-del="${esc(l.id)}" aria-label="Borrar ${esc(l.descripcion)}">Borrar</button></div>`:""}</td><td class="n">${l.cantidad} ${esc(l.unidad)} × ${l.dias} d</td><td class="n">${eur2(l.precio_unit)}</td><td class="n">${eur(l.importe)}</td></tr>`;
  panel.innerHTML = `<div id="ed"></div>${admin&&decidir.size?`<div class="card" style="margin-bottom:14px"><p class="msg mid">${decidir.size} partida${decidir.size>1?"s":""} de presupuesto por decidir. Están marcadas abajo, en Costes o Ingresos.</p></div>`:""}<div class="card" style="margin-bottom:14px"><h2>Documentos (${docs?.length||0})</h2><div style="overflow-x:auto"><table><tr><th>Tipo</th><th>Número</th><th>Fecha</th><th>Tercero</th><th class="n">Base</th><th class="n">Total</th><th>Estado</th></tr>${(docs||[]).map(d=>`<tr><td>${TDOC[d.tipo]||esc(d.tipo)}${admin?` <button class="btn sm" data-doc="${esc(d.id)}" aria-label="Editar documento ${esc(d.numero||"")}">Editar</button>`:""}</td><td class="mono">${esc(d.numero||"")}</td><td>${fecha(d.fecha)}</td><td>${esc(d.tercero||"")}</td><td class="n">${eur2(d.base)}</td><td class="n">${eur2(d.total)}</td><td><span class="pill">${esc(d.estado)}</span></td></tr>`).join("")||`<tr><td colspan="7" class="msg">Ningún documento.</td></tr>`}</table></div>
</div>
  <div class="grid g2"><div class="card"><h2>Costes (${compra.length})</h2><div style="overflow-x:auto"><table><tr><th>Partida</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Importe</th></tr>${compra.map(row).join("")}</table></div></div>
  <div class="card"><h2>Ingresos (${venta.length})</h2><div style="overflow-x:auto"><table><tr><th>Concepto</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Importe</th></tr>${venta.map(row).join("")}</table></div></div></div>`;
  if(!admin) return;
  const otra = ()=>tabLineas(p, panel, admin), ed = $("#ed");
  const formu = (titulo, campos, nota, enviar)=>{
    ed.innerHTML = `<form class="card frm" id="fe" style="margin-bottom:14px"><h2>${esc(titulo)}</h2><div class="g2 grid">${campos.map(([k,l,v,op])=>`<label>${l}${op?`<select name="${k}">${Object.entries(op).map(([a,b])=>`<option value="${a}" ${a===(v||"")?"selected":""}>${b}</option>`).join("")}</select>`:`<input name="${k}" value="${esc(v??"")}">`}</label>`).join("")}</div><p class="msg">${nota}</p><div style="display:flex;gap:8px"><button class="btn pri">Guardar</button><button type="button" class="btn" id="fec">Cancelar</button></div><div class="msg" id="fem" role="status"></div></form>`;
    ed.scrollIntoView({ block:"start" }); $("#fe input").focus({ preventScroll:true }); $("#fec").onclick = ()=>{ ed.innerHTML=""; };
    $("#fe").onsubmit = async e=>{ e.preventDefault(); const f=Object.fromEntries(new FormData(e.target).entries()), malo=campos.find(([k])=>["cantidad","dias","precio_unit"].includes(k)&&leerNumero(f[k]).v==null) || campos.find(([k])=>k==="fecha"&&leerFecha(f[k]).mal);
      if(malo){ $("#fem").className="msg err"; $("#fem").textContent=`No se entiende «${f[malo[0]]}» en ${malo[1].toLowerCase()}.`; return; }
      const cambios = Object.fromEntries(campos.filter(([k,,v])=>f[k]!==String(v??"")).map(([k])=>[k,f[k]]));
      if(!Object.keys(cambios).length){ ed.innerHTML=""; return; }
      const { error } = await enviar(cambios, f); if(error){ $("#fem").className="msg err"; $("#fem").textContent="No se ha guardado. "+frase(error); } else otra(); };
  };
  const de = id => (ls||[]).find(l=>l.id===id);
  panel.querySelectorAll("[data-c]").forEach(b=>b.onclick = async ()=>{ b.disabled=true; const { error } = await sb.rpc("editar_linea",{ lid:b.dataset.l, d:{ cuenta:b.dataset.c } }); if(error){ alert(frase(error)); b.disabled=false; } else otra(); });
  panel.querySelectorAll("[data-del]").forEach(b=>b.onclick = async ()=>{ const l=de(b.dataset.del); if(!confirm(`¿Borrar «${l.descripcion}» (${eur2(l.importe)})? No se puede recuperar.`)) return; const { error } = await sb.rpc("borrar_lineas",{ ids:[l.id] }); if(error) alert(frase(error)); else otra(); });
  panel.querySelectorAll("[data-ed]").forEach(b=>b.onclick = ()=>{ const l=de(b.dataset.ed);
    formu(`Editar «${l.descripcion}»`, [["descripcion","Descripción",l.descripcion],["familia","Familia",l.familia],["proveedor","Proveedor",l.proveedor],["cantidad","Cantidad",conComa(l.cantidad)],["unidad","Unidad",l.unidad],["dias","Días",conComa(l.dias)],["precio_unit","Precio sin IVA",conComa(l.precio_unit)],["origen","Dónde está en el documento",l.origen],["cuenta","¿Suma?",l.cuenta,{"":"Automático",si:"Sí, siempre",no:"No"}]],
      "Si cambias descripción, familia, unidad, cantidad, días o precio, su aviso se calcula de nuevo y tendrás que volver a decidirlo.", cambios=>sb.rpc("editar_linea",{ lid:l.id, d:cambios })); });
  panel.querySelectorAll("[data-doc]").forEach(b=>b.onclick = ()=>{ const d=(docs||[]).find(x=>x.id===b.dataset.doc); const dia=d.fecha?d.fecha.split("-").reverse().join("/"):"";
    formu(`Editar documento ${d.numero||""}`, [["numero","Número",d.numero],["tipo","Tipo",d.tipo,TDOC],["fecha","Fecha (día/mes/año)",dia],["tercero","Proveedor o cliente",d.tercero]], "El tipo decide si sus líneas suman: un presupuesto con factura de la misma partida no suma.", (_,f)=>sb.rpc("editar_documento",{ did:d.id, d:f })); });
}

boot();
