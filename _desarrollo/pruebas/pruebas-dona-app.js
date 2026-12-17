/* v2.10 · Dona con IA en la app: cuándo pregunta a la función «dona», cómo muestra la respuesta (texto, artículo
   literal, etiqueta de IA y «¿Te sirvió?») y que vuelva a su modo de siempre si algo falla. La red es de mentira. */
const fs=require('fs');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const consultas=[];
const html=fs.readFileSync(process.argv[2]||'trabajo.html','utf8').replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,'<script>window.supabase={createClient:function(){var q={select:function(){return q},eq:function(){return q},gte:function(){return q},order:function(){return q},insert:function(x){ (window.__consultas||[]).push(x); return Promise.resolve({error:null})},then:function(ok){return Promise.resolve({data:[],error:null}).then(ok)}};return {from:function(){return q}}}};<\/script>');
const ART={id:'ia-10',nombre:'Reglamento sobre el Uso de Herramientas de Inteligencia Artificial',norma:'Resolución de Rectoría N° 220/2023',articulo:10,seccion:'',
  texto:'En las evaluaciones de pregrado en que el académico detecte el uso de herramientas de inteligencia artificial no autorizadas o no informadas, se aplicará lo dispuesto en el Reglamento General del Estudiante de Pregrado.',nota:null};
function abrir(red){return new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://miuapp.cl/?derechotech",beforeParse(w){
  const Re=w.Date,f=new Re(2026,11,4,10,0).getTime();class F extends Re{constructor(...a){if(a.length)super(...a);else super(f);}static now(){return f;}}F.UTC=Re.UTC;F.parse=Re.parse;w.Date=F;
  w.__consultas=consultas; w.__llamadas=[]; w.__red=red;
  w.scrollTo=()=>{};w.confirm=()=>true;w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});}
const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
/* trabajo.html trae su propia red simulada (para los mazos): después de cargar se cambia por la de esta prueba */
async function cargar(red){ const d=abrir(red), w=d.window; await sleep(1200);
  w.fetch=(url,init)=>{ const b=init&&init.body?JSON.parse(init.body):null; w.__llamadas.push({url,init,body:b}); return w.__red(url,b); };
  return d; }
const resp=(o,status=200)=>Promise.resolve({ok:status<300,status,json:()=>Promise.resolve(o)});
async function preguntar(doc,q,ms=400){ const i=doc.getElementById('chatIn'); i.value=q; doc.getElementById('chatSend').click(); await sleep(ms); const b=[...doc.querySelectorAll('#chatMsgs .cmsg.bot')]; return b[b.length-1]; }

(async()=>{try{
  /* ═══ Con la función respondiendo ═══ */
  let d=await cargar((url,b)=>b.accion==='valorar'?resp({estado:'valorada'}):resp({estado:'respondida',respuesta:'Depende del profesor: puede prohibir la IA en una evaluación.\nSi la usas sin permiso o sin informarlo, se aplica el Reglamento del Estudiante.',contacto:'',citas:[ART],id:7,token:'11111111-2222-4333-8444-555555555555'}));
  let w=d.window, doc=w.document;
  doc.getElementById('abrirDona').click(); await sleep(120);
  ok('El saludo avisa que Dona busca en los reglamentos con IA y que Anthropic procesa esas preguntas', /reglamentos de la UA con IA/.test(T(doc.querySelector('#chatMsgs .cmsg.bot'))) && /Anthropic/.test(T(doc.querySelector('#chatMsgs .cmsg.bot'))));
  let m=await preguntar(doc,'¿Puedo usar ChatGPT en una prueba?');
  const ll=w.__llamadas;
  ok('Una pregunta que no calza bien con las guardadas va a la función «dona»', ll.length===1 && ll[0].url==='https://pohrbljeamhfkcjxikct.supabase.co/functions/v1/dona' && ll[0].body.pregunta==='¿Puedo usar ChatGPT en una prueba?');
  ok('  con la jornada y un código al azar del teléfono, sin nada más', ll[0].body.jornada==='tech' && /^[0-9a-f-]{36}$/.test(ll[0].body.telefono) && Object.keys(ll[0].body).sort().join()==='jornada,pregunta,telefono');
  ok('  y con la clave publicable, nunca una clave de la API', ll[0].init.headers.apikey && /^sb_publishable_/.test(ll[0].init.headers.apikey) && !/sk-ant/.test(JSON.stringify(ll[0].init)));
  ok('Muestra la respuesta de la IA', m && m.classList.contains('ia') && /puede prohibir la IA/.test(T(m.querySelector('.ia-txt'))) && m.querySelector('.ia-txt').innerHTML.includes('<br>'));
  const art=m.querySelector('details.ia-art');
  ok('  con el artículo citado, plegado, y su texto literal', !!art && !art.open && /Art\. 10 · Reglamento sobre el Uso de Herramientas de Inteligencia Artificial/.test(T(art.querySelector('summary'))) && T(art.querySelector('.ia-literal'))===ART.texto && /Resolución de Rectoría N° 220\/2023/.test(T(art)));
  ok('  y la etiqueta «Generada con IA»', /Generada con IA a partir de los reglamentos de la UA/.test(T(m.querySelector('.ia-etq'))));
  ok('La consulta queda registrada como respondida por IA', consultas.some(c=>c.pregunta==='¿Puedo usar ChatGPT en una prueba?'&&c.respondida===true&&c.tema==='IA'));
  m.querySelector('.ia-util button[data-u="1"]').click(); await sleep(100);
  ok('«¿Te sirvió?» envía solo la valoración con la clave de esa respuesta', ll.length===2 && ll[1].body.accion==='valorar' && ll[1].body.id===7 && ll[1].body.token==='11111111-2222-4333-8444-555555555555' && ll[1].body.util===true && /Gracias/.test(T(m.querySelector('.ia-util'))));
  const telefono=ll[0].body.telefono;
  m=await preguntar(doc,'¿Cuánta asistencia necesito?');
  ok('Una pregunta que calza bien se responde con lo guardado, sin IA', ll.length===2 && /50%/.test(T(m)) && !m.classList.contains('ia'));
  m=await preguntar(doc,'Soy 12.345.678-9, ¿me pueden eliminar?');
  ok('Con un RUT en la pregunta no se envía ni se guarda nada', ll.length===2 && /no guardé ni envié tu pregunta/.test(T(m)) && !consultas.some(c=>/12\.345/.test(c.pregunta)));
  m=await preguntar(doc,'¿Cómo congelo la carrera un semestre?');
  ok('El teléfono conserva su código al azar entre preguntas', ll.length===3 && ll[2].body.telefono===telefono);
  const chips=[...doc.querySelectorAll('#chatChips .cchip')]; chips[0].click(); await sleep(100);
  const q=doc.querySelector('#chatChips .cchip:not(.back)'); if(q) q.click(); await sleep(400);
  ok('Tocar un tema sugerido nunca usa la IA', ll.length===3);
  ok('El campo de la pregunta acepta hasta 300 letras', doc.getElementById('chatIn').getAttribute('maxlength')==='300');
  ok('Términos y Privacidad explica Dona con IA (Anthropic, EE. UU., 90 días)', /Dona con IA/.test(T(doc.getElementById('legalModal'))) && /Anthropic/.test(T(doc.getElementById('legalModal'))) && /90 días/.test(T(doc.getElementById('legalModal'))));
  ok('  y ya no menciona Cloudflare Web Analytics, que está apagado', !/Web Analytics/.test(T(doc.getElementById('legalModal'))));

  /* ═══ Cuando la función no puede ═══ */
  d=await cargar(()=>resp({estado:'limite',motivo:'tope_telefono'},429)); w=d.window; doc=w.document;
  doc.getElementById('abrirDona').click(); await sleep(120);
  m=await preguntar(doc,'¿Me pueden echar si me copio en una prueba?');
  let bots=[...doc.querySelectorAll('#chatMsgs .cmsg.bot')].map(T);
  ok('Con el tope del día alcanzado, avisa y responde con lo guardado', w.__llamadas.length===1 && /ya usaste las preguntas con IA/.test(bots[bots.length-2]||'') && /prueba|evaluaci/i.test(bots[bots.length-1]) && !m.classList.contains('ia'));
  d=await cargar(()=>Promise.reject(new TypeError('Failed to fetch'))); w=d.window; doc=w.document;
  doc.getElementById('abrirDona').click(); await sleep(120);
  m=await preguntar(doc,'¿Puedo traer a mi perro a la universidad?');
  ok('Si la red falla, Dona responde como siempre y no queda «buscando»', /No encontré una respuesta exacta/.test(T(m)) && !doc.querySelector('.ia-espera'));
  d=await cargar(()=>resp({estado:'no_disponible'},503)); w=d.window; doc=w.document;
  doc.getElementById('abrirDona').click(); await sleep(120);
  m=await preguntar(doc,'¿Con qué nota apruebo un ramo?');
  ok('Si la IA no está disponible, responde con lo guardado', /4,0/.test(T(m)) && !m.classList.contains('ia'));
  /* ═══ v2.11 · respuesta respaldada en la ficha de la carrera ═══ */
  const FICHA={id:'ficha-autoridades',nombre:'Ficha de la carrera',norma:'Datos de UApp, actualizados al 6 de diciembre de 2026',articulo:1,seccion:'Autoridades y contacto',
    texto:'Facultad de Derecho, sede Temuco. Secretaría Administrativa de la carrera: derecho.temuco01@cloud.uautonoma.cl.',nota:null};
  d=await cargar(()=>resp({estado:'respondida',respuesta:'Escríbele a la Secretaría Administrativa de la carrera.',citas:[FICHA],contacto:null,id:9,token:'11111111-2222-4333-8444-555555555555'})); w=d.window; doc=w.document;
  doc.getElementById('abrirDona').click(); await sleep(120);
  m=await preguntar(doc,'¿A quién le escribo para un trámite de la carrera?');
  const fi=m&&m.querySelector('details.ia-art');
  ok('Una respuesta con la ficha muestra su tema y su fecha, no un número de artículo', !!fi && T(fi.querySelector('summary'))==='Autoridades y contacto · Ficha de la carrera' && /actualizados al 6 de diciembre de 2026/.test(T(fi)) && !/Art\./.test(T(fi.querySelector('summary'))));
  ok('  y la etiqueta nombra la ficha', /reglamentos de la UA y la ficha de la carrera/.test(T(m.querySelector('.ia-etq'))));
}catch(e){R.push('❌ Error: '+(e&&e.stack||e));}
console.log(R.join('\n'));process.exit(0);})();
