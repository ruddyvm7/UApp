/* v2.15 · Limpieza visual: el contenido manda y lo que lo explica va pequeño, sin caja y, si es largo, plegado.
   Revisa que el Planificador ya no muestre la advertencia «propuesta referencial», que las reglas y los ramos no
   incluidos queden plegados (y lo que pide una acción, a la vista), las notas cortas de Horario, Fechas y Calculadora,
   y que la hoja app/pulido.css sirva en todos los temas (solo usa las variables de color de la app). */
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* Mientras la v2.15 esté solo en la versión de prueba (adelanto.py), estas pruebas corren sobre el adelanto */
const AD=require('./adelanto.js'), leer=AD.leer;
const base=fs.readFileSync(process.argv[2]||AD.pagina(),'utf8');
if(AD.hay&&!process.argv[2])console.log('(sobre la versión adelantada que muestra la prueba)');
const stub=`<script>window.supabase={createClient:()=>({from:()=>({select:()=>({eq:()=>({eq:()=>({order:()=>Promise.resolve({data:[],error:null})})})}),insert:()=>Promise.resolve({error:null})})})};<\/script>`;
const html=base.replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,stub);
function abrir(url){return new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url,
  beforeParse(w){w.scrollTo=()=>{};w.confirm=()=>true;w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});}
const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
/* abre la app con los niveles 1 a «hasta» aprobados (0 = ninguno) y deja abierto Horario */
async function preparar(url,hasta){
  const d=abrir(url); await sleep(900); const w=d.window,doc=w.document;
  doc.querySelector('.tab[data-tab="malla"]').click(); await sleep(250);
  if(hasta){ const P=w.__mallaSnap(), M=P[P.cur]; M.C.filter(c=>c.t<=hasta).forEach(c=>{M.S[c.id]="ok";}); if(P.guardar)P.guardar(); await sleep(200); }
  doc.querySelector('.tab[data-tab="hor"]').click(); await sleep(300);
  return {w,doc};
}
(async()=>{try{
  /* ═══ La hoja ═══ */
  const idx=leer('index.html'), css=leer('app/pulido.css').replace(/\/\*[\s\S]*?\*\//g,'');
  ok('index.html carga app/pulido.css justo después de diseno-a.css', /<link rel="stylesheet" href="app\/diseno-a\.css\?v=[^"]+">\n<link rel="stylesheet" href="app\/pulido\.css\?v=[^"]+">/.test(idx));
  const colores=(css.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)||[]).filter(c=>!/^#fff$/i.test(c));
  ok('pulido.css solo usa las variables de color de la app (sirve en claro, oscuro, alto contraste y con la marca UA)', colores.length===0 && /var\(--muted\)/.test(css) && /var\(--cb\)/.test(css));
  ok('  y la imagen de la marca UA la repite completa, para que mande sobre las hojas anteriores', /body\.marca-ua \.popt\{[^}]*background:none!important/.test(leer('demo/marca-ua.css')) && /body\.marca-ua \.u-pie\{/.test(leer('demo/marca-ua.css')) && /COMPLETAS = \{"app\/pulido\.css"\}/.test(leer('_desarrollo/demo/marca/generar.py')));

  /* ═══ Planificador · TECH ═══ */
  let {w,doc}=await preparar("https://miuapp.cl/?derechotech",8);
  const fit=doc.querySelector('#horList details.fitnote');
  ok('Horario: qué oferta se muestra va en una línea («Plan Ajustado · nivel 9») y el detalle queda plegado', !!fit && !fit.open && /Oferta según tu avance: Plan Ajustado · nivel 9/.test(T(fit.querySelector('summary'))) && /Se ocultan los ramos aprobados/.test(T(fit.querySelector('p'))) && !doc.querySelector('#horList .pcard.fitnote'));
  const vt=doc.getElementById('verTodosHor');
  ok('  los bloques ocultos se avisan en una nota con el enlace «Ver todos los horarios»', !!vt && /Hay \d+ bloques? de horario más/.test(T(vt.parentNode)));
  vt.click(); await sleep(250);
  ok('  que abre la ventana con la oferta completa', doc.getElementById('allHorModal').style.display==='flex');
  doc.getElementById('allHorX').click(); await sleep(100);
  ok('  la ayuda nombra las secciones como se llaman hoy («Mi horario» y Fechas)', /«Mi horario» y en Fechas/.test(T(doc.getElementById('horHint'))) && !/Mis pruebas/.test(T(doc.getElementById('hor'))));
  { doc.querySelector('#hor .autochip').click(); await sleep(200); const on=doc.querySelector('#hor .autochip');
    ok('  un ramo sin horario de clases, al marcarlo, se distingue: borde de color y el visto dentro del botón', on.classList.contains('on') && on.getAttribute('aria-pressed')==='true' && !!on.querySelector('.selck') && /\.autochip\.on\{border-color:var\(--wine\)!important\}/.test(css) && /\.autochip \.selck\{position:static/.test(css));
    on.click(); await sleep(200); }
  doc.getElementById('toPlan').click(); await sleep(450);
  const plan=doc.getElementById('plan'), out=doc.getElementById('planOut');
  ok('Planificador: ya no muestra «propuesta referencial» ni «no es una inscripción oficial»', !/referencial/i.test(T(plan)) && !/inscripción oficial/i.test(T(plan)) && !plan.querySelector('.disc') && !plan.querySelector('.discrow'));
  ok('  el PDF de respaldo va junto a «Volver a Horario»', doc.getElementById('dlPlan').parentNode===doc.getElementById('planVolver').parentNode && doc.getElementById('dlPlan').parentNode.classList.contains('u-cab'));
  ok('  el título de la propuesta trae los créditos que suma', /^Ramos propuestos \(\d+\)\s*\d+ SCT$/.test(T(out.querySelector('.hgrp'))));
  ok('  «Usar esta propuesta en Mi horario» va sin emoji, y las etiquetas, sin cajas', T(doc.getElementById('usarProp'))==='Usar esta propuesta en Mi horario' && /Nivel obligatorio/.test(T(out.querySelector('.pcard .pflag2'))) && /Propuesta/.test(T(out.querySelector('.popt-on .pflag3'))));
  const pl=[...out.querySelectorAll('details.u-plegable')], reglas=pl.find(d=>/Cómo se arma esta propuesta/.test(T(d.querySelector('summary')))), noInc=pl.find(d=>/No incluidos/.test(T(d.querySelector('summary'))));
  ok('  «No incluidos» va plegado, con la cuenta y el motivo de cada ramo', !!noInc && !noInc.open && +T(noInc.querySelector('.u-cuenta'))===noInc.querySelectorAll('li.pexc').length && noInc.querySelectorAll('li.pexc').length>0 && /Nivel \d+ · /.test(T(noInc.querySelector('li.pexc span'))));
  ok('  las reglas van plegadas en «Cómo se arma esta propuesta»: art. 17, 30 SCT y coincidencias', !!reglas && !reglas.open && /art\. 17/.test(T(reglas)) && /30 SCT/.test(T(reglas)) && /Coincidencias \(Circular N°05\/2026, art\. 7\)/.test(T(reglas)) && !out.querySelector('.hgrp ~ .presum'));
  const pie=plan.querySelector('.u-pie');
  ok('  y la normativa queda en un pie, con sus dos enlaces sin emoji', !!pie && /Normativa:/.test(T(pie)) && T(doc.getElementById('lnkReg'))==='Reglamento del Estudiante' && T(doc.getElementById('lnkCirc'))==='Circular N°05/2026' && pie.contains(doc.getElementById('planNivTope')));
  ok('  con avance marcado no hay avisos', !out.querySelector('.u-aviso'));

  /* sin ramos aprobados: lo que pide una acción queda a la vista, no plegado */
  ({w,doc}=await preparar("https://miuapp.cl/?derechotech",0));
  doc.getElementById('toPlan').click(); await sleep(450);
  const av=doc.querySelector('#planOut .u-aviso');
  ok('Sin ramos aprobados: el aviso para marcar el avance queda a la vista, arriba de la propuesta', !!av && /Aún no marcas ramos aprobados/.test(T(av)) && !av.closest('details') && doc.getElementById('planOut').firstElementChild===av);

  /* ═══ Cuando no hay nada que mostrar: una frase y, en pequeño, qué hacer; sin caja ═══ */
  { const t=await preparar("https://miuapp.cl/?derechotech",0), a=t.doc.querySelector('#horList .u-aviso'), e=t.doc.getElementById('toMalla');
    ok('Horario sin avance marcado: es un aviso (pide una acción) con su enlace a Avance Curricular', !!a && /primero marca tu avance/.test(T(a)) && !!e && e.classList.contains('u-enlace') && a.contains(e) && !t.doc.querySelector('#horList .pcard'));
    e.click(); await sleep(250);
    ok('  y el enlace lleva a Avance Curricular', t.doc.getElementById('malla').style.display!=='none' && t.doc.getElementById('hor').style.display==='none'); }
  { const t=await preparar("https://miuapp.cl/?derechotech",9), L=t.doc.getElementById('horList'), v=L.querySelector('.u-vacio');
    ok('Horario sin ramos para tu avance (nivel 10): la oferta en una línea y un estado vacío con su enlace', !!v && T(v.querySelector('b'))==='No quedan ramos disponibles con tu avance actual.' && /Todos los horarios/.test(T(v.querySelector('span'))) && !L.querySelector('.pcard') && /Oferta según tu avance: Plan Ajustado · nivel 10/.test(T(L.querySelector('details.fitnote summary'))));
    v.querySelector('.u-enlace').click(); await sleep(250);
    ok('  el enlace abre «Todos los horarios»', t.doc.getElementById('allHorModal').style.display==='flex');
    t.doc.getElementById('allHorX').click(); await sleep(100);
    t.w.renderHorView('mine'); await sleep(200);
    const m=L.querySelector('.u-vacio');
    ok('«Mi horario» sin ramos marcados: lo mismo', !!m && T(m.querySelector('b'))==='Aún no marcas ramos.' && !!m.querySelector('.u-enlace') && !L.querySelector('.pcard'));
    t.doc.getElementById('toPlan').click(); await sleep(450);
    const pv=t.doc.querySelector('#planOut .u-vacio');
    ok('Planificador sin nada que proponer: lo mismo, y dice por qué', !!pv && /^No hay ramos para proponer con tu avance y la oferta de este período\./.test(T(pv)) && !t.doc.querySelector('#planOut .pcard')); }
  { const d=abrir("https://miuapp.cl/?derechovespertino"); await sleep(900); const dd=d.window.document;
    dd.querySelector('.tab[data-tab="hor"]').click(); await sleep(200); dd.querySelector('#hor [data-ir="pru"]').click(); await sleep(300);
    const v=dd.querySelector('#pruList .u-vacio');
    ok('Vespertino regular, sin calendario publicado: estado vacío sin emoji y sin las fechas del trimestre TECH', !!v && /todavía no está publicado/.test(T(v.querySelector('b'))) && !/📅/.test(T(v)) && !/fechas generales/.test(T(v)) && [...dd.querySelectorAll('#pru [data-solo="tech"]')].every(x=>x.style.display==='none')); }
  { const t=await preparar("https://miuapp.cl/?derechotech",8); t.w.eval('pruebasVisibles=function(){return false}'); t.doc.querySelector('#hor [data-ir="pru"]').click(); await sleep(250); t.w.renderPru(); await sleep(100);
    ok('TECH, si su calendario no estuviera publicado: el mensaje remite a las fechas generales del trimestre, que siguen a la vista', /fechas generales del período/.test(T(t.doc.querySelector('#pruList .u-vacio'))) && t.doc.querySelector('#pru .pinfo[data-solo="tech"]').style.display!=='none'); }

  /* ═══ Planificador · Diurno ═══ */
  ({w,doc}=await preparar("https://miuapp.cl/?derechodiurno",3));
  doc.getElementById('toPlan').click(); await sleep(450);
  const outD=doc.getElementById('planOut'), plD=[...outD.querySelectorAll('details.u-plegable')];
  const pend=plD.find(d=>/Pendientes sin oferta/.test(T(d.querySelector('summary')))), regD=plD.find(d=>/Cómo se arma/.test(T(d.querySelector('summary'))));
  ok('Diurno: mismas tarjetas, sin el semáforo de colores ni su leyenda', !outD.querySelector('.pleg') && outD.querySelectorAll('.pcard .popt-on').length===outD.querySelectorAll('.pcard').length && outD.querySelectorAll('.pcard').length>0 && /^Ramos propuestos \(\d+\)\s*\d+ SCT$/.test(T(outD.querySelector('.hgrp'))));
  ok('  «Pendientes sin oferta este período» queda abierto, si hay; las reglas, plegadas', (!pend || pend.open) && !!regD && !regD.open && /no se autorizan/.test(T(regD)) && /Res\. 165\/2022|Res\. 135\/2017/.test(T(regD)));
  ok('  el pie cita solo el Reglamento (sin circular) y el tope de 3 niveles', doc.getElementById('lnkCirc').style.display==='none' && T(doc.getElementById('planNivTope'))==='3 niveles consecutivos');

  /* ═══ Fechas y Calculadora ═══ */
  doc.querySelector('.tab[data-tab="hor"]').click(); doc.querySelector('#hor [data-ir="pru"]').click(); await sleep(250);
  ok('Fechas: las notas del calendario van sin emoji y la última es un pie', [...doc.querySelectorAll('#pru .pinfo')].every(p=>!/📅/.test(p.textContent)) && doc.querySelector('#pru .note').classList.contains('u-pie'));
  const soloTech=[...doc.querySelectorAll('#pru [data-solo="tech"]')];
  ok('Diurno: en Fechas no aparecen las notas del trimestre TECH (la sección habla de su semestre)', soloTech.length===2 && soloTech.every(x=>x.style.display==='none') && /Primavera 2026/.test(T(doc.querySelector('#pru .msub'))) && !/3er trimestre/.test([...doc.querySelectorAll('#pru .wrap > *')].filter(x=>x.style.display!=='none').map(T).join(' ')));
  { const t=await preparar("https://miuapp.cl/?derechotech",8); t.doc.querySelector('#hor [data-ir="pru"]').click(); await sleep(250);
    ok('TECH: sus dos notas del trimestre siguen a la vista', [...t.doc.querySelectorAll('#pru [data-solo="tech"]')].every(x=>x.style.display!=='none') && /3er trimestre 2026/.test(T(t.doc.getElementById('pru')))); }
  doc.querySelector('.tab[data-tab="malla"]').click(); doc.querySelector('#malla [data-ir="calc"]').click(); await sleep(250);
  const calc=doc.getElementById('calc'), como=calc.querySelector('details.u-mas');
  ok('Calculadora: cómo se escriben las notas queda plegado; ya no dice «no oficial»', !!como && !como.open && /formato 10 a 70/.test(T(como)) && !/no oficial/i.test(T(calc)) && !calc.querySelector('.disc') && /Confirma siempre con tu profesor y el syllabus/.test(T(calc.querySelector('.u-pie'))));

  console.log(R.join('\n')); const f=R.filter(z=>z[0]==='❌').length;
  console.log('\n'+(f===0?'🎉 '+R.length+' checks OK':'⚠️ '+f+' fallos de '+R.length)); process.exit(f===0?0:1);
}catch(e){console.error('ERR',e.message,(e.stack||'').split('\n').slice(0,3).join(' | '));process.exit(2);}})();
