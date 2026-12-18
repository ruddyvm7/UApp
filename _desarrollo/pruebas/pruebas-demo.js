/* v2.13.6 · Versión de prueba (miuapp.cl/demo): la app real con datos ficticios, otro reloj y un recorrido guiado.
   Revisa que esté al día con index.html, que no se conecte a la base ni lea o escriba los datos reales del navegador,
   que cada momento del año muestre lo suyo, que Dona responda los ejemplos con el texto literal de los artículos y que
   los formularios de la Carrera no se abran. El recorrido se mira en un navegador (jsdom no calcula posiciones). */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { JSDOM } = require('jsdom');
const R = []; const ok = (n, c) => R.push((c ? '✅' : '❌') + ' ' + n);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.join(__dirname, '..', '..');
const leer = r => fs.readFileSync(path.join(RAIZ, r), 'utf8');
const T = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const ART = JSON.parse(leer('_desarrollo/dona-ia/articulos.json'));
const AD = require('./adelanto.js');   /* v2.15 · la prueba puede ir una versión adelante de la app (adelanto.py) */

/* ── La página ── */
let alDia = true; try { execFileSync('python3', [path.join(RAIZ, '_desarrollo/demo/armar-demo.py'), '--revisar'], { stdio: 'pipe' }); } catch (e) { alDia = false; }
ok('demo/index.html está al día con su página de origen: index.html o, si va adelantada, la de la versión siguiente (armar-demo.py --revisar)', alDia);
const idx = leer('index.html'), demo = leer('demo/index.html');
const csp = (/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(demo) || [])[1] || '';
ok('La política de contenidos no deja conectarse a la base (connect-src \'self\')', /(?:^|;)\s*connect-src 'self';/.test(csp) && !/supabase/.test(csp));
ok('Sin supabase-js, sin manifiesto (no se instala) y sin indexar', !/@supabase\//.test(demo) && !/rel="manifest"/.test(demo) && /<meta name="robots" content="noindex,nofollow">/.test(demo));
const scr = h => [...h.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const sDemo = scr(demo);
ok('Carga el simulador antes que todo, y la guía y la marca UA al final', /^\/demo\/simulador\.js\?v=/.test(sDemo[0]) && /^\/demo\/guia\.js\?v=/.test(sDemo[sDemo.length - 2]) && /^\/demo\/marca-ua\.js\?v=/.test(sDemo[sDemo.length - 1]));
/* la página de origen es la de la app o, con adelanto, la de la versión siguiente; cada archivo sale del adelanto si viene ahí */
const sOrigen = scr(AD.leer('index.html')).filter(u => !/^https:/.test(u)).map(u => u.replace(/^\.\//, '').replace(/\?v=.*$/, ''));
ok('Carga los mismos archivos que su página de origen, en el mismo orden y con la versión (huella) de cada uno', sOrigen.length >= 15 && JSON.stringify(sDemo.slice(1, -2)) === JSON.stringify(sOrigen.map(r => (AD.trae(r) ? '/demo/adelanto/' : '/') + r + '?v=' + AD.huella(r))));
if (AD.hay) {
  const trae = AD.archivos(), origen = JSON.parse(leer('_desarrollo/demo/adelanto/origen.json'));
  ok('Versión adelantada: la prueba carga desde /demo/adelanto/ los ' + trae.length + ' archivos de la app que cambian (' + origen.rama + ')', trae.length > 0 && trae.every(r => demo.includes('"/demo/adelanto/' + r + '?v=' + AD.huella(r) + '"')) && JSON.stringify(origen.archivos) === JSON.stringify(trae) && /^[0-9a-f]{40}$/.test(origen.commit));
  ok('  ninguno pisa a la app: cada uno es distinto del que reciben los estudiantes, o nuevo', trae.every(r => !fs.existsSync(path.join(RAIZ, r)) || leer(r) !== AD.leer(r)) && !trae.includes('index.html'));
  ok('  y la página de la app no los conoce', !/adelanto/.test(idx) && trae.filter(r => !fs.existsSync(path.join(RAIZ, r))).every(r => !idx.includes(r)));
}
/* v2.14 · imagen de la marca UA (Manual de Marca UA 2025, pregrado): solo en la versión de prueba */
const cssMarca = leer('demo/marca-ua.css'), fuentesMarca = [...cssMarca.matchAll(/url\(\.\.\/(fuentes\/[^)]+)\)/g)].map(m => m[1]);
ok('Marca UA: la prueba carga demo/marca-ua.css después de la guía, y la app real no la carga', /<link rel="stylesheet" href="\/demo\/guia\.css\?v=[^"]+">\n<link rel="stylesheet" href="\/demo\/marca-ua\.css\?v=[^"]+">/.test(demo) && !/marca-ua/.test(idx));
ok('  sus letras (Montserrat y Barlow Condensed) están en fuentes/, con su licencia OFL', fuentesMarca.length === 4 && fuentesMarca.every(f => fs.existsSync(path.join(RAIZ, f))) && /montserrat/.test(fuentesMarca.join()) && /barlow-condensed/.test(fuentesMarca.join()) && fs.existsSync(path.join(RAIZ, 'fuentes/OFL-Montserrat.txt')) && fs.existsSync(path.join(RAIZ, 'fuentes/OFL-Barlow-Condensed.txt')));
const selMarca = [...cssMarca.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)].map(m => m[1].trim()).filter(x => !x.startsWith('@')).flatMap(x => x.split(',').map(y => y.trim()));
ok('  solo usa los colores de la marca de pregrado (sin el azul #273473 de Postgrados) y todo va bajo body.marca-ua', !/#273473/i.test(cssMarca.replace(/\/\*[\s\S]*?\*\//g, '')) && selMarca.length > 300 && selMarca.every(x => x.startsWith('body.marca-ua')));
ok('La app real no carga nada de la versión de prueba', !/demo\//.test(idx) && !/demo\//.test(leer('app/sw-registro.js')));

/* ── Abrir la prueba en un momento del año ── */
function pagina() {
  let h = demo;
  h = h.replace(/<link rel="stylesheet" href="\/([^"?]+)\?v=[^"]+">/g, (m, r) => '<style>' + leer(r) + '</style>');
  h = h.replace(/<script src="\/([^"?]+)\?v=[^"]+"><\/script>/g, (m, r) => '<script>' + leer(r) + '</script>');
  return h;
}
const HTML = pagina();
async function abrir(momento, real, extra) {
  const red = [], abiertas = [];
  let ls0 = null;
  const d = new JSDOM(HTML, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://miuapp.cl/demo/', beforeParse(w) {
    if (momento) w.sessionStorage.setItem('uapp_demo_momento', momento);
    if (extra && extra.sede) w.sessionStorage.setItem('uapp_demo_sede', extra.sede);
    if (extra && extra.jornada) w.sessionStorage.setItem('uapp_demo_jornada', extra.jornada);
    w.sessionStorage.setItem('uapp_demo_bienvenida', '1');
    ls0 = w.localStorage; Object.entries(real || {}).forEach(([k, v]) => ls0.setItem(k, v));
    w.Response = Response;
    w.fetch = u => { red.push(String(u)); return Promise.reject(new TypeError('Failed to fetch')); };
    w.open = u => { abiertas.push(String(u)); return null; };
    w.scrollTo = () => {}; w.scrollBy = () => {}; w.confirm = () => true; w.HTMLElement.prototype.scrollIntoView = function () {};
    w.matchMedia = q => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  } });
  await sleep(1300);
  return { w: d.window, doc: d.window.document, red, abiertas, ls0 };
}

(async () => { try {
  /* ═══ Día de clases (el momento por defecto) ═══ */
  let { w, doc, red, abiertas, ls0 } = await abrir(null, { jornada3_v1: 'diurno', malla_derecho_v4: '{"1":"ok"}' });
  const ahora = new w.Date();
  ok('Por defecto parte en un día de clases: martes 20 de octubre, 19:40', w.__DEMO.momento === 'clases' && ahora.getFullYear() === 2026 && ahora.getMonth() === 9 && ahora.getDate() === 20 && ahora.getHours() === 19 && ahora.getMinutes() === 40 && ahora instanceof w.Date);
  ok('  el reloj avanza (Date.now) y Date sigue funcionando con fechas dadas', w.Date.now() >= ahora.getTime() && new w.Date(2026, 0, 2).getDate() === 2 && typeof w.Date.UTC === 'function');
  ok('  Inicio: está en clase de Procedimientos de Ejecución y Cautela', /Procedimientos de Ejecución y Cautela/.test(T(doc.getElementById('inicioBox'))) && /En curso/.test(T(doc.getElementById('inicioBox'))));
  ok('  Esta semana: mañana, la 1ª prueba de Derecho Mercantil', /Mañana/.test(T(doc.getElementById('semanaBox'))) && /Derecho Mercantil/.test(T(doc.getElementById('semanaBox'))));
  /* v2.15 · pedido de la Facultad: el logo de la Universidad va al lado del nombre de la app */
  const cabLogo = doc.querySelector('.brand2 .ua-cab-logo'), cabId = doc.querySelector('.brand2 .ua-id');
  ok('  Marca UA: en la cabecera, el logo protocolar va al lado del nombre «UApp · Carrera de Derecho»', doc.body.classList.contains('marca-ua') && !!cabLogo && /\/demo\/ua-protocolar\.png$/.test(cabLogo.src) && cabLogo.alt === 'Universidad Autónoma de Chile' && cabLogo.nextElementSibling === cabId && /^UApp\s*Carrera de Derecho$/.test(T(cabId)) && /Universidad Autónoma de Chile/.test(doc.querySelector('.brand2').getAttribute('aria-label')));
  ok('  el logo va completo y sin deformar (480 × 360, proporción 4:3) y con su área de reserva', (() => { const b = fs.readFileSync(path.join(RAIZ, 'demo/ua-protocolar.png')); const w = b.readUInt32BE(16), h = b.readUInt32BE(20); return w === 480 && h === 360 && cabLogo.width * 3 === cabLogo.height * 4 && /\.ua-cab-logo\{[^}]*width:72px;height:54px\}/.test(cssMarca) && /\.ua-id\{[^}]*margin-left:10px/.test(cssMarca) && /\.brandbar\{[^}]*padding:10px 12px!important/.test(cssMarca); })());
  ok('  y sigue en el pie', /\/demo\/ua-protocolar\.png$/.test(doc.querySelector('footer .ua-pie-logo').src) && doc.querySelector('footer .ua-pie-logo').alt === 'Universidad Autónoma de Chile');
  const thAng = [...doc.querySelectorAll('.hortbl th.th-ang abbr')].map(a => a.textContent + '=' + a.title);
  ok('  Horario: los días sin clases van angostos y con el nombre abreviado («Vie», «Sáb»), sin montarse', thAng.includes('Vie=Viernes') && thAng.includes('Sáb=Sábado') && [...doc.querySelectorAll('.hortbl th:not(.th-ang)')].some(t => T(t) === 'Lunes'));
  ok('  Mi carrera: «Quitar año» va en su propia línea bajo el nivel en el computador', /@media \(min-width:700px\)\{\s*#malla \.lvl-h\{flex-wrap:wrap\}\s*#malla \.lvl-h \.yrbtn\{flex:1 0 100%/.test(leer('app/diseno-v2.css')) && !!doc.querySelector('#malla .lvl-h .yrbtn'));
  ok('  Es TECH aunque el navegador tenga guardada otra jornada', w.localStorage.getItem('jornada3_v1') === 'tech' && /TECH/.test(T(doc.getElementById('jornadaChip'))));
  ok('  los datos reales del navegador quedan intactos (ni se leen ni se escriben)', ls0.getItem('jornada3_v1') === 'diurno' && ls0.getItem('malla_derecho_v4') === '{"1":"ok"}' && ls0.length === 2);
  ok('  los datos de la prueba viven en la pestaña (sessionStorage) y se pueden recorrer como localStorage', !!w.sessionStorage.getItem('uapp_demo_datos') && w.localStorage.length > 5 && typeof w.localStorage.key(0) === 'string');
  ok('  Mural: avisos de ejemplo y los dos fallos', /Cambio de sala: Derecho Mercantil/.test(T(doc.getElementById('muralList'))) && /\(aviso de ejemplo\)/.test(T(doc.getElementById('muralList'))) && doc.querySelectorAll('#falloBox article, #falloBox .fallo, #falloBox [class*="fallo"]').length >= 1 && /¿Es válido rematar un inmueble que un juez prohibió enajenar\?/.test(T(doc.getElementById('falloBox'))));
  ok('  un fallo «del futuro» no muestra su fecha (27 de noviembre) en octubre', /Rol N° 56\.765-2024 · Derecho Mercantil/.test(T(doc.getElementById('falloBox'))) && !/27 de noviembre de 2026/.test(T(doc.getElementById('falloBox'))));
  ok('  no se conectó a la base (ninguna dirección de Supabase)', !red.some(u => /supabase/.test(u)) && typeof w.supabase.createClient === 'function');
  ok('  sin service worker: no se registra', (await w.navigator.serviceWorker.getRegistrations()).length === 0 && w.navigator.serviceWorker.controller === null);
  ok('  Iuris Lab: el estudiante tiene tarjetas para repasar hoy y aparece 2º en el ranking', /tarjetas/.test(T(doc.getElementById('repasoBox'))) && JSON.stringify(((await w.supabase.createClient().rpc('lab_mi_mes')).data)[0]) === JSON.stringify({ puntos: 1615, apodo: 'Themis', puesto: 2 }));

  /* Dona: respuestas de ejemplo con el texto literal de los artículos */
  const preguntar = q => w.fetch('https://pohrbljeamhfkcjxikct.supabase.co/functions/v1/dona', { method: 'POST', body: JSON.stringify({ pregunta: q, jornada: 'tech' }) }).then(r => r.json());
  let d1 = await preguntar('¿Puedo congelar la carrera?');
  const literal = c => { const a = ART.find(x => x.id === c.id); return !!a && a.texto === c.texto && a.nombre === c.nombre && a.norma === c.norma && String(a.articulo) === String(c.articulo) && (a.nota || '') === (c.nota || ''); };
  ok('Dona: «¿Puedo congelar la carrera?» responde con los arts. 32 a 35, con su texto literal', d1.estado === 'respondida' && d1.citas.map(c => c.articulo).join() === '32,33,34,35' && d1.citas.every(literal));
  d1 = await preguntar('Me saqué menos de 4 en un ramo');
  ok('  «menos de 4»: examen de repetición, art. 27', d1.estado === 'respondida' && d1.citas.length === 1 && d1.citas[0].articulo === 27 && d1.citas.every(literal) && /3,5/.test(d1.respuesta));
  d1 = await preguntar('¿Cuánta asistencia necesito?');
  ok('  «asistencia»: art. 21 completo (TECH 50 % presencial, 100 % en talleres)', d1.estado === 'respondida' && d1.citas[0].articulo === 21 && d1.citas.every(literal) && /50 %/.test(d1.respuesta));
  d1 = await preguntar('¿Cuándo es la fiesta?');
  ok('  otra pregunta: «error», y Dona responde como sin conexión (con sus respuestas guardadas)', d1.estado === 'error');
  ok('  ninguna pregunta salió a la red', !red.some(u => /functions/.test(u)));

  /* Formularios de la Carrera */
  ok('Formularios: window.open a forms.cloud.microsoft no abre nada y explica la prueba', w.open('https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=x', '_blank') === null && abiertas.length === 0 && /no se abre ni se envía/.test(T(doc.querySelector('.dg-tarjeta'))));
  doc.querySelector('.dg-tarjeta button').click();
  ok('  y el aviso se cierra', !doc.querySelector('.dg-tarjeta'));

  /* Franja y recorrido */
  const sel = doc.getElementById('dgMomento');
  ok('La bienvenida no describe a un estudiante en particular', !/tercer año/.test(leer('demo/guia.js')));
  ok('Franja «Versión de prueba»: momento (4), «Recorrido guiado» y «Salir» a la app', !!sel && sel.options.length === 4 && sel.value === 'clases' && !!doc.getElementById('dgRecorrido') && doc.querySelector('.dg-franja a[href="/"]') !== null);
  ok('  recorrido del día de clases: 16 pasos, sin los de la toma de carga', w.__demoRecorrido.pasos === 16);

  /* ═══ Toma de carga: planificador y solicitud ═══ */
  ({ w, doc, red, abiertas } = await abrir('toma'));
  const t = new w.Date();
  ok('Toma de carga: martes 8 de septiembre, sin ramos marcados', t.getMonth() === 8 && t.getDate() === 8 && w.localStorage.getItem('insc_sec_v1_2026-T3') === null && /Marca tus ramos en Horario/.test(T(doc.getElementById('inicioBox'))));
  doc.querySelector('.tab[data-tab="hor"]').click(); await sleep(150);
  doc.getElementById('toPlan').click(); await sleep(300);
  ok('  el Planificador propone los 4 ramos del nivel 9', /Ramos propuestos \(4\)/.test(T(doc.getElementById('planOut'))) && !!doc.getElementById('usarProp'));
  doc.getElementById('usarProp').click(); await sleep(300);
  const box = doc.getElementById('solicBox');
  ok('  «Usar esta propuesta» marca los 4 ramos', Object.keys(JSON.parse(w.localStorage.getItem('insc_sec_v1_2026-T3') || '{}')).length === 4);
  ok('  la solicitud de toma de carga manual no se muestra en la versión de prueba', w.getComputedStyle(box).display === 'none' && /#solicBox\s*\{\s*display:\s*none\s*!important/.test(leer('demo/guia.css')));
  doc.getElementById('btnSolic') && doc.getElementById('btnSolic').click(); await sleep(100);
  ok('  y aunque se active su botón, el formulario no se abre', abiertas.length === 0);
  ok('  recorrido de la toma de carga: 16 pasos, con planificador y propuesta, sin la solicitud', w.__demoRecorrido.pasos === 16 && !/solicBox/.test(leer('demo/guia.js')));
  ok('  no se conectó a la base', !red.some(u => /supabase/.test(u)));

  /* ═══ Exámenes y vacaciones ═══ */
  ({ w, doc } = await abrir('examenes'));
  ok('Semana de exámenes: «Terminaron las clases» y los tres exámenes en Esta semana', /Terminaron las clases del trimestre/.test(T(doc.getElementById('inicioBox'))) && (T(doc.getElementById('semanaBox')).match(/Examen final/g) || []).length === 3);
  ok('  aquí el fallo del 27 de noviembre sí muestra su fecha', /27 de noviembre de 2026/.test(T(doc.getElementById('falloBox'))));
  ({ w, doc } = await abrir('vacaciones'));
  ok('Vacaciones: «¡Felices vacaciones!» y la invitación a Iuris Lab', /¡Felices vacaciones!/.test(T(doc.getElementById('inicioBox'))) && /Iuris Lab/.test(T(doc.getElementById('inicioBox'))));
  /* ═══ Sede y jornada (v2.14): cuatro sedes, Diurno y TECH; todas con los datos de Temuco ═══ */
  ({ w, doc } = await abrir('clases'));
  const sedes = [...doc.querySelectorAll('#dgSede option')].map(o => o.textContent), jors = [...doc.querySelectorAll('#dgJornada option')].map(o => o.value);
  ok('Franja: sede (Providencia, El Llano, Talca, Temuco; parte en Temuco) y jornada (Diurno y TECH; parte en TECH)',
    sedes.join() === 'Providencia,El Llano,Talca,Temuco' && doc.getElementById('dgSede').value === 'temuco' && jors.join() === 'diurno,tech' && doc.getElementById('dgJornada').value === 'tech');
  ok('  el botón de jornada de la app dice «Temuco · TECH»', T(doc.getElementById('jornadaChip')) === 'Temuco · TECH');
  doc.getElementById('jornadaChip').click(); await sleep(100);
  ok('  y no abre el selector de la app: explica que se cambian en la franja', /se eligen en la franja de arriba/.test(T(doc.querySelector('.dg-tarjeta'))) && w.getComputedStyle(doc.getElementById('jornadaOverlay')).display === 'none');
  ({ w, doc } = await abrir('clases', null, { sede: 'providencia', jornada: 'diurno' }));
  const ins = JSON.parse(w.localStorage.getItem('insc_sec_diurno_v1_2026-S2') || '{}'), mal = JSON.parse(w.localStorage.getItem('malla_sem_diurno_v1') || '{}');
  const SEM = Function('return ' + /var SEM_OF=(\{[^}]*\})/.exec(leer('app/jornadas.js'))[1])();
  ok('Diurno: 2º año, aprobados los semestres 1 a 3 y en el semestre 4, sección 1 (según la malla semestral)',
    w.localStorage.getItem('jornada3_v1') === 'diurno' && Object.keys(mal).length === Object.keys(SEM).filter(k => SEM[k] <= 3).length && Object.keys(mal).every(k => SEM[k] <= 3) &&
    Object.keys(ins).length === Object.keys(SEM).filter(k => SEM[k] === 4).length && Object.keys(ins).every(k => SEM[k] === 4 && ins[k] === 'aj_n4_sec1'));
  ok('  martes 20 de octubre, 10:40: está en clase de Teoría de la Reacción Penal', new w.Date().getHours() === 10 && /Teoría de la Reacción Penal/.test(T(doc.getElementById('inicioBox'))));
  ok('  Providencia muestra los datos de Temuco y lo dice', T(doc.getElementById('jornadaChip')) === 'Providencia · Diurno' && /los de Temuco/.test(T(doc.querySelector('.dg-sello'))));
  ({ w, doc } = await abrir('toma', null, { sede: 'talca', jornada: 'diurno' }));
  doc.querySelector('.tab[data-tab="hor"]').click(); await sleep(150); doc.getElementById('toPlan').click(); await sleep(300);
  const up = doc.getElementById('usarProp'); if (up) up.click(); await sleep(300);
  ok('Diurno en la toma de carga: el Planificador propone los 6 ramos del semestre 4 y los marca', !!up && Object.keys(JSON.parse(w.localStorage.getItem('insc_sec_diurno_v1_2026-S2') || '{}')).length === 6);
  ok('  recorrido en semestre, no en trimestre', w.__demoRecorrido.pasos === 16 && /PER = D\.jornada === "diurno" \? "semestre"/.test(leer('demo/guia.js')));
  ({ w, doc } = await abrir('otro-momento', null, { sede: 'otra', jornada: 'vregular' }));
  ok('Una sede o jornada desconocida vuelve a Temuco y TECH', w.__DEMO.sede === 'temuco' && w.__DEMO.jornada === 'tech');
  ({ w, doc } = await abrir('otro-momento'));
  ok('Un momento desconocido vuelve al día de clases', w.__DEMO.momento === 'clases');
} catch (e) { R.push('❌ ERR ' + (e && e.stack || e)); }
console.log(R.join('\n')); console.log('\n' + R.filter(x => x.startsWith('✅')).length + '/' + R.length + ' bien');
process.exit(0);
})();
