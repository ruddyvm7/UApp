/* v2.13.3 · Inicio respeta el período de clases: antes de que empiece y después de que termina no muestra clases.
   Terminadas las clases muestra la semana de exámenes y, después, las vacaciones. Fechas fijas con un Date simulado. */
const fs=require('fs');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=fs.readFileSync(process.argv[2]||'trabajo.html','utf8');
const stub=`<script>window.supabase={createClient:function(){var q={select:function(){return q},eq:function(){return q},gte:function(){return q},lte:function(){return q},in:function(){return q},order:function(){return q},limit:function(){return q},insert:function(){return Promise.resolve({error:null})},then:function(ok){return Promise.resolve({data:[],error:null}).then(ok)}};return {from:function(){return q},rpc:function(){return Promise.resolve({data:null,error:null})},functions:{invoke:function(){return Promise.resolve({data:null,error:null})}}};}};</script>`;
const html=base.replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,stub);
const TECH={"insc_sec_v1_2026-T3":JSON.stringify({"32":"n9s1","33":"n9s1"})};   /* Ejecución y Cautela (martes) y Mercantil (miércoles) */
const DIURNO={"insc_sec_diurno_v1_2026-S2":JSON.stringify({"22":"aj_n4_sec1","17":"aj_n4_sec1"})};
function abrir(url,fecha,ls){return new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url,beforeParse(w){
  const Re=w.Date, fijo=new Re(...fecha).getTime();
  class F extends Re{constructor(...a){if(a.length)super(...a);else super(fijo);}static now(){return fijo;}}
  F.UTC=Re.UTC;F.parse=Re.parse;w.Date=F;
  Object.entries(ls||{}).forEach(([k,v])=>w.localStorage.setItem(k,v));
  w.scrollTo=()=>{};w.confirm=()=>true;w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});}
const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
const vis=el=>el&&el.style.display!=='none';
async function inicio(url,fecha,ls){ const d=abrir(url,fecha,ls); await sleep(1100); return d.window; }
(async()=>{try{
  /* ═══ TECH: el período ═══ */
  let w=await inicio("https://miuapp.cl/?derechotech",[2026,11,7,19,58],TECH), doc=w.document, box=doc.getElementById('inicioBox');
  const per=w.__periodoClases(), ex=w.__pruExamenes();
  ok('TECH: las clases van del 7 de septiembre al 4 de diciembre', per.ini==='2026-09-07' && per.fin==='2026-12-04');
  ok('  y los exámenes, del 9 al 11 de diciembre', ex && ex.ini==='2026-12-09' && ex.fin==='2026-12-11');

  /* ═══ TECH: semana de exámenes ═══ */
  ok('Lunes 7 de diciembre: «Terminaron las clases del trimestre», sin tarjeta de clase', /Terminaron las clases del trimestre/.test(T(box)) && !box.querySelector('.i2-noche') && !/En curso|Esta noche/.test(T(box)));
  ok('  «Si te toca examen, es entre el 9 y el 11 de diciembre»', /Si te toca examen, es entre el 9 y el 11 de diciembre/.test(T(box)));
  ok('  «Esta semana» sigue mostrando el examen de Mercantil', /Derecho Mercantil/.test(T(doc.getElementById('semanaBox'))) && /Examen final/.test(T(doc.getElementById('semanaBox'))));
  box.querySelector('[data-i2="pru"]').click(); await sleep(200);
  ok('  «Ver mis fechas» abre Fechas, dentro de Mi semana', vis(doc.getElementById('pru')) && doc.querySelector('.tab[data-tab="hor"]').classList.contains('active'));
  w=await inicio("https://miuapp.cl/?derechotech",[2026,11,11,21,0],TECH); box=w.document.getElementById('inicioBox');
  ok('Viernes 11 (último día de exámenes): sigue la semana de exámenes', /Terminaron las clases del trimestre/.test(T(box)));

  /* ═══ TECH: vacaciones ═══ */
  w=await inicio("https://miuapp.cl/?derechotech",[2026,11,12,10,0],TECH); doc=w.document; box=doc.getElementById('inicioBox');
  ok('Sábado 12 de diciembre: «¡Felices vacaciones!» e invita a repasar en Iuris Lab', /¡Felices vacaciones!/.test(T(box)) && /Terminó el trimestre/.test(T(box)) && /Iuris Lab/.test(T(box)) && !box.querySelector('.i2-noche'));
  box.querySelector('[data-i2="estudio"]').click(); await sleep(200);
  ok('  «Ir a Iuris Lab» abre Iuris Lab', vis(doc.getElementById('estudio')) && doc.querySelector('.tab[data-tab="estudio"]').classList.contains('active'));
  w=await inicio("https://miuapp.cl/?derechotech",[2027,0,12,19,40],TECH); box=w.document.getElementById('inicioBox');
  ok('Martes 12 de enero: tampoco muestra clases', /¡Felices vacaciones!/.test(T(box)) && !/Esta noche/.test(T(box)));
  w=await inicio("https://miuapp.cl/?derechotech",[2026,11,17,12,0],{}); box=w.document.getElementById('inicioBox');
  ok('Sin ramos marcados, en vacaciones: también «¡Felices vacaciones!» (no pide marcar ramos)', /¡Felices vacaciones!/.test(T(box)) && !/Marca tus ramos/.test(T(box)));
  w=await inicio("https://miuapp.cl/?derechotech",[2026,10,10,12,0],{}); box=w.document.getElementById('inicioBox');
  ok('Sin ramos marcados, en clases: sigue pidiendo marcar los ramos', /Marca tus ramos en Horario/.test(T(box)));

  /* ═══ TECH: la última semana de clases ═══ */
  w=await inicio("https://miuapp.cl/?derechotech",[2026,11,1,22,30],TECH); box=w.document.getElementById('inicioBox');
  ok('Martes 1 de diciembre, 22:30: la próxima clase es mañana (dentro del período)', /Tus clases de hoy terminaron/.test(T(box)) && /mañana a las 19:10/.test(T(box)) && /Derecho Mercantil/.test(T(box)));
  w=await inicio("https://miuapp.cl/?derechotech",[2026,11,3,22,30],TECH); box=w.document.getElementById('inicioBox');
  ok('Jueves 3 de diciembre, 22:30 (última clase): «No te quedan más clases este trimestre» (no ofrece el martes 8)', /Tus clases de hoy terminaron/.test(T(box)) && /No te quedan más clases este trimestre/.test(T(box)) && !/martes/.test(T(box.querySelector('.i2-suave'))));
  w=await inicio("https://miuapp.cl/?derechotech",[2026,10,6,12,0],TECH); box=w.document.getElementById('inicioBox');
  ok('Viernes 6 de noviembre: la próxima clase sigue siendo el martes', /Hoy no tienes clases/.test(T(box)) && /el martes a las 19:10/.test(T(box)));

  /* ═══ TECH: antes de que empiecen las clases ═══ */
  w=await inicio("https://miuapp.cl/?derechotech",[2026,8,3,19,40],TECH); box=w.document.getElementById('inicioBox');
  ok('Jueves 3 de septiembre: «Las clases empiezan el lunes 7 de septiembre»', /Las clases empiezan el lunes 7 de septiembre/.test(T(box)) && !box.querySelector('.i2-noche'));
  ok('  y la primera clase es el martes 8, con su ramo', /Tu primera clase es el martes 8 de septiembre a las/.test(T(box)) && /Procedimientos de Ejecución y Cautela/.test(T(box)));

  /* ═══ Diurno (semestral) ═══ */
  w=await inicio("https://miuapp.cl/?derechodiurno",[2026,11,7,10,0],DIURNO); doc=w.document; box=doc.getElementById('inicioBox');
  ok('Diurno, lunes 7 de diciembre: «Terminaron las clases del semestre»', /Terminaron las clases del semestre/.test(T(box)) && !box.querySelector('.i2-noche'));
  ok('  con la semana de exámenes del 5 al 11 de diciembre', /entre el 5 y el 11 de diciembre/.test(T(box)));
  w=await inicio("https://miuapp.cl/?derechodiurno",[2026,9,15,10,0],DIURNO); box=w.document.getElementById('inicioBox');
  ok('Diurno, jueves 15 de octubre: sigue mostrando sus 2 clases', /Hoy tienes 2 clases/.test(T(box)));
}catch(e){ R.push('❌ ERR '+(e&&e.stack||e)); }
console.log(R.join('\n')); process.exit(0);})();
