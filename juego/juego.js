/* Lo que te queda · el juego. Margen Directo / Brain Streaming Tech.
   Un solo módulo. Sin dependencias. Lo único que sale de la página es la analítica con consentimiento (/demo/analitica.js)
   y, con CAPTACION activada, el envío del formulario de resultado al webhook de n8n. */
import {iniciar,vista} from '/demo/analitica.js';
import {logo,LOGO_W,LOGO_H} from './logo.js';
/* ===== AJUSTES ===== */
const CAPTACION=false;                       // false: el bloque de captación no se pinta y no se hace ninguna petición
const WEBHOOK='https://diegomato.app.n8n.cloud/webhook/bst-juego';
const URL_JUEGO='https://app.brainstreaming.tech/juego/';
const URL_REVISION='https://brainstreaming.tech/cierre/?utm_source=juego&utm_medium=juego&utm_campaign=juego-2027-01&utm_content=revision#empezar';
const URL_DEMO='https://app.brainstreaming.tech/demo/';
const URL_PRIVACIDAD='https://brainstreaming.tech/privacidad/';
// Analítica (GA4 con consentimiento: sin aceptar, gtag descarta todo). Nunca se envía el correo ni las cifras que escribe la persona.
const ev=(n,p)=>{try{if(window.gtag)window.gtag('event',n,{...p,transport_type:'beacon'})}catch(e){}};
/* ===== DATOS. Festival ficticio de tres días en Galicia, 6.000 personas al día. Cifras inventadas; las normas citadas son reales, resumidas para el juego. ===== */
const REB=.7,AFORO='6.000';
const OKF='Lo ofertado fue lo facturado.';
// Cada departamento juega su propia partida en el mismo festival. opción: {n, p, inc, lp (oculta), ex (extra posterior), por, ley{ref,txt,c,por}}
const LEY={
 seg32:{ref:'Ley 5/2014 de Seguridad Privada, art. 32.1.b',txt:'El control de identidad y de objetos personales solo lo hacen vigilantes de seguridad.'},
 seg6:{ref:'Ley 5/2014 de Seguridad Privada, art. 6.3',txt:'El personal de control de acceso no puede llevar uniformes que se confundan con los de seguridad privada.'},
 bt34:{ref:'REBT, ITC-BT-34 (instalaciones temporales)',txt:'Tomas y equipos al alcance del público con diferencial de 30 mA, cuadros IP45 en exterior y nada de ladrones.'},
 et34:{ref:'Estatuto de los Trabajadores, art. 34.3',txt:'Máximo 9 horas ordinarias al día y 12 horas de descanso entre jornadas.'},
 rd1215:{ref:'RD 1215/1997, anexo II 2.1',txt:'Solo conduce equipos automotores quien tiene formación específica.'},
 rd2177:{ref:'RD 2177/2004 (trabajos en altura)',txt:'Protección colectiva primero, y el montaje en altura lo dirige personal formado.'},
 g40:{ref:'Lei 10/2017 de Galicia, art. 40.2',txt:'El montaje exige un proyecto firmado por técnico competente y un responsable técnico del montaje.'},
 g8:{ref:'Lei 10/2017 de Galicia, art. 8',txt:'El seguro de responsabilidad civil es obligatorio para poder abrir.'},
 auto:{ref:'Orden INT/1068/2026, Directriz Básica de Autoprotección',txt:'Al aire libre con perímetro y 5.000 personas o más hace falta plan de autoprotección.'},
 mip:{ref:'MI-IP 03 (RD 1427/1997)',txt:'Los depósitos de combustible llevan bandeja o cubeto de retención.'}};
const L=(k,c,por)=>({...LEY[k],c,por});
const TRACK={
produccion:{rol:'Produces el festival',intro:`Montas un festival de tres días en Galicia, ${AFORO} personas al día. Ingresas 206.000 €; 110.000 € ya están comprometidos en artistas, permisos y promoción. Tienes 96.000 € para seis partidas y lo que sobre es tuyo.`,ing:206000,fijo:110000,d:[
{t:'Escenario',ico:'🏗',ref:'Escenario Layher cubierto de 15 × 10 m: 3.450 € sin IVA por evento en un pliego municipal de 2025; partida de escenarios de un ciclo público de 10 conciertos en 2026: 28.738 € sin IVA.',v:[
 {q:`Escenario principal de 14 × 12 m con cubierta. Tres días de evento y uno de montaje.`,o:[
  {n:'Escenarios Atlántico',p:9800,inc:['Transporte, montaje y desmontaje','Proyecto técnico firmado y responsable de montaje','Plataforma elevadora'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Escenarios do Norte',p:8200,inc:['Montaje y desmontaje','Proyecto técnico firmado'],lp:'Transporte y plataforma elevadora aparte.',ex:2600,por:'El transporte de ida y vuelta y la plataforma llegaron en otra factura.'},
  {n:'Tarimas Express',p:6900,inc:['Montaje y desmontaje','Transporte'],lp:'Sin proyecto técnico ni responsable de montaje.',ex:0,por:'',ley:L('g40',3900,'Proyecto de urgencia y un día de retraso en el montaje.')}]},
 {q:`Escenario principal de 14 × 12 m. Se desmonta la última noche, al terminar.`,o:[
  {n:'Escenarios do Norte',p:9400,inc:['Desmontaje nocturno incluido','Proyecto técnico y responsable de montaje','Transporte'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Escenarios Atlántico',p:9900,inc:['Proyecto técnico firmado','Transporte','Desmontaje en horario laboral'],lp:'Recargo nocturno no incluido.',ex:2400,por:'Desmontar de madrugada llevaba recargo nocturno de todo el equipo.'},
  {n:'Tarimas Express',p:7100,inc:['Transporte','Montaje y desmontaje','Proyecto técnico'],lp:'El montaje lo dirige el conductor del camión.',ex:0,por:'',ley:L('g40',3300,'Inspección previa: parada hasta que llega un responsable de montaje acreditado.')}]}]},
{t:'Sonido',ico:'🔊',ref:'Sonido e iluminación con técnicos de un ciclo municipal gallego de 11 conciertos en 2026: 113.031 € de presupuesto, unos 10.300 € por concierto.',v:[
 {q:`PA, monitores y técnicos para tres jornadas de 14 horas.`,o:[
  {n:'Son Directo',p:15900,inc:[`Sistema para ${AFORO} personas`,'Dos turnos de técnicos','Transporte y dietas'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Audio Costa',p:13400,inc:[`Sistema para ${AFORO} personas`,'Técnicos en jornada de 10 h','Transporte'],lp:'Horas extra según convenio.',ex:3700,por:'Cuatro horas extra al día, tres días, cinco técnicos.'},
  {n:'Meseta Sound',p:11800,inc:[`Sistema para ${AFORO} personas`,'Técnicos a jornada completa de 14 h','Transporte'],lp:'Un solo turno los tres días.',ex:0,por:'',ley:L('et34',4800,'Inspección de Trabajo en la segunda jornada: relevo de urgencia y acta.')}]},
 {q:`PA para ${AFORO} personas y dos escenarios que alternan.`,o:[
  {n:'Audio Costa',p:14600,inc:['Dos sistemas completos','Dos turnos de técnicos','Transporte y dietas'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Son Directo',p:12900,inc:['Dos sistemas completos','Técnicos locales','Transporte'],lp:'Mesa de monitores y su técnico no incluidos.',ex:2600,por:'Mesa de monitores y su técnico, en otra factura.'},
  {n:'Meseta Sound',p:10900,inc:['Un sistema que se mueve entre escenarios','Técnicos','Transporte'],lp:'Vienen de 600 km. Dietas y hotel según gasto.',ex:5400,por:'Hotel tres noches, dietas y kilometraje para ocho personas.'}]}]},
{t:'Energía',ico:'⚡',ref:'Grupo de 200 kVA: 199 € al día sin gasóleo en tarifa de alquilador (2026); tres grupos de 120 kVA con depósito para 10 conciertos: 43.137 € sin IVA (ciclo público 2026); legalización de la instalación: 1.816 € sin IVA (pliego de 2025).',v:[
 {q:`Grupos electrógenos para escenario, barras y zona de público. Tres días.`,o:[
  {n:'Enerxía Eventos',p:7900,inc:['Grupo de 250 kVA y grupo de respaldo','Cuadros con diferenciales y cableado','Gasóleo, repostaje y bandeja de retención'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Grupos Rápidos',p:6400,inc:['Grupo de 250 kVA','Cuadros y cableado'],lp:'Combustible según consumo.',ex:2400,por:'Tres días de gasóleo facturados al devolver el grupo.'},
  {n:'Potencia Low Cost',p:5200,inc:['Grupo de 250 kVA','Gasóleo incluido'],lp:'Cuadros sin diferencial de 30 mA y sin IP45.',ex:0,por:'',ley:L('bt34',3100,'El instalador autorizado no firma el certificado: cuadros nuevos de urgencia.')}]},
 {q:`Energía para todo el recinto. El Concello pide el certificado de baja tensión.`,o:[
  {n:'Grupos Rápidos',p:7600,inc:['Grupos y respaldo','Certificado de instalación','Gasóleo incluido'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Enerxía Eventos',p:6600,inc:['Grupos','Certificado de instalación','Gasóleo incluido'],lp:'Depósito auxiliar de 2.000 litros sin bandeja de retención.',ex:0,por:'',ley:L('mip',1900,'Bandeja y cisterna de urgencia; el Concello retrasa la apertura.')},
  {n:'Potencia Low Cost',p:5500,inc:['Grupos','Gasóleo incluido'],lp:'Certificado de baja tensión no incluido.',ex:3100,por:'Instalador autorizado de urgencia para firmar el certificado.'}]}]},
{t:'Accesos y seguridad',ico:'🛡',ref:'Vigilante de seguridad: de 20,95 a 36,44 € la hora sin IVA en licitaciones de 2026; auxiliar de servicios: 14,81 € la hora. Convenio estatal de seguridad privada 2026-2030.',v:[
 {q:`Control de accesos y seguridad: ${AFORO} personas al día, con registro en puerta.`,o:[
  {n:'Vixía Seguridade',p:22800,inc:['Vigilantes en accesos y registro','Auxiliares en el resto de puestos','Dos turnos'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Control Norte',p:23600,inc:['Vigilantes en accesos','Auxiliares en el resto'],lp:'Un turno de 12 horas. El recinto abre 14.',ex:3600,por:'Dos horas más cada día para treinta personas.'},
  {n:'Staff Fácil',p:16900,inc:['Auxiliares de control en todos los puestos','Dos turnos'],lp:'Ningún vigilante de seguridad habilitado.',ex:0,por:'',ley:L('seg32',6400,'La Policía para el registro en puerta: vigilantes de urgencia y dos horas de cola.')}]},
 {q:`Seguridad del recinto y de los escenarios. Aforo de ${AFORO}.`,o:[
  {n:'Control Norte',p:21900,inc:['Vigilantes en puertas y foso','Auxiliares en información','Dos turnos'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Vixía Seguridade',p:22600,inc:['Vigilantes en puertas y foso','Auxiliares','Dos turnos'],lp:'Nocturnidad según convenio.',ex:3200,por:'La nocturnidad llegó en la factura.'},
  {n:'Staff Fácil',p:17800,inc:['Vigilantes en puertas','Auxiliares','Dos turnos'],lp:'Auxiliares con uniforme tipo vigilante.',ex:0,por:'',ley:L('seg6',4600,'Acta de la inspección y cambio de uniformes a mitad de festival.')}]}]},
{t:'Recinto y carpas',ico:'⛺',ref:'Carpa de 300 m² durante 7 días: 3.600 € sin IVA (12 €/m²) y valla antiavalancha: 16,80 € el metro por evento, en un pliego municipal de 2025; redacción de un plan de autoprotección de evento pequeño: 1.180–1.999 € sin IVA (contratos menores 2024-2026).',v:[
 {q:`Carpas de producción y camerinos, vallado y plan de autoprotección. Aforo de ${AFORO} al día.`,o:[
  {n:'Carpas Galicia',p:12400,inc:['600 m² de carpas con suelo','Vallado y pasillos de evacuación','Plan de autoprotección redactado y registrado'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Lonas Rápidas',p:13100,inc:['600 m² de carpas','Vallado','Plan de autoprotección'],lp:'Suelo y lastres aparte.',ex:2200,por:'Tarima y lastres, por metro, en la factura final.'},
  {n:'Monta e Marcha',p:8700,inc:['600 m² de carpas con suelo','Vallado'],lp:'Plan de autoprotección: «eso es cosa vuestra».',ex:0,por:'',ley:L('auto',4200,'Técnico de urgencia para redactar y registrar el plan; apertura con retraso.')}]},
 {q:`Recinto en un prado a las afueras: vallado, carpas y seguro.`,o:[
  {n:'Lonas Rápidas',p:11800,inc:['Carpas con suelo','Vallado y señalización','Seguro de responsabilidad civil del montaje'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Carpas Galicia',p:12500,inc:['Carpas con suelo','Vallado','Seguro de responsabilidad civil'],lp:'Los días de montaje y recogida se cobran aparte.',ex:1800,por:'Dos días de montaje y uno de recogida, en la factura.'},
  {n:'Monta e Marcha',p:9300,inc:['Carpas con suelo','Vallado'],lp:'Sin seguro de responsabilidad civil del montaje.',ex:0,por:'',ley:L('g8',2600,'Póliza de urgencia con recargo y la licencia en el aire hasta tenerla.')}]}]},
{t:'Equipo técnico',ico:'🦺',ref:'Convenio de eventos, servicios y producciones culturales de Galicia 2026 (DOG 14/12/2026): hora ordinaria de 11,45 a 16,55 € según grupo; hora extra nocturna del grupo III: 20,36 €.',v:[
 {q:`Regiduría, carga y descarga y carretillas. Tres días y dos noches de cambios.`,o:[
  {n:'Crew Galicia',p:15600,inc:['Dos turnos','Carretillero con formación acreditada','Regidor por escenario'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Mans do Norte',p:13400,inc:['Un turno largo','Regidor'],lp:'Horas extra según convenio.',ex:3200,por:'Horas extra tres días y un relevo que hubo que improvisar.'},
  {n:'Brazos Baratos',p:11200,inc:['Un turno','Carretilla incluida'],lp:'La carretilla la lleva quien esté libre.',ex:0,por:'',ley:L('rd1215',4500,'Carretillero acreditado de urgencia y parada de la descarga.')}]},
 {q:`Equipo de montaje y riggers para la cubierta.`,o:[
  {n:'Mans do Norte',p:14900,inc:['Riggers con formación en altura','Dos turnos','Regidor'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
  {n:'Crew Galicia',p:13100,inc:['Riggers','Un turno','Regidor'],lp:'Descansos entre jornadas no garantizados.',ex:0,por:'',ley:L('et34',2400,'Relevo de urgencia tras la primera noche.')},
  {n:'Brazos Baratos',p:12000,inc:['Equipo de montaje','Dos turnos'],lp:'Sin arneses ni formación en altura.',ex:0,por:'',ley:L('rd2177',3300,'La inspección paraliza el montaje de la cubierta un día.')}]}]}]},
sonido:{rol:'Llevas el sonido',intro:`Tu empresa de sonido cerró el festival por 52.000 €: tres días, ${AFORO} personas, cinco bandas al día. 24.000 € ya están comprometidos en material propio, nóminas y transporte. Te quedan 28.000 € para seis decisiones y lo que sobre es tu margen.`,ing:52000,fijo:24000,d:[
{t:'Sistema principal',ico:'🔊',ref:'Tres K2 por LA12X y dos K1 o seis Kara por LA12X (L-Acoustics). Los alquiladores publican el line array «a consultar»; la referencia pública es el lote de sonido e iluminación con técnicos: unos 10.300 € por concierto en un ciclo gallego de 2026.',v:[{q:'Escenario principal, 90 m hasta la mesa de FOH. El rider pide cobertura completa hasta el fondo.',o:[
 {n:'12 K2 por lado, subs y torres de delay a 60 m',p:6800,inc:['Cobertura hasta el fondo del recinto','Delays con su amplificación','Predicción acústica entregada al promotor'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'12 K2 por lado, sin delays',p:5600,inc:['Sistema principal completo','Subs en arco'],lp:'Cobertura al fondo por debajo de lo que pide el rider.',ex:1900,por:'Delays de urgencia el segundo día tras la queja del cabeza de cartel.'},
 {n:'8 Kara II por lado',p:4200,inc:['Sistema de la casa','Subs'],lp:'Sistema corto para 6.000 personas a 90 m.',ex:3800,por:'Subalquiler de un sistema mayor el día 1.'}]}]},
{t:'Amplificación y red',ico:'🔌',v:[{q:'24 K2 y 8 KS28 en total. Cada LA12X mueve tres K2 o cuatro KS28.',o:[
 {n:'8 LA12X para K2, 2 para KS28 y red Milan-AVB redundante',p:2400,inc:['Amplificación justa y con repuesto','Dos switches en anillo','Racks propios'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'6 LA12X en total',p:1700,inc:['Racks propios','Red de audio'],lp:'Faltan amplificadores para las cajas previstas.',ex:1300,por:'Dos LA12X subalquilados de urgencia el día del montaje.'},
 {n:'12 LA12X con un solo switch de red',p:2700,inc:['Amplificación suficiente','Racks propios'],lp:'Toda la red de audio cuelga de un switch.',ex:1500,por:'El switch cayó el día 2: veinte minutos sin PA y descuento del promotor.'}]}]},
{t:'Mesas y escenario',ico:'🎚',v:[{q:'FOH y monitores para cinco bandas al día, hasta 96 canales de entrada.',o:[
 {n:'Quantum338 en FOH y dLive en monitores, stagebox compartido',p:3600,inc:['Dos técnicos y dos posiciones','Splitter y stagebox para 96 canales','Patch preparado por banda'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Una sola mesa para FOH y monitores',p:2200,inc:['Mesa de la casa','Un técnico'],lp:'Monitores desde FOH, sin técnico de escenario.',ex:2100,por:'Cambios de cuarenta minutos: el promotor descontó por retrasos.'},
 {n:'Dos mesas de 48 canales',p:2900,inc:['Dos posiciones','Dos técnicos'],lp:'48 canales para bandas que traen 60.',ex:1100,por:'Splitter y stagebox extra de urgencia.'}]}]},
{t:'Energía de audio',ico:'⚡',v:[{q:'El grupo electrógeno lo pone producción. Tú decides cómo te alimentas.',o:[
 {n:'Línea trifásica dedicada para audio desde el cuadro general, con diferenciales de 30 mA',p:900,inc:['Cuadro propio de audio','Cableado y protecciones','Medición antes de encender'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Te enganchas al cuadro de luces',p:300,inc:['Sin cuadro propio'],lp:'Comparte línea con dimmers y motores.',ex:1200,por:'Zumbidos en el PA: electricista y cableado nuevo el día 1.'},
 {n:'Cuadros propios sin diferencial',p:500,inc:['Cuadro de la casa','Cableado'],lp:'Sin diferencial de 30 mA en las tomas.',ex:0,por:'',ley:L('bt34',2900,'El instalador autorizado no firma: cuadros nuevos de urgencia.')}]}]},
{t:'Equipo humano',ico:'🦺',ref:'Convenio de eventos de Galicia 2026: hora ordinaria de 11,45 a 16,55 € según grupo; dietas de 7,84, 21,56 y 17,64 €.',v:[{q:'Montaje, tres jornadas de 14 horas de show y desmontaje.',o:[
 {n:'Dos turnos de técnicos y hotel a diez minutos',p:5200,inc:['Jefe de sistemas, FOH, monitores y dos ayudantes por turno','Descansos de 12 h garantizados','Dietas cerradas'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Un turno de 14 horas con técnicos de la casa',p:3900,inc:['Equipo habitual','Sin hotel'],lp:'Un solo turno los tres días.',ex:0,por:'',ley:L('et34',4300,'Inspección de Trabajo el día 2: relevo de urgencia y acta.')},
 {n:'Autónomos de fuera con mucho nombre',p:5600,inc:['Técnicos autónomos'],lp:'Dietas, hotel y horas extra según gasto.',ex:2800,por:'Dietas, hotel y horas extra en las facturas de los autónomos.'}]}]},
{t:'Ruido y medición',ico:'📈',v:[{q:'Las primeras casas están a 400 m. Hay ordenanza municipal de ruido.',o:[
 {n:'Sonómetro en FOH y en el límite, registro continuo y nivel acordado con el Concello',p:1100,inc:['Dos sonómetros calibrados','Registro por hora','Limitador en el procesador'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Medición solo en FOH',p:500,inc:['Un sonómetro'],lp:'Sin registro en el perímetro.',ex:1600,por:'Denuncia vecinal: sin medición en el límite no acreditas nada. Sanción (Ley 37/2003, art. 29).'},
 {n:'Sin medición: «bajamos si vienen»',p:0,inc:['Nada que montar'],lp:'Nada que presentar si hay denuncia.',ex:2400,por:'Sanción grave y precinto parcial la última noche.'}]}]}]},
luces:{rol:'Llevas la iluminación',intro:`Tu empresa de iluminación cerró el festival por 42.000 €: escenario de 14 m al aire libre, show de día y de noche, cinco bandas al día. 17.000 € ya están comprometidos en material propio, nóminas y transporte. Te quedan 25.000 € para seis decisiones y lo que sobre es tu margen.`,ing:42000,fijo:17000,d:[
{t:'Diseño y aparatos',ico:'💡',ref:'Cabeza móvil suelta: de 45,60 a 72 € por unidad y día sin IVA en tarifa pública de alquilador (2026); iluminación de un ciclo público de 10 conciertos en 2026: 28.758 € sin IVA.',v:[{q:'El rider pide 24 móviles spot o beam, 16 wash y 12 blinders. Hay bandas con luz de día.',o:[
 {n:'MegaPointe y wash LED de gran potencia',p:5400,inc:['Rider cumplido','Salida suficiente con luz de día','Repuestos'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Sharpy veteranos y wash pequeños',p:3600,inc:['Rider cumplido en número','Material propio'],lp:'Poca salida para el escenario de día.',ex:2700,por:'Subalquiler de aparatos más potentes el día 1, tras la prueba.'},
 {n:'Todo LED pequeño de la casa',p:2900,inc:['Material propio','Sin transporte'],lp:'Rider no cumplido.',ex:3700,por:'El cabeza de cartel exige su rider: subalquiler de urgencia.'}]}]},
{t:'Control y red',ico:'🎛',v:[{q:'El diseño pide 10 universos DMX y tres posiciones de control.',o:[
 {n:'grandMA3 light, nodos sACN y switch redundante',p:2600,inc:['Universos de sobra por red','Sesión compartida y backup','Nodos en cada posición'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Mesa con 4 salidas DMX y cable a cada posición',p:1800,inc:['Mesa de la casa','Cableado DMX'],lp:'Seis universos sin salida.',ex:1400,por:'Nodos y switch alquilados la noche del montaje; horas extra de programación.'},
 {n:'Dos mesas grandes sin red entre ellas',p:2900,inc:['Dos mesas','Dos operadores'],lp:'Sin sesión compartida ni backup.',ex:1200,por:'La mesa principal se bloquea el día 2: show manual y descuento.'}]}]},
{t:'Rigging y truss',ico:'🏗',v:[{q:'Cuatro puentes de truss sobre el escenario con 1.800 kg de aparatos.',o:[
 {n:'Cálculo de cargas firmado, motores con certificado y riggers formados',p:3200,inc:['Documentación para el responsable de montaje','Motores revisados','Equipo de altura'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Motores propios sin revisión y cálculo «de cabeza»',p:2100,inc:['Motores de la casa','Riggers'],lp:'Sin cálculo de cargas firmado.',ex:0,por:'',ley:L('g40',3600,'El responsable de montaje no firma: cálculo y revisión de urgencia, un día de retraso.')},
 {n:'Riggers sin formación en altura',p:2400,inc:['Cálculo firmado','Motores revisados'],lp:'Equipo de altura sin acreditar.',ex:0,por:'',ley:L('rd2177',3100,'La inspección paraliza el montaje en altura.')}]}]},
{t:'Energía de luces',ico:'⚡',v:[{q:'Móviles, wash y blinders suman mucha carga. El grupo lo pone producción.',o:[
 {n:'Cuadro propio con reparto por fases, diferenciales de 30 mA y Powerlock desde el grupo',p:1300,inc:['Cuadro y mangueras','Reparto de cargas calculado','Medición antes de encender'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Ladrones y alargadores desde dos tomas',p:400,inc:['Sin cuadro propio'],lp:'Adaptadores múltiples en una instalación temporal.',ex:0,por:'',ley:L('bt34',2600,'Prohibidos los adaptadores múltiples: cuadros nuevos antes de abrir.')},
 {n:'Cuadro propio con todo en una fase',p:900,inc:['Cuadro de la casa'],lp:'Fases descompensadas.',ex:1000,por:'Saltos de protección en el primer show: electricista y recableado.'}]}]},
{t:'Programación',ico:'🖥',v:[{q:'Cinco bandas al día. Tres traen operador propio.',o:[
 {n:'Previsualización la semana antes y operador de la casa con sesión base',p:2300,inc:['Showfile preparado','Tiempo de foco por banda','Operador para las bandas sin luces'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Programador con mucho nombre, llega el día del montaje',p:2700,inc:['Operador durante los tres días'],lp:'Sin tiempo de foco para las bandas con operador propio.',ex:1700,por:'Toda la noche previa de horas extra y queja de dos bandas.'},
 {n:'Sin operador de la casa',p:900,inc:['Mesa lista'],lp:'Las bandas sin operador quedan sin luz diseñada.',ex:2100,por:'Operador de urgencia los tres días.'}]}]},
{t:'Equipo humano',ico:'🦺',v:[{q:'Montaje, tres días de show y desmontaje nocturno.',o:[
 {n:'Dos turnos y jefe de luces con relevo',p:3100,inc:['Descansos de 12 h','Dietas cerradas','Equipo de altura en cada turno'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Un turno de 15 horas',p:2200,inc:['Equipo habitual'],lp:'Un solo turno los tres días.',ex:0,por:'',ley:L('et34',3400,'Inspección de Trabajo: relevo de urgencia y acta.')},
 {n:'Equipo justo y «colegas que echan una mano»',p:1700,inc:['Equipo mínimo'],lp:'Personal sin alta.',ex:2600,por:'Inspección de Trabajo: altas de urgencia y acta.'}]}]}]},
video:{rol:'Llevas vídeo y realización',intro:`Tu empresa de vídeo cerró el festival por 46.000 €: pantalla central, realización con tres cámaras y streaming para el patrocinador, tres días. 20.000 € ya están comprometidos en material propio, nóminas y transporte. Te quedan 26.000 € para seis decisiones y lo que sobre es tu margen.`,ing:46000,fijo:20000,d:[
{t:'Pantalla LED',ico:'🖥',ref:'LED exterior de hasta 6 mm con transporte y montaje: 131,25 € por m² y día sin IVA en un pliego de 2025; P3,9 exterior en tarifa comercial de 2026: 110 € por m² y día. Panel de 500 mm: P3,9 = 128 píxeles por lado; P2,6 = 192.',v:[{q:'Pantalla central 16:9 de 8 × 4,5 m detrás de la banda (16 × 9 paneles de 500 mm). El público más cercano está a 8 m y el patrocinador entrega en 4K UHD.',o:[
 {n:'P3,9 (2048 × 1152, 16:9) con procesador de respaldo',p:6200,inc:['Paneles del mismo lote','Dos procesadores','Repuestos y técnico de pantalla'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'P2,6 (3072 × 1728, 16:9)',p:7400,inc:['Más resolución','Dos procesadores'],lp:'A 8 m nadie distingue la diferencia con P3,9.',ex:0,por:'Sin extras, pero pagaste píxeles que a 8 metros nadie distingue.'},
 {n:'P4,8 de la casa con un solo procesador',p:4300,inc:['Material propio','Un procesador'],lp:'Sin procesador de respaldo y paneles de lotes distintos.',ex:2800,por:'El procesador cayó el día 2: pantalla negra 25 minutos y descuento del patrocinador.'}]}]},
{t:'Señal y lienzo',ico:'🔌',ref:'El lienzo del procesador se configura con los píxeles físicos de la pantalla: 16 × 9 paneles de 128 píxeles son 2048 × 1152, 16:9. El contenido UHD (3840 × 2160) se escala a ese lienzo sin deformarse porque comparte proporción.',v:[{q:'La realización está a 90 m de la pantalla de 16 × 9 paneles (128 píxeles por lado). El patrocinador entrega en 4K UHD, 3840 × 2160.',o:[
 {n:'Fibra con conversores y lienzo de 2048 × 1152; el UHD se escala al lienzo',p:1600,inc:['Señal estable a 90 m','Lienzo con los píxeles reales de la pantalla','Plantilla 16:9 para las bandas'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'HDMI largo con alargadores',p:600,inc:['Cableado de la casa'],lp:'Señal sin convertir a 90 m.',ex:1500,por:'Cortes de imagen el día 1: fibra de urgencia.'},
 {n:'Procesador mayor y lienzo de 3840 × 2160 «porque el contenido es 4K»',p:2100,inc:['Fibra con conversores'],lp:'Lienzo mayor que los píxeles de la pantalla.',ex:1800,por:'La pantalla mostró solo una parte del lienzo: logo cortado y descuento del patrocinador.'}]}]},
{t:'Realización y streaming',ico:'🎥',ref:'Pliego de 2025 sin IVA: realizador 346,50 €/día, operador de cámara 294 €/día, técnico de vídeo 294 €/día, cámara broadcast con ópticas 1.575 €/día.',v:[{q:'Tres cámaras, pantalla y streaming. El patrocinador pide cadena 4K UHD de extremo a extremo.',o:[
 {n:'Cadena UHD: mezclador 4K con grabación ISO, realizador y encoder redundante',p:4800,inc:['Tres operadores y realizador','Grabación UHD de todas las cámaras','Dos encoders y dos salidas a internet'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Cadena HD con un solo encoder y sin grabación',p:3400,inc:['Tres operadores y realizador','Un encoder'],lp:'Sin copia del directo, sin respaldo y sin el UHD que pide el patrocinador.',ex:2100,por:'El streaming cayó 12 minutos y el patrocinador no tiene máster: penalización.'},
 {n:'Cámaras fijas sin realizador',p:2600,inc:['Tres cámaras','Mezcla automática'],lp:'Nadie corta la señal.',ex:3200,por:'Realizador de urgencia tras el primer día.'}]}]},
{t:'Estructura de la pantalla',ico:'🏗',v:[{q:'La pantalla cuelga del truss trasero o va sobre estructura propia en el suelo.',o:[
 {n:'Estructura propia con cálculo firmado y lastres',p:2400,inc:['Documentación para el responsable de montaje','Lastres y arriostrado','Plan de viento'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Colgada del truss trasero sin recalcular cargas',p:1500,inc:['Motores de la casa'],lp:'Sin cálculo de cargas firmado.',ex:0,por:'',ley:L('g40',3200,'El responsable de montaje no firma: estructura de urgencia.')},
 {n:'Estructura propia sin lastres, «no hay viento»',p:1800,inc:['Estructura de la casa'],lp:'Sin lastres ni plan de viento.',ex:2200,por:'Alerta de viento el día 2: parada y lastres de urgencia.'}]}]},
{t:'Energía de vídeo',ico:'⚡',v:[{q:'Pantalla, realización y encoders. El grupo lo pone producción.',o:[
 {n:'Línea dedicada, SAI para la realización y diferenciales de 30 mA',p:1100,inc:['Cuadro propio','SAI en control','Medición antes de encender'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Todo desde el cuadro de luces',p:300,inc:['Sin cuadro propio'],lp:'Comparte línea con los blinders.',ex:1300,por:'Reinicios en la realización: SAI y línea nueva el día 1.'},
 {n:'Cuadros propios sin diferencial',p:500,inc:['Cuadro de la casa'],lp:'Sin diferencial de 30 mA en las tomas.',ex:0,por:'',ley:L('bt34',2600,'El instalador autorizado no firma: cuadros nuevos de urgencia.')}]}]},
{t:'Contenidos y equipo',ico:'🦺',v:[{q:'Contenidos de 15 bandas y del patrocinador, tres días.',o:[
 {n:'Operador de contenidos, plantilla enviada dos semanas antes y dos turnos',p:3500,inc:['Plazo de entrega y formato cerrados','Descansos de 12 h','Repuesto de operador'],lp:'Todo por escrito. Sin extras.',ex:0,por:OKF},
 {n:'Se adaptan los contenidos durante el montaje',p:2400,inc:['Operador de contenidos'],lp:'Sin plantilla ni plazo de entrega.',ex:1900,por:'Dos noches renderizando: horas extra y un vídeo que no entró a tiempo.'},
 {n:'Un turno de 15 horas',p:2600,inc:['Equipo habitual'],lp:'Un solo turno los tres días.',ex:0,por:'',ley:L('et34',3300,'Inspección de Trabajo: relevo de urgencia y acta.')}]}]}]}};
let ING=180000,FIJO=100000,DB=TRACK.produccion.d;
// misiones: preguntas rápidas que te hacen los OTROS departamentos. c = índice correcto
const MIS={
 produccion:[{q:'Producción te pregunta: al aire libre con perímetro, ¿desde cuántas personas hace falta plan de autoprotección?',o:['1.000','5.000','20.000'],c:1,ok:'5.000 (Directriz Básica de Autoprotección, 2026). El plan estaba registrado a tiempo.',ko:'Son 5.000 (Directriz Básica de Autoprotección, 2026). Técnico de urgencia para registrar el plan.',v:900},
  {q:'Producción te pregunta: ¿quién puede hacer el control de identidad y de objetos en la puerta?',o:['Auxiliares de control','Vigilantes de seguridad','Cualquiera con chaleco'],c:1,ok:'Vigilantes de seguridad (Ley 5/2014, art. 32). La puerta abrió a su hora.',ko:'Solo vigilantes de seguridad (Ley 5/2014, art. 32). Refuerzo de urgencia en la puerta.',v:900}],
 sonido:[{q:'Sonido te pregunta: monta 12 L-Acoustics K2 por lado. ¿Cuántos LA12X por lado, sin contar los subgraves?',o:['3','4','6'],c:1,ok:'Cuatro: cada LA12X mueve tres K2. No se alquilan amplis de más.',ko:'Son cuatro: cada LA12X mueve tres K2. Se alquiló amplificación de más o faltó.',v:900},
  {q:'Sonido te pregunta: la PA es Meyer Sound Panther, autoamplificada. Además de la señal por red, ¿qué necesita cada caja?',o:['Cable de altavoz desde el amplificador','Alimentación eléctrica de 200–240 V','Nada: va todo por la fibra'],c:1,ok:'Correcto: lleva el amplificador dentro y necesita corriente en cada caja. La distribución estaba prevista.',ko:'Lleva el amplificador dentro: necesita corriente en cada caja. Distribución eléctrica de urgencia.',v:800}],
 luces:[{q:'Luces te pregunta: la mesa tiene 4 salidas DMX y el diseño pide 10 universos. ¿Cómo sacan los que faltan?',o:['Encadenando más aparatos en cada línea','Por red, con Art-Net o sACN hasta nodos DMX','Alquilando otra mesa'],c:1,ok:'Por red: Art-Net o sACN llevan los universos por Ethernet hasta los nodos. Sin mesa extra.',ko:'Se sacan por red con Art-Net o sACN hasta nodos DMX. Se alquiló una segunda mesa que no hacía falta.',v:1200},
  {q:'Luces te pregunta: ¿cuántos canales tiene un universo DMX512?',o:['256','512','1.024'],c:1,ok:'512 canales. El reparto de aparatos por universo sale a la primera.',ko:'Son 512. El reparto se rehízo la noche del montaje: horas extra de luces.',v:600}],
 video:[{q:'Vídeo te pregunta: pantalla 16:9 de 8 × 4,5 m con paneles de 500 mm y pitch 3,9 (128 píxeles por lado). El contenido llega en 4K UHD. ¿Qué lienzo configuran en el procesador?',o:['1920 × 1080','2048 × 1152','3840 × 2160'],c:1,ok:'16 × 9 paneles por 128 píxeles: 2048 × 1152, 16:9. El UHD se escala sin deformarse.',ko:'16 × 9 paneles por 128 píxeles: 2048 × 1152. Con otro lienzo el logo del patrocinador salió cortado o deformado y descontó.',v:1500},
  {q:'Vídeo te pregunta: panel LED de 500 × 500 mm con pitch 2,6. ¿Cuántos píxeles tiene cada panel?',o:['128 × 128','168 × 168','192 × 192'],c:2,ok:'500 entre 2,6 son 192 píxeles por lado. El mapa de pantalla se hace en un rato.',ko:'500 entre 2,6 son 192 píxeles por lado. El mapa se rehízo con el público entrando.',v:700}]};
const DEPS=[['produccion','Producción','📋'],['sonido','Sonido','🔊'],['luces','Luces','💡'],['video','Vídeo y realización','🖥']];
const MICO={produccion:'📋',sonido:'🔊',luces:'💡',video:'🖥'};
// imprevistos: dep = decisión (0-5) que te protege; c = coste si no estás protegido (negativo = ingreso)
const EVS={
 produccion:[{t:'Tormenta a las 23:30',dep:4,c:1800,m:'Material al descubierto: lonas y secado de urgencia.',b:'Las carpas con suelo aguantan. Sin coste.'},{t:'El cabeza de cartel llega tarde',dep:5,c:1500,m:'Sin segundo turno, el retraso se paga en horas extra.',b:'Tu equipo recoloca los cambios. Sin coste.'},{t:'Denuncia de los vecinos por ruido',dep:1,c:2000,m:'Sin técnico de sistemas para medir y ajustar: sanción grave (Ley 37/2003, art. 29).',b:'El técnico baja 3 dB y documenta la medición. Sin sanción.'},{t:'Corte de luz por la tormenta',dep:2,c:1800,m:'Sin grupo de respaldo: veinte minutos a oscuras y descuento en taquilla.',b:'Entra el grupo de respaldo. Nadie lo nota.'},{t:'Récord de barra la segunda noche',dep:-1,c:-2000,m:'Ingreso extra de barra.',b:'Ingreso extra de barra.'}],
 sonido:[{t:'El cabeza de cartel trae 60 canales',dep:2,c:1100,m:'Sin canales ni splitter: alquiler exprés y cambio eterno.',b:'Patch preparado. Sale a su hora.'},{t:'Tormenta: cae la red eléctrica un minuto',dep:3,c:900,m:'Vuelve la luz con zumbido: media hora de revisión.',b:'Línea dedicada y medida: el sistema vuelve limpio.'},{t:'Denuncia de los vecinos por ruido',dep:5,c:2000,m:'Sin registro en el perímetro: sanción grave (Ley 37/2003, art. 29).',b:'Entregas el registro por horas. Sin sanción.'},{t:'El promotor pide un bolo extra en la carpa',dep:-1,c:-1500,m:'Ingreso extra.',b:'Ingreso extra.'},{t:'Un técnico cae enfermo el día 2',dep:4,c:1200,m:'Sin relevo: técnico de urgencia y dietas.',b:'El segundo turno lo cubre. Sin coste.'}],
 luces:[{t:'Alerta de viento el día 2',dep:2,c:1300,m:'Sin cálculo firmado, el responsable de montaje baja los puentes dos horas.',b:'Cálculo y plan de viento en mano: se sigue.'},{t:'El cabeza de cartel cambia el show a última hora',dep:4,c:1100,m:'Sin sesión base: toda la tarde reprogramando y horas extra.',b:'La sesión base absorbe el cambio en una hora.'},{t:'Salta el diferencial en pleno show',dep:3,c:1000,m:'Fases descompensadas: diez minutos a oscuras y descuento.',b:'Reparto calculado: no salta nada.'},{t:'Patrocinador pide iluminar la carpa VIP',dep:-1,c:-1200,m:'Ingreso extra.',b:'Ingreso extra.'},{t:'Un operador invitado no aparece',dep:4,c:900,m:'Sin operador de la casa: show manual.',b:'Tu operador saca la banda con la sesión base.'}],
 video:[{t:'El patrocinador cambia su vídeo a dos horas de abrir',dep:5,c:1200,m:'Sin plantilla ni operador: render a la carrera y un bloque sin emitir.',b:'Entra por la plantilla en diez minutos.'},{t:'Cae la conexión principal a internet',dep:2,c:1500,m:'Un solo encoder y una salida: el streaming se corta.',b:'Entra la segunda salida. Nadie lo nota.'},{t:'Alerta de viento el día 2',dep:3,c:1400,m:'Sin plan de viento: parada hasta que amaina.',b:'Plan de viento aplicado: se sigue.'},{t:'Una banda pide el máster del concierto',dep:-1,c:-1000,m:'Ingreso extra.',b:'Ingreso extra.'},{t:'Microcorte eléctrico',dep:4,c:1000,m:'Sin SAI: la realización se reinicia en directo.',b:'El SAI aguanta. Nadie lo nota.'}]};
/* ===== ESTADO ===== */
const $=id=>document.getElementById(id),eur=n=>Math.round(n).toLocaleString('es-ES',{useGrouping:'always'})+' €';
const cv=$('c'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;let g=cv.getContext('2d');
const Q=new URLSearchParams(location.search);
// Lo que llega por la URL se valida (tipo, rango y longitud) antes de usarse; nada de lo que llega se pinta sin pasar por una lista cerrada o un número.
const numQ=(k,max)=>{const v=Q.get(k);return v!==null&&v.length<=7&&/^[0-9]+$/.test(v)&&+v<=max?+v:0};
const reto=numQ('reto',100),retoDep=DEPS.find(d=>d[0]===Q.get('dep'));
const UTM=(v=>v&&/^[A-Za-z0-9_-]{1,40}$/.test(v)?v.toLowerCase():'directo')(Q.get('utm_source'));
const day0=Date.UTC(2026,11,29);const edHoy=Math.floor((Date.now()-day0)/864e5)+1;let ed=numQ('ed',2e6)||edHoy;const depQ=DEPS.find(d=>d[0]===Q.get('yo'));
function rng(seed){let a=seed*2654435761>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R=[],M=[],evs=[],lvl=0,pick=[],paid=[],res=[],placed=[],show=0,floats=[],parts=[],truck=null,shown=0,target=0,order=[],flash=-1,run=0,calls=3,asked={},play=false,dark=0,shake=0,freeze=0,best=0,showT=0,cam={x:720,y:470,z:1},camT={x:720,y:470,z:1},hitCb=null,sel=-1,dep=null,mis=[],dia=1,leyes=0;
/* sonido */
let ac=null,on=false,step=0;
function beep(f,d=.09,type='square',v=.05,w=0,f2){if(!on)return;const o=ac.createOscillator(),n=ac.createGain(),t=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n).connect(ac.destination);o.start(t);o.stop(t+d)}
$('snd').onclick=()=>{on=!on;ac=ac||new AudioContext();ac.resume();$('snd').textContent='Sonido: '+(on?'sí':'no');beep(660)};
setInterval(()=>{if(!on||!show||dark>.3)return;const s=step++%16;if(s%4==0)beep(130,.18,'sine',.22,0,45);if(s%4==2)beep(6000,.03,'square',.012);if([0,3,6,10,12].includes(s))beep([55,55,65.4,49][(step>>4)%4],.16,'sawtooth',.04);if([4,7,11,14].includes(s))beep([440,523,392,349][(step>>4)%4],.1,'triangle',.03)},125);
/* ===== DIBUJO ISOMÉTRICO ===== */
const TW=50,TH=25,OX=720,OY=240,N=12,P=(x,y,z=0)=>[OX+(x-y)*TW,OY+(x+y)*TH-z];
function poly(p,c){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=cc(c);g.fill()}
function box(x,y,w,d,z,h,c){poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],c[1]);poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],c[2]);poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],c[0])}
const MINT=['#00E6AC','#00b98b','#008f6b'],PUR=['#922181','#662181','#4d1862'],DARK=['#4A2360','#35154a','#281038'],WHITE=['#F4EEF7','#cfc3d8','#a996b6'],INK=['#2A0F3A','#1B0A26','#12061A'];
/* Foco por departamento: lo suyo se ve entero y lo demás se apaga (se mezcla con el fondo). Plano, sin transparencias ni degradados. */
const FOCOS={produccion:{todo:1},sonido:{pa:1},luces:{truss:1},video:{led:1,cam:1}};
let foco=null,atenua=0;const memoCc=new Map();
const en=k=>!foco||foco.todo||!!foco[k];
const cc=c=>{if(!atenua)return c;const k=c+atenua;let v=memoCc.get(k);if(!v){v=mix(c,'#1B0A26',atenua);memoCc.set(k,v)}return v};
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
function person(x,y,c,z=0,arms){const[a,b]=P(x,y,z),[,f]=P(x,y);g.fillStyle='rgba(18,6,26,.45)';g.beginPath();g.ellipse(a,f,10,5,0,0,7);g.fill();g.fillStyle=cc('#12061A');g.fillRect(a-5,b-12,4,12);g.fillRect(a+1,b-12,4,12);g.fillStyle=cc(c);g.fillRect(a-7,b-26,14,15);if(arms){g.fillRect(a-10,b-40,4,18);g.fillRect(a+6,b-40,4,18)}g.fillStyle=cc('#F4EEF7');g.beginPath();g.arc(a,b-32,6.5,0,7);g.fill()}
const lattice=(x,y,z,h)=>{box(x,y,.28,.28,z,h,WHITE);g.strokeStyle=cc('#662181');g.lineWidth=2;g.beginPath();for(let k=0;k<h-20;k+=22){const a=P(x,y+.28,z+k),b=P(x+.28,y+.28,z+k+22);g.moveTo(...a);g.lineTo(...b)}g.stroke()};
const T=()=>performance.now();
/* Pantalla LED 16:9 (255 × 142 px sobre el plano de fondo del escenario). Va detrás de los focos y por delante del truss de atrás, y se pinta entera:
   el truss delantero ya no la tapa. Encendida (show) lleva disco y barras; antes del show, carta de ajuste con «PRUEBA». */
function pantalla(z,luz){const W=255,H=142,[a,b]=P(3.45,.5,z+190);g.save();g.transform(1,.5,0,1,a,b);
 g.fillStyle='#12061A';g.fillRect(-7,-7,W+14,H+14);g.fillStyle=luz?'#35154a':show?'#12061A':'#281038';g.fillRect(0,0,W,H);
 if(luz){g.fillStyle='#662181';g.beginPath();g.arc(W/2,H*.46,H*.3,0,7);g.fill();const n=24,w=W/n;
  for(let k=0;k<n;k++){const h=still?18+66*Math.abs(Math.sin(k*1.9)):14+H*.62*Math.abs(Math.sin(T()/230+k*.7)*Math.cos(T()/410+k*.31));g.fillStyle=k%3?'#00E6AC':'#922181';g.fillRect(k*w+1.5,H-h,w-3,h)}
  g.fillStyle='#F4EEF7';g.fillRect(0,0,W,5)}
 else if(!show){['#F4EEF7','#00E6AC','#B6A3C4','#922181','#662181','#4A2360','#2A0F3A'].forEach((c,k)=>{g.fillStyle=c;g.fillRect(k*W/7,0,W/7+1,H)});g.fillStyle='#12061A';g.fillRect(W/2-66,H/2-24,132,48);g.fillStyle='#00E6AC';g.font='700 30px Poppins,sans-serif';g.textAlign='center';g.fillText('PRUEBA',W/2,H/2+11)}
 g.strokeStyle='rgba(18,6,26,.45)';g.lineWidth=1;g.beginPath();for(let x=8.5;x<W;x+=8.5){g.moveTo(x,0);g.lineTo(x,H)}for(let y=8.5;y<H;y+=8.5){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
 if(atenua){g.globalAlpha=atenua;g.fillStyle='#1B0A26';g.fillRect(-7,-7,W+14,H+14);g.globalAlpha=1}
 else if(foco&&!foco.todo&&en('led')){g.strokeStyle='#00E6AC';g.lineWidth=5;g.strokeRect(-9,-9,W+18,H+18)}
 g.restore()}
/* Cámaras de realización (dos, delante de la mesa de control). Se resaltan con el departamento de vídeo. */
const camara=(x,y)=>[x+y,()=>{if(!show&&!(foco&&foco.cam))return;atenua=en('cam')?0:.5;const[a,b]=P(x,y),[,c]=P(x,y,46);g.strokeStyle=cc('#B6A3C4');g.lineWidth=3;g.beginPath();g.moveTo(a-15,b+7);g.lineTo(a,c);g.moveTo(a+15,b+7);g.lineTo(a,c);g.moveTo(a,b+11);g.lineTo(a,c);g.stroke();
 box(x-.22,y-.18,.44,.36,46,16,DARK);box(x-.1,y-.52,.2,.36,49,10,INK);const[d,e]=P(x+.2,y-.18,60);g.fillStyle=cc(show&&dark<.3?'#922181':'#4A2360');g.fillRect(d-3,e-3,6,6);person(x+.62,y+.1,'#F4EEF7');atenua=0}];
/* Huellas en el suelo del foco del departamento (siempre visibles, también antes de montar nada). */
function huellas(){if(!foco||show)return;g.save();g.strokeStyle='#00E6AC';g.fillStyle='#00E6AC';g.lineWidth=4;g.setLineDash([16,10]);
 const R=(x,y,w,d,f)=>{g.beginPath();[P(x,y),P(x+w,y),P(x+w,y+d),P(x,y+d)].forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.stroke();if(f){g.globalAlpha=.16;g.fill();g.globalAlpha=1}};
 if(foco.todo)R(-.25,-.25,12.5,12.5);
 if(foco.pa){R(1.75,1.95,1.3,1.3,1);R(9.15,1.95,1.3,1.3,1);R(4.85,4.4,2.4,1.6,1)}
 if(foco.truss)R(2.9,.2,6.2,2.6,1);
 if(foco.led){R(3.35,.3,5.3,.4,1);R(3.45,3.7,1.1,1.1,1);R(7.35,3.7,1.1,1.1,1)}
 g.restore()}
const PIECE=[
 (z,s)=>[[1,()=>{const luz=show&&dark<.3;
  atenua=en('base')?0:.4;box(3,.3,6,2.4,z,34,DARK);for(let k=0;k<6;k++)poly([P(3.1+k,2.71,z+4),P(3.9+k,2.71,z+4),P(3.9+k,2.71,z+28),P(3.1+k,2.71,z+28)],'#1B0A26');
  atenua=en('truss')?0:.5;lattice(3,.3,z+34,170);lattice(8.72,.3,z+34,170);lattice(3,2.4,z+34,170);lattice(8.72,2.4,z+34,170);
  box(3,.3,6,.28,z+204,14,WHITE);box(3,2.4,6,.28,z+204,14,WHITE);box(3,.3,.28,2.4,z+204,14,WHITE);box(8.72,.3,.28,2.4,z+204,14,WHITE);
  atenua=en('led')?0:.45;pantalla(z,luz);
  atenua=en('truss')?0:.5;for(let k=0;k<7;k++)box(3.6+k*.75,.7,.22,.22,z+190,14,luz?(k%2?MINT:PUR):INK);
  atenua=en('base')?0:.4;if(show){[[4.6,1.5],[6,1.2],[7.3,1.6]].forEach(([x,y],i)=>person(x,y,i==1?'#00E6AC':'#922181',z+34+(still?0:Math.abs(Math.sin(T()/210+i))*6),i==1))}
  atenua=0;
  if(s<0){const[a,b]=P(3,2.7,z+230);g.fillStyle='#F4EEF7';g.fillRect(a-16,b,32,22);g.fillStyle='#922181';g.font='700 18px Poppins,sans-serif';g.textAlign='center';g.fillText('!',a,b+18)}}]],
 z=>[[5,()=>{atenua=en('pa')?0:.5;for(const x of[2,9.4]){box(x-.1,2.2,.85,.85,z,14,INK);for(let k=0;k<5;k++){box(x,2.3,.62,.6,z+14+k*28,26,DARK);const p=show&&!still?1+.25*Math.sin(T()/90):1,[a,b]=P(x+.31,2.9,z+27+k*28);g.fillStyle=cc('#00E6AC');g.beginPath();g.ellipse(a,b,6*p,8*p,0,0,7);g.fill()}}
  box(5.1,4.6,1.9,1.1,z,24,PUR);box(5.3,4.8,1.5,.5,z+24,8,MINT);for(const[x,y]of[[5.1,4.6],[6.9,4.6],[5.1,5.6],[6.9,5.6]])box(x,y,.1,.1,z,74,WHITE);box(5,4.5,2.1,1.3,z+74,8,DARK);person(6,5.4,'#F4EEF7',z);
  if(show&&dark<.3&&foco&&foco.pa){g.strokeStyle='#00E6AC';g.lineWidth=5;for(const x of[2.3,9.7])for(let i=0;i<3;i++){const[a,b]=P(x,3.2,z+70),r=46+i*34;g.globalAlpha=.8-i*.24;g.beginPath();g.ellipse(a,b,r,r*.5,0,.15,Math.PI-.15);g.stroke()}g.globalAlpha=1}
  atenua=0}]],
 (z,s)=>[[11.5,()=>{const w=s<0?1:1.6;box(10.1,.5,w,1,z,44,MINT);box(10.3,.7,.22,.22,z+44,26,DARK);for(let k=0;k<4;k++)poly([P(10.25+k*.28*w/1.6,1.51,z+10),P(10.4+k*.28*w/1.6,1.51,z+10),P(10.4+k*.28*w/1.6,1.51,z+34),P(10.25+k*.28*w/1.6,1.51,z+34)],'#2A0F3A');
  if(z<1&&!still)for(let k=0;k<3;k++){const q=(T()/1400+k/3)%1,[a,b]=P(10.4,.8,76+q*60);g.globalAlpha=.5*(1-q);g.fillStyle='#B6A3C4';g.beginPath();g.arc(a+q*18,b,5+q*12,0,7);g.fill();g.globalAlpha=1}
  if(z<1){g.strokeStyle='#12061A';g.lineWidth=5;g.beginPath();g.moveTo(...P(10.1,1.3));g.lineTo(...P(9.5,1.9));g.lineTo(...P(9,1.9));g.stroke()}}]],
 z=>[[23,()=>{for(let x=.2;x<11.6;x+=1.05){if(x>4.3&&x<7)continue;box(x,11.4,.95,.08,z,30,WHITE);poly([P(x+.1,11.49,z+8),P(x+.85,11.49,z+8),P(x+.85,11.49,z+24),P(x+.1,11.49,z+24)],'#662181')}
  box(4.5,11.1,.32,.32,z,96,MINT);box(7.1,11.1,.32,.32,z,96,MINT);box(4.5,11.1,2.92,.32,z+96,26,MINT);const[a,b]=P(5.96,11.42,z+103);g.save();g.transform(1,.5,0,1,a,b);g.fillStyle='#2A0F3A';g.font='700 17px Poppins,sans-serif';g.textAlign='center';g.fillText('ENTRADA',0,3);g.restore();
  [4.1,7.9,1.6,10.2].forEach((x,i)=>person(x,11,i<2?'#00E6AC':'#922181',z))}]],
 z=>[[9,()=>{for(const y of[3.9,6.3]){box(.4,y,1.8,1.8,z,46,WHITE);poly([P(2.21,y+.5,z),P(2.21,y+1.2,z),P(2.21,y+1.2,z+36),P(2.21,y+.5,z+36)],show?'#00E6AC':'#2A0F3A');const a=P(1.3,y+.9,z+104);poly([P(.3,y+1.9,z+44),P(2.3,y+1.9,z+44),a],'#922181');poly([P(2.3,y-.1,z+44),P(2.3,y+1.9,z+44),a],'#662181');g.strokeStyle='#F4EEF7';g.lineWidth=3;g.beginPath();g.moveTo(...a);g.lineTo(a[0],a[1]-20);g.stroke();poly([[a[0],a[1]-20],[a[0]+18,a[1]-14],[a[0],a[1]-8]],'#00E6AC')}}]],
 (z,s)=>{const c=[[3.4,3.5],[8.4,3.5],[9.6,4.6],[2.8,8.6],[9.1,9.6]].slice(0,s<0?3:5);return c.map(([x,y],i)=>[x+y,()=>{const m=still?0:Math.sin(T()/900+i*2)*.5;person(x+m,y,'#00E6AC',z);const[a,b]=P(x+m,y,z);g.fillStyle='#922181';g.fillRect(a-8,b-41,16,6);if(i%2==0)box(x+m+.3,y,.4,.4,z,18,DARK)}])}
];
const ZONE=[[6,1.5,220],[6,5,110],[10.8,1,110],[6,11.2,140],[1.3,6,130],[9,5,80]];
const crowd=Array.from({length:120},(_,i)=>({x:2.9+((i*37)%97)/97*6.6,y:6+((i*53)%89)/89*4.6,c:['#662181','#922181','#37BA73','#B6A3C4','#00b98b'][i%5],p:i*1.7,d:(i*61)%150*22}));
const stars=Array.from({length:70},(_,i)=>[(i*211)%1440,(i*97)%330,1+i%3]);
let night=0;
/* El fondo se divide en capas para poder guardar en un lienzo aparte lo que no se mueve (cielo, montañas, suelo, carretera, árboles, vallas).
   Las estrellas y la noria siguen pintándose en cada fotograma. El orden es el de siempre: cielo, estrellas, luna y montañas, noria, suelo y decorado. */
const backA=k=>{['#662181','#542070','#421a5c','#2A1139'].forEach((c,i)=>{g.fillStyle=mix(c,['#12061A','#160821','#1B0A26','#1B0A26'][i],k);g.fillRect(-200,i?i*95-10:-200,1840,1300)});};
const backEstrellas=(t,k)=>{if(k>.2){g.fillStyle='#F4EEF7';stars.forEach(([x,y,r],i)=>{g.globalAlpha=k*(still?.5:.35+.35*Math.sin(t/900+i));g.fillRect(x,y,r,r)});g.globalAlpha=1}};
const backB=k=>{
 g.fillStyle=mix('#00E6AC','#F4EEF7',k);g.beginPath();g.arc(1180,190-(1-k)*-60,46,0,7);g.fill();if(k>.5){g.fillStyle='#12061A';g.beginPath();g.arc(1200,180,40,0,7);g.fill()}
 poly([[-200,420],[80,300],[260,360],[430,270],[640,350],[860,280],[1060,350],[1260,290],[1640,420],[1640,1200],[-200,1200]],mix('#3b1750','#170720',k));
};
const backNoria=(t,k)=>{
 const cx=210,cy=290,r=130,a0=still?0:t/9000;g.lineWidth=7;g.strokeStyle='#4A2360';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-70,470);g.moveTo(cx,cy);g.lineTo(cx+70,470);g.stroke();g.strokeStyle=k>.5?'#00E6AC':'#B6A3C4';g.lineWidth=5;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();g.lineWidth=2;for(let i=0;i<12;i++){const a=a0+i*Math.PI/6,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;g.beginPath();g.moveTo(cx,cy);g.lineTo(x,y);g.stroke();g.fillStyle=i%2?'#922181':'#00E6AC';g.fillRect(x-9,y,18,16)}
};
const backC=k=>{
 box(-1.6,-1.6,15.2,16.2,-46,40,[mix('#421a5c','#1f0c2c',k),mix('#35154a','#170720',k),mix('#281038','#12061A',k)]);
 poly([P(-1.6,12.5),P(13.6,12.5),P(13.6,14.1),P(-1.6,14.1)],'#1B0A26');for(let x=-1.2;x<13.4;x+=1.3)poly([P(x,13.25),P(x+.6,13.25),P(x+.6,13.35),P(x,13.35)],'#F4EEF7');
 poly([P(4.9,11.4),P(7,11.4),P(7,12.5),P(4.9,12.5)],mix('#662181','#4A2360',k));
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],mix((i+j)%2?'#5a2478':'#522070',(i+j)%2?'#341448':'#2d1140',k));
 const[a,b]=P(12.6,12.6,20);g.save();g.transform(1,.5,0,1,a,b);g.fillStyle='#00E6AC';g.fillRect(-80,-28,160,36);g.fillStyle='#2A0F3A';g.font='700 20px Poppins,sans-serif';g.textAlign='center';g.fillText('DÍA '+dia+' DE 3',0,0);g.restore();
};
function back(t){const k=night;backA(k);backEstrellas(t,k);backB(k);backNoria(t,k);backC(k)}
const tree=(x,y,s=1)=>[x+y,()=>{box(x-.08,y-.08,.16,.16,0,22,INK);for(let k=0;k<3;k++){const w=(.62-k*.16)*s,z=18+k*24*s,a=P(x,y,z+40*s);poly([P(x-w,y+w,z),P(x+w,y+w,z),a],'#008f6b');poly([P(x+w,y-w,z),P(x+w,y+w,z),a],'#00694f')}}];
const bar=(y,c)=>[10.8+y,()=>{box(10.5,y,1.1,1.6,0,34,INK);box(10.4,y,.15,1.6,0,36,c);box(10.5,y+1.5,.08,.08,34,34,WHITE);box(11.5,y+1.5,.08,.08,34,34,WHITE);for(let k=0;k<4;k++)box(10.3,y+k*.4,1.4,.4,68,8,k%2?WHITE:c);person(11.1,y+.8,'#F4EEF7',4)}];
const DECOR=[tree(-1,-.9,1.2),tree(-1.1,2),tree(-.9,9.2),tree(1.6,-1.1),tree(10.2,-1.1,1.1),tree(12.9,.4),tree(12.8,3.4,1.2),tree(12.9,10.6),bar(6.2,MINT),bar(8.4,PUR),camara(4,4.3),camara(7.9,4.3)];
// Solo se guardan en capa los árboles que siempre quedan detrás de todo (clave de profundidad ≤ .95; la primera pieza es 1). El resto se pinta con las piezas, en su orden.
const DECOR_FIJO=DECOR.filter(d=>d[0]<=.95),DECOR_VIVO=DECOR.filter(d=>d[0]>.95);
const ease=k=>k>=1?0:(1-k)*(1-k)*320;
function dust(z,c,n=26){if(still)return;const[a,b]=P(z[0],z[1]);for(let i=0;i<n;i++){const q=i/n*6.28;parts.push({x:a+Math.cos(q)*40,y:b+Math.sin(q)*18,vx:Math.cos(q)*(3+i%4),vy:Math.sin(q)*2-2-i%3,l:1,c,s:6+i%8})}}
/* ===== RENDIMIENTO =====
   1) Resolución interna: en pantallas de menos de 700 px el canvas se pinta a la resolución a la que se ve de verdad (máximo 2 píxeles por píxel CSS).
      Todo el dibujo sigue en coordenadas de 1440 × 940; solo cambia la escala S.
   2) Capas: con la cámara y la luz quietas, el fondo se guarda en tres lienzos aparte (a la escala y encuadre exactos de ese momento) y se reutiliza.
      Se rehace solo cuando cambia la cámara, la noche, el día o el tamaño. Mientras la cámara se mueve se pinta directo, como siempre.
   3) Si la pestaña o el canvas no se ven, no se pinta; solo avanza el estado (aterrizajes, partículas, cámara) para que todo siga a tiempo. */
const BW=1440,BH=940;let S=1,capasOn=true,capas=null,visible=true;
function fit(completo){let s=1;if(!completo&&matchMedia('(max-width:699px)').matches){const r=cv.getBoundingClientRect();if(r.width>0&&r.height>0)s=Math.min(1,Math.max(r.width/BW,r.height/BH)*Math.min(devicePixelRatio||1,2))}
 s=Math.max(.2,s);const w=Math.round(BW*s),h=Math.round(BH*s);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;capas=null}S=w/BW}
const lienzo=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;return c};
const quieto=()=>capasOn&&Math.abs(camT.x-cam.x)<.3&&Math.abs(camT.y-cam.y)<.3&&Math.abs(camT.z-cam.z)<4e-4&&shake<.25&&Math.abs((show?1:0)-night)<.006;
function armarCapas(){const k=show?1:0,clave=[k,dia,cv.width,cv.height,cam.x,cam.y,cam.z].join();if(capas&&capas.clave===clave)return;
 if(!capas)capas={A:lienzo(),B:lienzo(),C:lienzo()};capas.clave=clave;const principal=g;
 for(const[c,f]of[[capas.A,()=>backA(k)],[capas.B,()=>backB(k)],[capas.C,()=>{backC(k);DECOR_FIJO.slice().sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]())}]]){
  g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
  if(c===capas.A){g.setTransform(S,0,0,S,0,0);g.fillStyle='#12061A';g.fillRect(0,0,BW,BH)}
  g.setTransform(cam.z*S,0,0,cam.z*S,(720-cam.x*cam.z)*S,(470-cam.y*cam.z)*S);f()}
 g=principal}
function capa(c){g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0);g.restore()}
function avanza(t){const m=still?1:.08;for(const k in cam)cam[k]+=(camT[k]-cam[k])*m;night=still?(show?1:0):night+((show?1:0)-night)*.03;dark=still?0:dark*.985;shake=still?0:shake*.88;
 placed.forEach(p=>{const q=(t-p.t-(still?-9e9:520))/420;if(q>=1&&!p.l){p.l=1;shake=14;dust(ZONE[p.i],'#DCCFE6');beep(110,.2,'sine',.25,0,40)}});
 parts=parts.filter(p=>(p.l-=.028)>0);floats=floats.filter(f=>t-f.t<1700)}
function draw(t){
 const m=still?1:.08;for(const k in cam)cam[k]+=(camT[k]-cam[k])*m;night=still?(show?1:0):night+((show?1:0)-night)*.03;dark=still?0:dark*.985;shake=still?0:shake*.88;
 const usar=quieto();if(usar){for(const k in cam)cam[k]=camT[k];night=show?1:0;armarCapas()}
 g.setTransform(S,0,0,S,0,0);if(!usar){g.fillStyle='#12061A';g.fillRect(0,0,1440,940)}
 const sx=still?0:Math.sin(t/17)*shake,sy=still?0:Math.cos(t/13)*shake;g.setTransform(cam.z*S,0,0,cam.z*S,(720-cam.x*cam.z+sx)*S,(470-cam.y*cam.z+sy)*S);
 if(usar){const k=night;capa(capas.A);backEstrellas(t,k);capa(capas.B);backNoria(t,k);capa(capas.C)}else back(t);
 huellas();
 if(play&&lvl<6){const[x,y,z]=ZONE[lvl],[a,b]=P(x,y),s=1+(still?0:.12*Math.sin(t/180));g.strokeStyle='#00E6AC';g.lineWidth=6;g.setLineDash([22,14]);g.lineDashOffset=still?0:-t/25;g.beginPath();g.ellipse(a,b,96*s,48*s,0,0,7);g.stroke();g.setLineDash([])}
 let L=usar?[...DECOR_VIVO]:[...DECOR];placed.forEach(p=>{const q=(t-p.t-(still?-9e9:520))/420;if(q<0)return;if(q>=1&&!p.l){p.l=1;shake=14;dust(ZONE[p.i],'#DCCFE6');beep(110,.2,'sine',.25,0,40)}L.push(...PIECE[p.i](still?0:ease(q),p.s).map(e=>p.i<2?e:[e[0],()=>{atenua=en('base')?0:.4;e[1]();atenua=0}]))});
 if(show)crowd.forEach(c=>{const q=still?1:Math.min(1,Math.max(0,(t-showT-c.d)/2200));if(!q)return;const x=5.9+(c.x-5.9)*Math.max(0,q*1.4-.4),y=12+(c.y-12)*q,jump=still?0:q<1||dark>.3?Math.abs(Math.sin(t/90+c.p))*2:Math.pow(Math.abs(Math.sin(t/260+c.p*.12)),2)*13;L.push([x+y,()=>person(x,y,c.c,jump,q==1&&dark<.3&&(c.p*10|0)%3==0)])});
 L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 if(truck){const q=(t-truck.t)/1500;if(q>1||still)truck=null;else{const x=-3+q*18,y=12.8;box(x,y,2.6,.9,8,60,truck.c);box(x+2.65,y+.05,.8,.8,8,40,WHITE);poly([P(x+2.8,y+.86,26),P(x+3.3,y+.86,26),P(x+3.3,y+.86,42),P(x+2.8,y+.86,42)],'#2A0F3A');for(const w of[.4,1.9,3]){const[a,b]=P(x+w,y+.95,4);g.fillStyle='#12061A';g.beginPath();g.arc(a,b,10,0,7);g.fill();g.fillStyle='#B6A3C4';g.beginPath();g.arc(a,b,4,0,7);g.fill()}}}
 if(night>.05){g.fillStyle='#0c0312';g.globalAlpha=night*.22+Math.min(.6,dark*.6);g.fillRect(-300,-300,2100,1700);
  if(show&&dark<.3&&pick[0]!=null)for(let k=0;k<7;k++){const s=P(3.7+k*.75,2.5,190),w=still?(k-3)*70:Math.sin(t/800+k*.9)*230;g.globalAlpha=(!foco||foco.todo?.17:foco.truss?.32:.1)*night;poly([[s[0]-4,s[1]],[s[0]+4,s[1]],[s[0]+w+62,790],[s[0]+w-62,790]],k%2?'#00E6AC':'#c04bb0')}g.globalAlpha=1}
 if(show&&!still&&dark<.3)for(const x of[3.3,8.6]){const q=(t/2600)%1;if(q<.28){const[a,b]=P(x,2.9,34);const e=q/.28;for(let k=0;k<9;k++){const u=k/9;g.globalAlpha=.3*(1-e)*(1-u*.5);g.fillStyle='#F4EEF7';g.beginPath();g.arc(a+Math.sin(k*2+t/200)*u*14,b-u*210*Math.min(1,e*2),6+u*20,0,7);g.fill()}g.globalAlpha=1}}
 parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.1;p.vx*=.95;p.l-=.028;g.globalAlpha=Math.max(0,p.l);g.fillStyle=p.c;g.fillRect(p.x,p.y,p.s,p.s*.6);g.globalAlpha=1});
 if(play&&lvl<6){const[x,y,z]=ZONE[lvl],[a,b]=P(x,y),h=b-z*.55+(still?0:Math.sin(t/220)*10);poly([[a-26,h-30],[a+26,h-30],[a,h]],'#00E6AC')}
 if(flash>=0){const[a,b]=P(...ZONE[flash]),s=still?1:1+.12*Math.sin(t/110);poly([[a,b-74*s],[a+46*s,b],[a-46*s,b]],'#F4EEF7');g.fillStyle='#922181';g.font='700 42px Poppins,sans-serif';g.textAlign='center';g.fillText('!',a,b-10)}
 floats=floats.filter(f=>t-f.t<1700);floats.forEach(f=>{const k=(t-f.t)/1700,[a,b]=P(...f.z),pop=still?1:k<.1?.6+k*6:1.2-.2*Math.min(1,(k-.1)*8);g.globalAlpha=still?1:1-k*k*k;g.save();g.translate(a,b-30-(still?.3:k)*80);g.scale(pop,pop);g.font='700 48px "JetBrains Mono",monospace';g.textAlign='center';g.lineWidth=10;g.lineJoin='round';g.strokeStyle='#12061A';g.strokeText(f.s,0,0);g.fillStyle=f.c;g.fillText(f.s,0,0);g.restore();g.globalAlpha=1});
}
function loop(t){if(t>freeze){if(visible&&!document.hidden)draw(t);else avanza(t)}if(Math.round(shown)!==Math.round(target)){const d=target-shown;shown=Math.abs(d)<12?target:shown+d*.12;$('caja').textContent=eur(shown)}requestAnimationFrame(loop)}
/* Canvas de menos de 500 px de ancho (CSS): zoom máximo 1,05 y encuadre dentro del lienzo, para que el recinto y la noria no salgan por el borde */
const look=(i,z=1.35)=>{if(still)return;if(i==null){camT={x:720,y:470,z:1};return}const[a,b]=P(ZONE[i][0],ZONE[i][1],ZONE[i][2]/2);let x=a*.6+720*.4,y=b*.6+470*.4;if(cv.clientWidth&&cv.clientWidth<500){z=Math.min(z,1.05);x=Math.min(BW-720/z,Math.max(720/z,x));y=Math.min(BH-470/z,Math.max(470/z,y))}camT={x,y,z}};
const fl=(s,i,c)=>floats.push({s,z:ZONE[i],t:T(),c});
/* ===== MÓVIL (≤ 620 px): recinto fijo arriba; el camión sale con el recinto a la vista; el foco vuelve al panel ===== */
const movil=()=>matchMedia('(max-width:620px)').matches;
function conRecinto(cb){if(!movil())return cb();const r=cv.getBoundingClientRect();if(r.top>=-1&&r.bottom<=innerHeight+1)return cb();
 const y=Math.max(0,scrollY+$('top').getBoundingClientRect().top);if(still){scrollTo({top:y,behavior:'auto'});return cb()}
 let fin=false;const ya=()=>{if(fin)return;fin=true;clearTimeout(tp);document.removeEventListener('scrollend',ya);cb()},tp=setTimeout(ya,350);document.addEventListener('scrollend',ya);scrollTo({top:y,behavior:'smooth'})}
function alPanel(){if(!movil())return;const p=$('panel');p.scrollIntoView({block:'start',behavior:still?'auto':'smooth'});const f=p.querySelector('button:not([disabled])');if(f)f.focus({preventScroll:true});else{p.tabIndex=-1;p.focus({preventScroll:true})}}
const medir=()=>document.documentElement.style.setProperty('--stk',(movil()?$('top').offsetHeight:0)+'px');
/* ===== FLUJO ===== */
function hud(){$('lv').innerHTML=DB.map((_,k)=>`<i class="${res[k]||''}"></i>`).join('');$('caja').textContent=eur(shown)}
const dots=()=>`<span class="calls">Llamadas${[0,1,2].map(k=>`<i class="${k<calls?'on':''}"></i>`).join('')}</span>`;
function prep(){const tr=TRACK[dep[0]];foco=FOCOS[dep[0]];ING=tr.ing;FIJO=tr.fijo;DB=tr.d;const r=rng(ed*7+DEPS.findIndex(d=>d===dep));R=DB.map(d=>({t:d.t,ico:d.ico,ref:d.ref,...d.v[r()*d.v.length|0]}));order=R.map(()=>{const a=[0,1,2];for(let i=2;i;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a});M=DEPS.map(d=>d[0]).filter(k=>k!==dep[0]).map(k=>({k,...MIS[k][r()*2|0]}));const e=[...EVS[dep[0]]];evs=[];for(let i=0;i<3;i++)evs.push(e.splice(r()*e.length|0,1)[0])}
function inicio(){run++;avisoOk=null;foco=null;lvl=0;pick=[];paid=[];res=[];placed=[];show=0;night=0;floats=[];flash=-1;calls=3;asked={};play=false;dark=0;truck=null;sel=-1;mis=[];dia=1;leyes=0;look(null);$('toast').style.display='none';$('toast').className='';$('cl').textContent='Caja prevista';$('caja').className='m';if(dep){prep();shown=target=ING-FIJO}else{shown=target=0}hud();$('caja').textContent=dep?eur(shown):'—';
 $('panel').innerHTML=`<div class="row"><span class="tag">El juego · 3 minutos</span><span class="calls">Edición #${ed}${ed!==edHoy?' (pasada)':''}</span></div><h1 class="t1">Lo que te queda</h1>${reto?`<div class="reto">${retoDep?retoDep[1]:'Alguien'} te reta: consiguió el ${reto} % de lo posible. Supéralo.</div>`:''}<p>Un festival de tres días en Galicia, ${AFORO} personas al día. Cada departamento juega su propia partida: seis decisiones, tres llamadas para leer la letra pequeña, tres noches de show. Si rompes una norma, te enteras en el acto. Y los otros departamentos te harán preguntas.</p><p class="mt10"><b>¿De qué eres?</b></p><div class="deps">${DEPS.map(d=>`<button class="dep" data-d="${d[0]}"><span>${d[2]}</span>${d[1]}</button>`).join('')}</div><p class="note">Festival, proveedores y cifras son ficticios y no son tarifas de mercado. Las normas citadas son reales, resumidas para el juego: no es asesoramiento legal.</p>`;
 document.querySelectorAll('.dep').forEach(b=>b.onclick=()=>{dep=DEPS.find(d=>d[0]===b.dataset.d);prep();shown=target=ING-FIJO;hud();beep(660,.08,'triangle');$('panel').innerHTML=`<h1 class="sr">Lo que te queda</h1><span class="tag">${dep[2]} ${TRACK[dep[0]].rol}</span><h2 class="m8">${eur(ING-FIJO)} para seis decisiones.</h2><p>${TRACK[dep[0]].intro}</p><p class="mt8">Cada opción dice lo que incluye; lo que no, está en la letra pequeña. Solo tienes tres llamadas.</p><button class="btn" id="go0">Empezar</button>`;$('go0').onclick=nivel})}
function nivel(){play=true;sel=-1;const r=R[lvl];look(lvl,1.12);if(lvl===0)ev('juego_inicio',{departamento:dep[0]});
 $('panel').innerHTML=`<h1 class="sr">Lo que te queda</h1><div class="row"><span class="tag">Fase ${lvl+1} de 6 · ${r.ico} ${r.t}</span>${dots()}</div><h2 class="m6-2">${r.q}</h2><p>Toca una oferta para verla. Luego contrata, o gasta una llamada para saber qué no incluye.</p><div class="cards" id="cards"></div><div class="acts" id="acts"></div>`;
 pintar()}
function pintar(){const r=R[lvl];$('cards').innerHTML=order[lvl].map((k,n)=>{const o=r.o[k],a=asked[lvl+'-'+k];return `<button class="card ${sel===k?'sel':''}" data-k="${k}" aria-pressed="${sel===k}"><span class="cn"><kbd>${n+1}</kbd><b>${o.n}</b></span><em>${eur(o.p)}</em><ul>${o.inc.map(i=>`<li>${i}</li>`).join('')}</ul><div class="lp ${a?(o.ex||o.ley?'mal':'si'):'no'}">${a?`Letra pequeña: ${o.lp}`:'Letra pequeña: sin leer'}</div></button>`}).join('');
 const o=sel>=0?r.o[sel]:null,a=o&&asked[lvl+'-'+sel];
 $('acts').innerHTML=o?`<button class="btn" id="go">${dep[0]==="produccion"?"Contratar a "+o.n:"Elegir: "+o.n}</button><button class="btn s" id="call" ${calls&&!a?'':'disabled'}>${a?'Ya lo has preguntado':calls?`Llamar y preguntar qué no incluye (${calls})`:'Sin llamadas'}</button>`:`<span class="calls">Teclas 1, 2 y 3 para elegir. Enter para contratar.</span>`;
 document.querySelectorAll('.card').forEach(b=>b.onclick=()=>{sel=+b.dataset.k;beep(520,.05,'triangle',.04);pintar()});
 if(o){$('go').onclick=()=>elige(sel);$('call').onclick=()=>{if(!calls||a)return;calls--;asked[lvl+'-'+sel]=1;beep(950,.07,'sine',.08);beep(950,.07,'sine',.08,.14);pintar()}}}
let avisoOk=null;
function elige(k){const i=lvl,o=R[i].o[k];pick[i]=k;play=false;document.querySelectorAll('#panel button').forEach(b=>b.disabled=true);
 const me=run;conRecinto(()=>{if(me!==run)return;
 truck={t:T(),c:[DARK,PUR,MINT,WHITE,PUR,DARK][i]};placed.push({i,t:T(),s:o.ley||o.ex?-1:1});fl('−'+eur(o.p),i,'#00E6AC');target-=o.p;beep(330,.07);beep(494,.1,'square',.05,.08);
 if(o.ley){res[i]='no';leyes++;setTimeout(()=>{if(me!==run)return;flash=i;shake=22;dark=1.6;freeze=T()+110;look(i,1.4);dust(ZONE[i],'#922181',30);beep(160,.5,'sawtooth',.12,0,60);beep(120,.5,'sawtooth',.1,.25,50);
   paid[i]=o.ley.c;target-=o.ley.c;$('caja').className='m bad';fl('−'+eur(o.ley.c),i,'#F4EEF7');
   $('toast').className='ley';$('toast').innerHTML=`<b>⚠ Aviso de normativa · ${o.ley.ref}</b><div class="ley-t">${o.ley.txt}</div><div class="ley-t"><strong>${o.ley.por}</strong> −${eur(o.ley.c)}.</div><div class="ley-t">Primera factura, antes de abrir. El proveedor no la paga: la pagas tú.</div><button class="btn" id="ley-ok">Entendido</button>`;$('toast').style.display='block';
   /* El aviso no se cierra solo: el juego avanza al pulsar «Entendido» (o Intro/Espacio con el foco ahí), una sola vez. */
   const ok=$('ley-ok');avisoOk=()=>{if(!avisoOk||me!==run){avisoOk=null;return}avisoOk=null;$('toast').style.display='none';$('toast').className='';$('toast').innerHTML='';$('caja').className='m';flash=-1;siguiente();movil()||$('panel').scrollIntoView({block:'start',behavior:still?'auto':'smooth'})};
   ok.onclick=()=>avisoOk&&avisoOk();$('toast').scrollIntoView({block:'start',behavior:still?'auto':'smooth'});ok.focus({preventScroll:true})},still?50:900)}
 else{res[i]=o.ex||o.por.startsWith('Sin extras, pero')?'ex':'ok';hud();setTimeout(()=>me===run&&siguiente(),still?50:1050)}
 hud()})}
function siguiente(){lvl++;hud();if(lvl===2||lvl===4||lvl===6)mision((lvl/2|0)-1);else if(lvl<6)nivel();else listo();alPanel()}
function mision(j){const m=M[j],d=DEPS.find(x=>x[0]===m.k),mio=false,v=m.v;look(j===0?1:j===1?0:0,1.1);
 $('panel').innerHTML=`<h1 class="sr">Lo que te queda</h1><div class="row"><span class="tag p">Pregunta de otro departamento · ${d[2]} ${d[1]}</span><span class="calls">En juego: ${eur(v)}</span></div><div class="mis"><h2 class="h-mis">${m.q}</h2>${m.o.map((o,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd>${o}</button>`).join('')}</div><p class="note">Si aciertas, el otro departamento no te cuesta nada y te ahorra el apaño. Si fallas, lo pagas tú.</p>`;
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,ok=i===m.c;mis[j]={k:m.k,ok,v,mio};document.querySelectorAll('.opt').forEach((x,n)=>{x.disabled=true;if(n===m.c)x.classList.add('ok');else if(n===i)x.classList.add('ko')});
  if(ok){target+=v;fl('+'+eur(v),j===0?1:0,'#00E6AC');beep(880,.08,'triangle',.08);beep(1318,.14,'triangle',.08,.08)}else{target-=v;shake=10;fl('−'+eur(v),j===0?1:0,'#F4EEF7');beep(180,.3,'sawtooth',.08,0,90)}
  b.insertAdjacentHTML('afterend',`<p class="mt10 fb"><b>${ok?'Correcto.':'No.'}</b> ${ok?m.ok:m.ko}</p>`);
  const me=run;setTimeout(()=>{if(me!==run)return;if(lvl<6)nivel();else listo();alPanel()},still?100:2600)})}
function listo(){look(null);$('panel').innerHTML=`<h1 class="sr">Lo que te queda</h1><span class="tag">Recinto montado</span><h2 class="m6">Crees que te quedan ${eur(target)}.</h2><p>Tres noches de show. Cuando llegue un coste que no esperabas, para la aguja en la zona verde: si la discutes a tiempo, pagas un 30 % menos. Espacio, Enter o toque.</p><button class="btn" id="open">Abrir puertas · día 1</button>`;$('open').onclick=noche}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function discutir(){return new Promise(res=>{const t0=T(),ph=Math.random()*3;let pos=0,done=false;const end=v=>{if(done)return;done=true;hitCb=null;res(v)};const mv=()=>{if(done)return;pos=50+48*Math.sin((T()-t0)/420+ph);const s=$('nd');if(!s)return end(false);s.style.left=pos+'%';if(T()-t0>5000)return end(false);requestAnimationFrame(mv)};hitCb=()=>end(pos>=38.5&&pos<=61);$('hit').onclick=()=>hitCb&&hitCb();mv()})}
async function noche(){const me=run,ok=()=>me===run,H=['21:00','23:30','22:00','01:00','20:30','03:30'];let evTotal=0,evLog=[];
 $('panel').innerHTML=`<h1 class="sr">Lo que te queda</h1><span class="tag">Noche de show</span><h2 id="clock" class="m6">Día 1 · puertas abiertas</h2><p>Atento a la caja.</p>`;movil()?scrollTo({top:0,behavior:still?'auto':'smooth'}):$('stage').scrollIntoView({behavior:still?'auto':'smooth'});
 for(let d=0;d<3;d++){dia=d+1;show=1;showT=T();step=0;$('cl').textContent='Caja real';$('clock').textContent=`Día ${dia} · puertas abiertas`;await wait(still?100:2400);if(!ok())return;
  for(let i=d*2;i<d*2+2;i++){const o=R[i].o[pick[i]];$('clock').textContent=`Día ${dia} · ${H[i]} · ${R[i].t}`;look(i);await wait(still?50:650);if(!ok())return;
   if(o.ley){fl('ya pagado',i,'#B6A3C4');beep(220,.1,'triangle',.05);await wait(still?50:700)}
   else if(o.ex){flash=i;shake=20;freeze=T()+90;if(i==2)dark=2.2;dust(ZONE[i],'#922181',18);beep(200,.35,'sawtooth',.1,0,70);
    $('toast').innerHTML=`<b>+${eur(o.ex)}</b>${o.por}<div id="tb"><u></u><s id="nd"></s></div><button id="hit">Discutir la factura</button>`;$('toast').style.display='block';
    const w=await discutir();if(!ok())return;const c=Math.round(o.ex*(w?REB:1)/10)*10;paid[i]=c;target-=c;$('caja').className='m bad';fl('−'+eur(c),i,'#F4EEF7');shake=w?6:16;
    $('toast').innerHTML=w?`<b>−${eur(o.ex-c)} en la factura</b>Lo tenías claro y lo discutiste a tiempo. Pagas ${eur(c)}.`:`<b>${eur(c)}</b>Pagas la factura entera.`;if(w){beep(784,.09,'triangle',.1);beep(1175,.16,'triangle',.1,.09)}else beep(130,.4,'sawtooth',.09,0,60);
    await wait(still?100:1500);if(!ok())return;$('toast').style.display='none';$('caja').className='m';flash=-1}
   else{paid[i]=0;fl('OK',i,'#00E6AC');beep(880,.08,'triangle',.08);beep(1175,.12,'triangle',.08,.08);await wait(still?50:750)}}
  const ev=evs[d],prot=ev.dep<0||!(R[ev.dep].o[pick[ev.dep]].ex||R[ev.dep].o[pick[ev.dep]].ley),delta=ev.c<0?-ev.c:prot?0:-ev.c;evTotal+=delta;evLog.push({ev,delta,prot});const zi=ev.dep<0?3:ev.dep;look(zi,1.2);
  if(delta)fl((delta>0?'+':'−')+eur(Math.abs(delta)),zi,delta>0?'#00E6AC':'#F4EEF7');target+=delta;$('toast').innerHTML=`<b>${ev.t}</b>${prot||ev.c<0?ev.b:ev.m} ${delta?(delta>0?'+':'−')+eur(Math.abs(delta)):''}`;$('toast').style.display='block';beep(delta<0?180:660,.25,'triangle',.1);await wait(still?100:2300);if(!ok())return;$('toast').style.display='none';
  if(d<2){show=0;look(null);$('clock').textContent=`Amanece · cierre del día ${dia}`;await wait(still?100:1800);if(!ok())return}}
 look(null);await wait(still?50:700);if(ok())fin(evLog,evTotal)}
function fin(evLog,evTotal){const s=R.map((r,i)=>({t:r.t,ico:r.ico,ref:r.ref,o:r.o[pick[i]],p:paid[i]||0,res:res[i]})),sum=f=>s.reduce((a,x)=>a+f(x),0);
 const creia=ING-FIJO-sum(x=>x.o.p),misT=mis.reduce((a,m)=>a+(m.ok?m.v:-m.v),0),real=creia-sum(x=>x.p)+misT+evTotal;
 const top=ING-FIJO-R.reduce((a,r)=>a+Math.min(...r.o.map(o=>o.p+(o.ley?o.ley.c:Math.round(o.ex*REB/10)*10))),0)+M.reduce((a,m)=>a+m.v,0)+evs.reduce((a,e)=>a+(e.c<0?-e.c:0),0);
 const pct=Math.max(0,Math.min(100,Math.round(real/top*100))),rec=pct>best&&best>0;best=Math.max(best,pct);ev('juego_fin',{departamento:dep[0],pct,avisos:leyes});
 const nEx=s.filter(x=>x.res==='ex').length,nOk=s.filter(x=>x.res==='ok').length,barato=s.filter((x,i)=>x.o.p===Math.min(...R[i].o.map(o=>o.p))).length;
 const rango=pct>=97?'Producción de primera':pct>=85?'Buen ojo':pct>=65?'La letra pequeña te rozó':'La letra pequeña te ganó';
 const perfil=leyes>=2?'Vas a lo barato y lo pagas en inspecciones.':nEx>=3?'Decides por el precio de portada.':nOk===6?'Cierre fino: lo que hace falta, por escrito y sin sustos.':barato>=4?'Aprietas el precio y te lo cobran después.':'Lees la letra pequeña a medias.';
 const grid=s.map(x=>({ok:'🟩',ex:'🟨',no:'🟥'})[x.res]).join('')+' · '+mis.map(m=>MICO[m.k]+(m.ok?'✅':'❌')).join(' ');
 const url=URL_JUEGO+`?ed=${ed}&reto=${pct}&dep=${dep[0]}&utm_source=reto`;const rival=DEPS.find(d=>d!==dep&&(!retoDep||d!==retoDep))||DEPS[1];
 const share=`Lo que te queda · edición #${ed} · ${dep[1]}\n${grid}\n${pct} % de lo que se podía ganar en ${dep[1].toLowerCase()}. ¿Lo superas desde tu departamento?\n${url}`;
 $('panel').innerHTML=`<h1 class="sr">Lo que te queda</h1><section class="blq b-res"><div class="row"><span class="tag">Liquidación · tres días</span><span class="calls">Tu mejor marca: ${best} %${rec?' · nueva':''}</span></div><div class="pct">${pct} %</div><p>de lo que se podía ganar llevando ${dep[1].toLowerCase()} en este festival</p><div class="grid" aria-label="Resultado por partidas">${grid}</div><h2 class="mt6">${rango}</h2>${reto?`<div class="reto">${pct>reto?`${dep[1]} ${pct} % · ${retoDep?retoDep[1]:'rival'} ${reto} %. Reto superado.`:pct==reto?`Empate al ${reto} %.`:`${dep[1]} ${pct} % · ${retoDep?retoDep[1]:'rival'} ${reto} %. Te faltaron ${reto-pct} puntos.`}</div>`:''}
 <div class="perfil"><b>Tu perfil:</b> ${perfil}${leyes?` ${leyes} aviso${leyes>1?'s':''} de normativa.`:' Ningún aviso de normativa.'}</div>
 <div class="two"><div class="n">Creías que te quedaban<b>${eur(creia)}</b></div><div class="n r">Te quedaron<b>${eur(real)}</b></div></div>
</section>
 <section class="blq b-comp"><button class="btn" id="sh">Copiar y retar a los de ${rival[1].toLowerCase()}</button><div class="alt"><a class="btn s" id="wa" target="_blank" rel="noopener">Enviar por WhatsApp</a><button class="btn s" id="img">Descargar imagen</button></div></section>
 ${CAPTACION?captacionHtml():''}
 <section class="blq b-rev cta"><a class="btn" id="cta-rev" target="_blank" rel="noopener">Pedir la revisión en 72 h</a><a class="btn s" id="cta-demo" target="_blank" rel="noopener">Ver la demo de Margen Directo</a><p class="note">Sin coste y con acuerdo de confidencialidad antes de enviar nada.</p></section>

 <section class="blq b-resto"><div class="acts"><button class="btn s" id="re">Jugar otra vez</button><button class="btn s" id="otro">Otro festival</button><button class="btn s" id="dp">Cambiar de departamento</button></div>
 <form id="f"><span class="tag">Ahora con tu último evento</span><label>Ingresos (€)<input id="a1" inputmode="numeric" autocomplete="off"></label><label>Lo que pensabas gastar (€)<input id="a2" inputmode="numeric" autocomplete="off"></label><label>Lo que te facturaron (€)<input id="a3" inputmode="numeric" autocomplete="off"></label><button class="btn s">Ver lo que me quedó</button><div id="own" role="status"></div></form>
 <details><summary>Ver partida a partida y referencias públicas</summary><ul>${s.map(x=>`<li>${x.ico} ${x.t}, ${x.o.n}: ${x.res==='no'?`aviso de normativa (${x.o.ley.ref}), +${eur(x.p)}. ${x.o.ley.por}`:x.p?`+${eur(x.p)}. ${x.o.por}`:x.o.por}${x.ref?` <small class="refp">Referencia pública: ${x.ref}</small>`:''}</li>`).join('')}${mis.map(m=>`<li>Pregunta de ${m.k}: ${m.ok?'+':'−'}${eur(m.v)}</li>`).join('')}${evLog.map(e=>`<li>${e.ev.t}: ${e.delta?(e.delta>0?'+':'−')+eur(Math.abs(e.delta)):'sin coste'}</li>`).join('')}</ul></details>
 <p class="note">Festival y proveedores ficticios. Los precios se han calibrado con pliegos, memorias y tarifas públicas de 2025-2026 (referencias arriba), pero no son tarifas de mercado. Normas reales, resumidas para el juego; no es asesoramiento legal. Lo que escribas se calcula en tu navegador: no se guarda ni se envía.</p></section>`;
 $('wa').href='https://wa.me/?text='+encodeURIComponent(share);$('wa').onclick=()=>ev('juego_compartir',{canal:'whatsapp'});$('cta-rev').href=URL_REVISION;$('cta-rev').onclick=()=>ev('juego_cta',{destino:'revision'});$('cta-demo').href=URL_DEMO;$('cta-demo').onclick=()=>ev('juego_cta',{destino:'demo'});if(CAPTACION)captacion(pct);$('re').onclick=()=>{inicio();nivel();scrollTo(0,0)};$('otro').onclick=()=>{ed=edHoy+Math.floor(Math.random()*1e6)+1;inicio();nivel();scrollTo(0,0)};$('dp').onclick=()=>{dep=null;inicio();scrollTo(0,0)};$('img').onclick=()=>{ev('juego_compartir',{canal:'imagen'});tarjeta(creia,real,rango,pct,grid)};
 $('sh').onclick=e=>{const b=e.currentTarget;ev('juego_compartir',{canal:'copiar'});(navigator.clipboard?navigator.clipboard.writeText(share):Promise.reject()).then(()=>b.textContent='Copiado. Pégalo donde quieras.',()=>prompt('Copia el reto:',share))};
 $('f').onsubmit=e=>{e.preventDefault();const[n1,n2,n3]=['a1','a2','a3'].map(i=>{const v=$(i).value.trim().replace(/[\s€.]/g,'').replace(',','.');return v===''?NaN:+v});if(![n1,n2,n3].every(n=>n>=0)||!n1){$('own').textContent='Escribe las tres cifras.';return}const d=n3-n2;
  $('own').textContent=`Pensabas quedarte con ${eur(n1-n2)}. Te quedaron ${eur(n1-n3)}.${d>0?` Hay ${eur(d)} de diferencia (${Math.round(d/n1*100)} % de lo que ingresaste).`:d<0?` Gastaste ${eur(-d)} menos de lo previsto.`:' Gastaste lo previsto.'}`;ev('juego_calculadora',{})}}
/* ===== CAPTACIÓN (CRM). Apagada: CAPTACION=false. Va tras el resultado y el compartir; el juego se acaba y se comparte sin dar el correo.
   Se envía por POST (application/x-www-form-urlencoded) al webhook. Nunca se envían las tres cifras de la calculadora. ===== */
const CAP_TEXTO={produccion:'Con el checklist de producción técnica de eventos 2026.',sonido:'Con la calculadora de tarifa mínima 2026.',luces:'Con la calculadora de tarifa mínima 2026.',video:'Con la calculadora de tarifa mínima 2026.'};
const captacionHtml=()=>`<form id="cap" novalidate aria-labelledby="cap-t"><h2 id="cap-t" class="m6">Te envío tu resultado</h2><p>${CAP_TEXTO[dep[0]]}</p>
 <label>Nombre (opcional)<input id="cap-n" name="nombre" maxlength="80" autocomplete="given-name"></label>
 <label>Correo<input id="cap-e" name="email" type="email" inputmode="email" maxlength="254" autocomplete="email" aria-required="true" required></label>
 <div class="sr" aria-hidden="true"><label>No rellenar este campo<input id="cap-w" name="website" tabindex="-1" autocomplete="off"></label></div>
 <label class="chk"><input id="cap-c" name="consentimiento" type="checkbox"><span>Acepto recibir mi resultado, el recurso y 3 correos de Brain Streaming. He leído la <a href="${URL_PRIVACIDAD}" target="_blank" rel="noopener">política de privacidad</a>.</span></label>
 <button class="btn s" id="cap-b">Enviármelo</button><div id="cap-s" class="estado" role="status"></div></form>`;
function captacion(pct){const f=$('cap'),s=$('cap-s'),b=$('cap-b');let vuelo=false,hecho=false;
 const msg=t=>{s.textContent=t};
 const errorDe=e=>/mail|correo/i.test(e||'')?'Escribe un correo válido.':/consent/i.test(e||'')?'Marca la casilla para que pueda enviártelo.':'No se ha podido enviar. Inténtalo de nuevo en un rato.';
 f.onsubmit=async e=>{e.preventDefault();if(vuelo||hecho)return;
  const email=$('cap-e').value.trim();
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg('Escribe un correo válido.');$('cap-e').focus();return}
  if(!$('cap-c').checked){msg('Marca la casilla para que pueda enviártelo.');$('cap-c').focus();return}
  vuelo=true;b.disabled=true;msg('Enviando…');
  const cuerpo=new URLSearchParams({email,nombre:$('cap-n').value.trim().slice(0,80),consentimiento:'true',website:$('cap-w').value,departamento:dep[0],pct:String(pct),edicion:String(ed),avisos:String(leyes),utm_source:UTM});
  try{
   const r=await fetch(WEBHOOK,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:cuerpo,credentials:'omit',referrerPolicy:'no-referrer'});
   const j=await r.json();
   if(j&&j.ok===true){hecho=true;msg('Enviado. Mira tu correo en unos minutos.');ev('juego_lead',{departamento:dep[0]})}
   else{msg(errorDe(j&&j.error));b.disabled=false}
  }catch(x){msg('No se ha podido enviar. Inténtalo de nuevo en un rato.');b.disabled=false}
  vuelo=false}}
/* Imagen para compartir: 1200 × 1200, plana. El recinto se pinta aparte a 1440 × 940 (no depende del tamaño de pantalla).
   Se lee en miniatura: porcentaje enorme, departamento y frase en letra grande, logotipo y las dos cifras. */
function pintaTarjeta(creia,real,rango,pct,grid){const k=document.createElement('canvas');k.width=k.height=1200;const x=k.getContext('2d');
 const par=(px,py,w,h,c,sk=38)=>{x.fillStyle=c;x.beginPath();x.moveTo(px+sk,py);x.lineTo(px+w,py);x.lineTo(px+w-sk,py+h);x.lineTo(px,py+h);x.closePath();x.fill()};
 const f=(t,px,py,o,c,al='left')=>{x.font=o;x.fillStyle=c;x.textAlign=al;x.fillText(t,px,py)};
 x.fillStyle='#1B0A26';x.fillRect(0,0,1200,1200);
 x.drawImage(cv,120,90,1200,620,0,0,1200,620);
 x.fillStyle='#662181';x.fillRect(0,620,1200,12);
 par(34,660,640,250,'#00E6AC');{const P0=pct+' %';x.font='700 190px "JetBrains Mono",monospace';const w1=x.measureText(P0).width,px=Math.min(190,Math.floor(190*(616-104)/w1));f(P0,104,876,'700 '+px+'px "JetBrains Mono",monospace','#2A0F3A')}
 par(716,668,440,72,'#662181');{const T0=dep[1].toUpperCase();x.font='600 40px Poppins,sans-serif';const w0=x.measureText(T0).width,px=Math.min(40,Math.floor(40*(1156-766-34)/w0));f(T0,766,722-(40-px)/2,'600 '+px+'px Poppins,sans-serif','#F4EEF7')}
 f('de lo que se',716,800,'400 44px Poppins,sans-serif','#DCCFE6');f('podía ganar',716,856,'400 44px Poppins,sans-serif','#DCCFE6');if(grid){const[a,b]=grid.split(' · ');x.textBaseline='alphabetic';const fila=(t,py)=>{if(!t)return;let px=38;x.font=px+'px sans-serif';const w=x.measureText(t).width;if(w>1156-736)px=Math.floor(px*(1156-736)/w);f(t,736,py,px+'px sans-serif','#F4EEF7')};fila(a,914);fila(b,956)}
 {x.font='300 62px Aleo,Georgia,serif';const w2=x.measureText(rango).width,px=Math.min(62,Math.floor(62*(690-60)/w2));f(rango,60,986,'300 '+px+'px Aleo,Georgia,serif','#F4EEF7')}
 x.fillStyle='#2A1139';x.fillRect(60,1010,520,100);x.fillStyle='#00E6AC';x.fillRect(620,1010,520,100);
 f('Creía que me quedaban',80,1044,'400 26px Poppins,sans-serif','#DCCFE6');f(eur(creia),80,1094,'700 48px "JetBrains Mono",monospace','#F4EEF7');
 f('Me quedaron',640,1044,'600 26px Poppins,sans-serif','#2A0F3A');f(eur(real),640,1094,'700 48px "JetBrains Mono",monospace','#2A0F3A');
 logo(x,60,1132,300);f('Lo que te queda · brainstreaming.tech',1140,1150,'600 25px Poppins,sans-serif','#00E6AC','right');f('Edición #'+ed+' · juego con cifras ficticias',1140,1182,'400 22px Poppins,sans-serif','#B6A3C4','right');return k}
function tarjeta(creia,real,rango,pct,grid){const capasAntes=capasOn;capasOn=false;fit(true);draw(T());const k=pintaTarjeta(creia,real,rango,pct,grid);fit();capasOn=capasAntes;
 const a=document.createElement('a');a.download='lo-que-te-queda.png';a.href=k.toDataURL();a.click()}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat)return;if(avisoOk){if(e.key==='Enter'||e.key===' '){e.preventDefault();avisoOk()}return}if(hitCb&&(e.key===' '||e.key==='Enter')){e.preventDefault();hitCb();return}const c=document.querySelectorAll('.card:not(:disabled)');if(c.length&&c[e.key-1]){c[e.key-1].click();return}if(e.key==='Enter'&&$('go'))$('go').click();const o=document.querySelectorAll('.mis .opt:not(:disabled)');if(o[e.key-1])o[e.key-1].click()});
fit();
if('ResizeObserver' in window)new ResizeObserver(()=>{const w=cv.width;fit();if(cv.width!==w)draw(T())}).observe(cv);
medir();addEventListener('resize',medir);if('ResizeObserver' in window)new ResizeObserver(medir).observe($('top'));
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting}).observe(cv);
if(depQ){dep=depQ}inicio();if(depQ)nivel();requestAnimationFrame(loop);
iniciar();vista('/juego/','Lo que te queda · el juego');
