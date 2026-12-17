/* v2.14 · UApp es una herramienta institucional: el Centro de Estudiantes no aparece como autor de la app.
   En TECH Temuco los reportes y las consultas sin respuesta siguen llegando al CCEE; en las demás jornadas, al equipo
   de UApp. Más trae los enlaces oficiales de la carrera y la Universidad, y Dona ya no responde temas del CCEE. */
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
const R = []; const ok = (n, c) => R.push((c ? '✅' : '❌') + ' ' + n);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.join(__dirname, '..', '..');
const leer = r => fs.readFileSync(path.join(RAIZ, r), 'utf8');
const T = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const CCEE = /centro de estudiantes|ccee|hecha por estudiantes/i;

const idx = leer('index.html');
ok('index.html no menciona al Centro de Estudiantes (título, bienvenida, Más, pie, Términos y Privacidad)', !CCEE.test(idx));
ok('  ni carga su logo', !/logo-ccee/.test(idx));
ok('El manifiesto nombra a la carrera y la Universidad', /"name": "UApp · Derecho · Universidad Autónoma de Chile"/.test(leer('manifest.json')) && !CCEE.test(leer('manifest.json')));
ok('Términos y Privacidad: «el equipo que administra UApp» lee las consultas y los reportes', /Los lee el equipo que administra UApp\./.test(idx) && /herramienta gratuita para estudiantes de la carrera de Derecho de la Universidad Autónoma de Chile/.test(idx));
ok('Los mazos de Iuris Lab piden usar «Reportar un error», sin nombrar al CCEE',
  fs.readdirSync(path.join(RAIZ, 'estudiar/mazos')).filter(f => f.endsWith('.json')).every(f => !CCEE.test(leer('estudiar/mazos/' + f))));
ok('La función de Dona con IA no trae al CCEE en su ficha ni en sus instrucciones',
  !/ficha-ccee|@ccee|cceedereua|directiva del Centro/i.test(leer('_desarrollo/dona-ia/funcion/index.ts')));
ok('La versión de prueba no menciona al Centro de Estudiantes', !CCEE.test(leer('demo/guia.js') + leer('demo/simulador.js')));

const html = fs.readFileSync(path.join(__dirname, process.argv[2] || 'trabajo.html'), 'utf8')
  .replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/, '<script>window.supabase={createClient:function(){var q={select:function(){return q},eq:function(){return q},gte:function(){return q},lte:function(){return q},in:function(){return q},order:function(){return q},limit:function(){return q},insert:function(){return Promise.resolve({error:null})},then:function(f){return Promise.resolve({data:[],error:null}).then(f)}};return{from:function(){return q},rpc:function(){return Promise.resolve({data:null,error:null})},channel:function(){var c={on:function(){return c},subscribe:function(){return c}};return c},removeChannel:function(){}}}};</script>');
function abrir(jornada) {
  return new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://miuapp.cl/', beforeParse(w) {
    if (jornada) w.localStorage.setItem('jornada3_v1', jornada);
    w.scrollTo = () => {}; w.confirm = () => true; w.HTMLElement.prototype.scrollIntoView = function () {};
    w.matchMedia = q => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    w.fetch = () => Promise.reject(new TypeError('sin red'));
  } }).window;
}
async function preguntar(w, q) {
  const doc = w.document; doc.getElementById('chatFab').click(); await sleep(100);
  doc.getElementById('chatIn').value = q; doc.getElementById('chatSend').click(); await sleep(900);
  const ms = doc.querySelectorAll('#chatMsgs .cmsg.bot'); return T(ms[ms.length - 1]);
}

(async () => { try {
  /* ═══ Diurno: todo al equipo de UApp ═══ */
  let w = abrir('diurno'), doc = w.document; await sleep(900);
  ok('Diurno: el canal de reportes es el equipo de UApp', w.__canalCCEE() === false);
  const ua = doc.getElementById('infoUA');
  ok('Más trae «Derecho en la Universidad»: uautonoma.cl, @derechoautonoma y @autonomadechile',
    !!ua && /Derecho en la Universidad/.test(T(ua)) && ['https://www.uautonoma.cl/', 'https://www.instagram.com/derechoautonoma/', 'https://www.instagram.com/autonomadechile/'].every(u => !!ua.querySelector(`a[href="${u}"]`)));
  ok('  y ya no la sección del Centro de Estudiantes', !doc.getElementById('infoCCEE'));
  let r = await preguntar(w, 'xqzv wplk ñandú');
  ok('Dona sin respuesta: invita a «Reportar un problema o sugerencia», sin el Instagram del CCEE', /Reportar un problema o sugerencia/.test(r) && !CCEE.test(r));
  ok('Dona ya no tiene la categoría «Centro de Estudiantes»', ![...doc.querySelectorAll('#chatChips .cchip')].some(b => /Centro de Estudiantes/.test(b.textContent)));
  r = await preguntar(w, '¿Dónde sigo a la carrera en redes sociales?');
  ok('Dona responde dónde seguir a la carrera y la Universidad', /@derechoautonoma/.test(r) && /@autonomadechile/.test(r));
  ok('El título de la página no nombra al CCEE', !CCEE.test(doc.title));

  /* ═══ TECH Temuco: los reportes siguen llegando al CCEE ═══ */
  w = abrir('tech'); doc = w.document; await sleep(900);
  ok('TECH: el canal de reportes sigue siendo el CCEE', w.__canalCCEE() === true);
  r = await preguntar(w, 'xqzv wplk ñandú');
  ok('  Dona sin respuesta ofrece el Instagram y el correo del CCEE', /@ccee\.derechouatco/.test(r) && /cceedereua@gmail\.com/.test(r));
  ok('  pero la app no dice que la hizo el CCEE', !/Una herramienta del|hecha por estudiantes/i.test(T(doc.querySelector('footer')) + T(doc.querySelector('.jov'))));
  w.__DEMO = { momento: 'clases' };
  ok('En la versión de prueba (TECH) los reportes van al equipo de UApp', w.__canalCCEE() === false);
} catch (e) { R.push('❌ ERR ' + (e && e.stack || e)); }
console.log(R.join('\n')); console.log('\n' + R.filter(x => x.startsWith('✅')).length + '/' + R.length + ' bien');
process.exit(0);
})();
