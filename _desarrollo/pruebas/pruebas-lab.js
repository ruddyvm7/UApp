/* v2.12 · Iuris Lab por fórmulas: la portada con los modos, el Rosco, Tres vidas (con la vida que devuelve un amigo
   desde otro teléfono) y el ranking del mes con apodo. Usa un servidor de mentira que se comporta como las funciones
   lab_* de _desarrollo/iuris-lab.sql. Todos los datos son inventados. */
const fs=require('fs'), path=require('path');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const STUB='<script>(function(){var q={select:function(){return q},eq:function(){return q},gte:function(){return q},order:function(){return q},insert:function(){return Promise.resolve({error:null})},then:function(ok){return Promise.resolve({data:[],error:null}).then(ok)}};'+
 'window.supabase={createClient:function(){return {from:function(){return q},rpc:function(n,p){ if(!window.__srv) return Promise.reject(new TypeError("Failed to fetch")); try{ return Promise.resolve({data:window.__srv.rpc(n,JSON.parse(JSON.stringify(p))),error:null}); }catch(e){ return Promise.resolve({data:null,error:{message:e.message}}); } }}}};})();<\/script>';
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'trabajo.html'),'utf8').replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,STUB);
function servidor(){
  const jug={}, pts={}, inv={}, llamadas=[]; let n=0;
  const uuid=x=>/^[0-9a-f-]{36}$/.test(x||'');
  return {jug,pts,inv,llamadas,rpc(nombre,p){
    llamadas.push({nombre,p});
    if(nombre==='lab_sumar'){ if(!uuid(p.p_yo)||!(p.p_puntos>=1&&p.p_puntos<=150)) throw new Error('Puntos no válidos'); jug[p.p_yo]=jug[p.p_yo]||{apodo:null}; pts[p.p_yo]=Math.min(400,(pts[p.p_yo]||0)+p.p_puntos); return pts[p.p_yo]; }
    if(nombre==='lab_apodo'){ const a=String(p.p_apodo||'').trim(); jug[p.p_yo]=jug[p.p_yo]||{apodo:null};
      if(!a){ jug[p.p_yo].apodo=null; return 'quitado'; } if(/^kelsen$/i.test(a)) return 'ocupado'; jug[p.p_yo].apodo=a; return 'ok'; }
    if(nombre==='lab_ranking'){ const f=[{apodo:'La Kelseniana',puntos:320}].concat(Object.keys(jug).filter(k=>jug[k].apodo).map(k=>({apodo:jug[k].apodo,puntos:pts[k]||0})));
      return f.sort((a,b)=>b.puntos-a.puntos).map((x,i)=>Object.assign({puesto:i+1},x)); }
    if(nombre==='lab_mi_mes'){ if(p.p_mes) return [{puntos:p.p_yo===this.ganador?250:0,apodo:null,puesto:p.p_yo===this.ganador?1:null}]; const j=jug[p.p_yo]; return [{puntos:pts[p.p_yo]||0,apodo:j?j.apodo:null,puesto:j&&j.apodo?2:null}]; }
    if(nombre==='lab_invitar'){ if(!/^[a-z0-9-]{1,60}$/.test(p.p_mazo)) throw new Error('Ramo no válido'); if(this.sinInvitaciones) throw new Error('Ya enviaste 3 invitaciones hoy. Mañana puedes invitar de nuevo.');
      const c='VIDAPRU'+'23456789'.charAt(n++); inv[c]={invita:p.p_yo,m:p.p_mazo,amigo:null,cobrada:false}; return c; }
    if(nombre==='lab_jugar'){ const i=inv[p.p_codigo]; if(!i) return 'no'; if(i.invita===p.p_amigo) return 'propia'; if(i.amigo) return 'ya'; i.amigo=p.p_amigo; return 'ok'; }
    if(nombre==='lab_vida'){ const i=inv[p.p_codigo]; if(!i||i.invita!==p.p_yo) return 'no'; if(i.cobrada) return 'cobrada'; if(!i.amigo) return 'pendiente'; i.cobrada=true; return 'lista'; }
    return [];
  }};
}
function abrir(srv,url,ls){return new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:url||"https://miuapp.cl/?derechotech",beforeParse(w){
  const Re=w.Date,f=new Re(2026,11,6,18,0).getTime();class F extends Re{constructor(...a){if(a.length)super(...a);else super(f);}static now(){return f;}}F.UTC=Re.UTC;F.parse=Re.parse;w.Date=F;
  Object.entries(ls||{}).forEach(([k,v])=>w.localStorage.setItem(k,v));
  w.__srv=srv; w.__vidaPausa=60000; w.scrollTo=()=>{};w.confirm=()=>true;w.open=()=>null;w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});}
const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
const clic=(doc,sel)=>{const b=doc.querySelector(sel); if(b) b.click(); return !!b;};
const app=doc=>doc.getElementById('estudioApp');
function enviar(doc,texto){ const i=doc.getElementById('esRoscoIn'); if(!i) return false; i.value=texto; const f=doc.querySelector('.es-rosco-f'); f.dispatchEvent(new f.ownerDocument.defaultView.Event('submit',{bubbles:true,cancelable:true})); return true; }
function correcta(w){ const S=w.__estudio.sesion(), it=S.cola[S.i], q=S.pregs.filter(x=>x.id===it.id)[0]; return it.orden.indexOf(q.ok); }

(async()=>{try{
  const srv=servidor();
  let d=abrir(srv), w=d.window, doc=w.document; await sleep(1200);
  /* ═══ portada por fórmulas ═══ */
  clic(doc,'.tab[data-tab="estudio"]'); await sleep(200);
  const forms=[...doc.querySelectorAll('#estudioApp .es-form b')].map(T);
  ok('La portada parte con las fórmulas: '+forms.join(' · '), forms.join('|')==='Tarjetas|Preguntas|Artículos|Simulacro|Rosco Nuevo|Tres vidas Nuevo|Desafío|Sala en vivo');
  ok('  después viene el ranking del mes, con el primero y sus puntos', /Ranking de diciembre/.test(T(doc.querySelector('.es-rank'))) && /1\s*La Kelseniana\s*320/.test(T(doc.querySelector('.es-rank-top'))));
  ok('  y al final se puede entrar por línea, como antes', /O entra por línea/.test(T(app(doc))) && doc.querySelectorAll('#estudioApp .es-lin').length===10);
  clic(doc,'[data-es="formula"][data-v="articulos"]'); await sleep(80);
  ok('Al elegir una fórmula, se elige la línea', T(app(doc).querySelector('h1'))==='Artículos' && !!app(doc).querySelector('[data-es="linea"][data-v="civil"]'));
  clic(doc,'[data-es="linea"][data-v="civil"]'); await sleep(80);
  ok('  y en la línea, el ramo; los que no sirven para esa fórmula aparecen sin botón', /Elige un ramo para jugar Artículos/.test(T(app(doc))) && !!app(doc).querySelector('.es-ramo.pronto'));
  clic(doc,'[data-es="modo-volver"]'); await sleep(40); clic(doc,'[data-es="lineas"]'); await sleep(40);
  ok('«‹ Iuris Lab» vuelve a la portada', !!app(doc).querySelector('.es-formulas'));

  /* ═══ Rosco ═══ */
  clic(doc,'[data-es="formula"][data-v="rosco"]'); await sleep(40); clic(doc,'[data-es="linea"][data-v="civil"]'); await sleep(60);
  ok('Rosco: la línea ofrece jugar con todos sus ramos juntos', !!app(doc).querySelector('[data-es="rosco-linea"][data-v="civil"]'));
  clic(doc,'[data-es="abrir"][data-v="bienes"]'); await sleep(250);
  let S=w.__estudio.sesion();
  const n=doc.querySelectorAll('.es-rosco .es-rl').length;
  ok('Rosco de Bienes: una letra por tarjeta posible ('+n+' letras), con reloj y casilla para escribir', S&&S.tipo==='r' && n>=6 && n===S.L.length && !!doc.getElementById('esRoscoT') && !!doc.getElementById('esRoscoIn'));
  ok('  cada letra dice si el término empieza con ella o la contiene', /^(Empieza con la|Contiene la) [A-ZÑ]$/.test(T(doc.querySelector('.es-rosco-pista'))));
  const it0=S.L[S.i];
  ok('  la definición no deja ver el término', !new RegExp(it0.k.split(' ').filter(x=>x.length>=5)[0]||'@@@','i').test(T(doc.querySelector('.es-rosco-def')).normalize('NFD').replace(/[̀-ͯ]/g,'')));
  const sinTilde=it0.t.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
  enviar(doc,sinTilde); await sleep(40); S=w.__estudio.sesion();
  ok('  acepta el término sin tildes y en mayúsculas', S.L[0].e==='ok' && /¡Bien!/.test(T(doc.querySelector('.es-rosco-fb'))) && doc.querySelectorAll('.es-rl.e-ok').length===1);
  const it1=S.L[S.i], errata=it1.k.length>6?it1.k.slice(0,3)+(it1.k[3]==='x'?'y':'x')+it1.k.slice(4):it1.k;
  enviar(doc,errata); await sleep(40); S=w.__estudio.sesion();
  ok('  y una errata pequeña en un término largo', S.L[1].e==='ok');
  enviar(doc,'cualquier cosa'); await sleep(40); S=w.__estudio.sesion();
  ok('  una respuesta equivocada queda roja y muestra el término', S.L[2].e==='mal' && /No era/.test(T(doc.querySelector('.es-rosco-fb'))) && doc.querySelectorAll('.es-rl.e-mal').length===1);
  clic(doc,'[data-es="rosco-pasa"]'); await sleep(40); S=w.__estudio.sesion();
  ok('  «Pasapalabra» deja la letra amarilla para la vuelta siguiente', S.L[3].e==='pasa' && S.i===4 && /Pasapalabra/.test(T(doc.querySelector('.es-rosco-fb'))));
  for(let k=0;k<40;k++){ S=w.__estudio.sesion(); if(!S||S.listo) break; enviar(doc,S.L[S.i].t); await sleep(15); }
  S=w.__estudio.sesion(); await sleep(60);
  const pr=srv.llamadas.filter(x=>x.nombre==='lab_sumar').reduce((a,x)=>a+x.p.p_puntos,0);
  ok('  al completar el rosco se ve el resultado y lo que hay que repasar', S.listo && new RegExp('de '+n).test(T(app(doc))) && /Para repasar/.test(T(app(doc))) && /1 error/.test(T(app(doc))));
  ok('  y suma 10 puntos por acierto (más el tiempo que sobró) al ranking: '+pr, pr>=(n-1)*10 && srv.llamadas.filter(x=>x.nombre==='lab_sumar').every(x=>x.p.p_puntos<=150) && /puntos para el ranking/.test(T(app(doc))));
  clic(doc,'[data-es="salir"]'); await sleep(40); clic(doc,'.tab[data-tab="estudio"]'); await sleep(60); clic(doc,'.tab[data-tab="estudio"]'); await sleep(60);
  clic(doc,'[data-es="formula"][data-v="rosco"]'); await sleep(40); clic(doc,'[data-es="linea"][data-v="civil"]'); await sleep(40);
  clic(doc,'[data-es="rosco-linea"][data-v="civil"]'); await sleep(900); S=w.__estudio.sesion();
  ok('Rosco con toda la línea: junta los ramos y tiene más letras ('+(S&&S.L?S.L.length:0)+')', S&&S.tipo==='r'&&S.mazos.length>3&&S.L.length>n);
  clic(doc,'[data-es="salir"]'); await sleep(40);

  /* ═══ Tres vidas ═══ */
  clic(doc,'.tab[data-tab="estudio"]'); await sleep(60);
  clic(doc,'[data-es="formula"][data-v="vidas"]'); await sleep(40); clic(doc,'[data-es="linea"][data-v="civil"]'); await sleep(40); clic(doc,'[data-es="abrir"][data-v="bienes"]'); await sleep(200);
  ok('Tres vidas: parte con tres corazones y una pregunta', doc.querySelectorAll('.es-vprog .es-cor:not(.vacio)').length===3 && !!app(doc).querySelector('.es-preg'));
  clic(doc,'[data-es="vop"][data-v="'+correcta(w)+'"]'); await sleep(30);
  ok('  una respuesta correcta suma 10 puntos', /Correcto/.test(T(app(doc).querySelector('.es-por'))) && /10 pts/.test(T(doc.querySelector('.es-vpts'))));
  clic(doc,'[data-es="vsig"]'); await sleep(30);
  for(let k=0;k<3;k++){ clic(doc,'[data-es="vop"][data-v="'+((correcta(w)+1)%4)+'"]'); await sleep(30); if(k<2){ ok('  un error quita una vida ('+(2-k)+' quedan)', doc.querySelectorAll('.es-vprog .es-cor:not(.vacio)').length===2-k); } clic(doc,'[data-es="vsig"]'); await sleep(30); }
  ok('  sin vidas, ofrece invitar a un amigo para recuperar una', /Sin vidas/.test(T(app(doc))) && !!app(doc).querySelector('[data-es="vida-invitar"]'));
  ok('  y los puntos de la partida ya se sumaron', srv.llamadas.some(x=>x.nombre==='lab_sumar'&&x.p.p_puntos===10));
  clic(doc,'[data-es="vida-invitar"]'); await sleep(60);
  const cod=Object.keys(srv.inv)[0], yoA=w.localStorage.getItem('lab_yo_v1');
  ok('  la invitación se crea en la base con un código', !!cod && srv.inv[cod].invita===yoA && srv.inv[cod].m==='bienes' && !!app(doc).querySelector('[data-es="vida-wa"]') && /Esperando a tu amigo/.test(T(app(doc))));
  ok('  y la partida queda guardada en el teléfono mientras espera', JSON.parse(w.localStorage.getItem('lab_partida_v1')||'{}').c===cod);
  clic(doc,'[data-es="vida-copiar"]'); await sleep(40);
  ok('  sin portapapeles, el mensaje con el enlace queda a mano', /#vida=VIDAPRU2&m=bienes/.test((app(doc).querySelector('.es-enlace textarea')||{}).value||''));
  clic(doc,'[data-es="vida-revisar"]'); await sleep(40);
  ok('  «Revisar ahora» antes de que el amigo juegue: todavía no', /todavía no termina/.test(T(app(doc).querySelector('.es-espera-vida'))));
  /* el amigo abre el enlace en su teléfono */
  const dB=abrir(srv,'https://miuapp.cl/?derechotech#vida='+cod+'&m=bienes'), wB=dB.window, docB=wB.document; await sleep(1400);
  let SB=wB.__estudio.sesion();
  ok('Amigo: el enlace abre Iuris Lab con 5 preguntas del ramo y explica para qué son', vis(docB.getElementById('estudio')) && SB&&SB.cola.length===5 && /tu amigo recupera una vida/.test(T(app(docB))));
  for(let k=0;k<5;k++){ clic(docB,'[data-es="op"][data-v="0"]'); await sleep(20); clic(docB,'[data-es="sig"]'); await sleep(30); }
  await sleep(60);
  ok('  al terminar, la base registra que jugó desde otro teléfono', srv.inv[cod].amigo===wB.localStorage.getItem('lab_yo_v1') && srv.inv[cod].amigo!==yoA);
  ok('  y le confirma que su amigo recuperó la vida, invitándolo a jugar', /Tu amigo recuperó una vida/.test(T(app(docB))) && !!app(docB).querySelector('[data-es="vidas-jugar"]'));
  /* quien invitó vuelve a la app (otra pestaña con lo guardado en el teléfono) */
  const guardado={lab_yo_v1:yoA,lab_partida_v1:w.localStorage.getItem('lab_partida_v1'),jornada3_v1:'tech'};
  const dC=abrir(srv,'https://miuapp.cl/?derechotech',guardado), wC=dC.window, docC=wC.document; await sleep(1200);
  clic(docC,'.tab[data-tab="estudio"]'); await sleep(100);
  ok('Quien invitó ve en la portada su partida en pausa', /Tres vidas en pausa/.test(T(app(docC))));
  clic(docC,'[data-es="vida-retomar"]'); await sleep(300);
  ok('  al retomarla, la vida vuelve y sigue donde iba', docC.querySelectorAll('.es-vprog .es-cor:not(.vacio)').length===1 && /te devolvió una vida/.test(T(app(docC))) && srv.inv[cod].cobrada);
  ok('  y la partida guardada se borra', !wC.localStorage.getItem('lab_partida_v1'));
  clic(docC,'[data-es="vop"][data-v="'+((correcta(wC)+1)%4)+'"]'); await sleep(30); clic(docC,'[data-es="vsig"]'); await sleep(30);
  clic(docC,'[data-es="vida-terminar"]'); await sleep(40);
  ok('  sin vidas otra vez, «Terminar» muestra el resultado final', /correcta/.test(T(app(docC).querySelector('.es-grande'))) && !!app(docC).querySelector('[data-es="vidas-otra"]'));
  /* la misma invitación no se puede usar dos veces */
  const dD=abrir(srv,'https://miuapp.cl/?derechotech#vida='+cod+'&m=bienes'), wD=dD.window, docD=wD.document; await sleep(1400);
  for(let k=0;k<5;k++){ clic(docD,'[data-es="op"][data-v="0"]'); await sleep(20); clic(docD,'[data-es="sig"]'); await sleep(30); }
  await sleep(60);
  ok('Una invitación ya jugada no devuelve otra vida', /Otra persona ya respondió/.test(T(app(docD))));
  srv.sinInvitaciones=true;
  clic(doc,'[data-es="vida-terminar"]'); await sleep(30); clic(doc,'[data-es="vidas-otra"]'); await sleep(100);
  for(let k=0;k<3;k++){ clic(doc,'[data-es="vop"][data-v="'+((correcta(w)+1)%4)+'"]'); await sleep(20); clic(doc,'[data-es="vsig"]'); await sleep(20); }
  clic(doc,'[data-es="vida-invitar"]'); await sleep(60);
  ok('Con el tope de invitaciones del día, se explica por qué', /3 invitaciones hoy/.test(T(app(doc))));

  /* ═══ ranking y apodo ═══ */
  clic(doc,'[data-es="vida-terminar"]'); await sleep(30); clic(doc,'[data-es="salir"]'); await sleep(30);
  clic(doc,'.tab[data-tab="estudio"]'); await sleep(60); clic(doc,'.tab[data-tab="estudio"]'); await sleep(60);
  clic(doc,'[data-es="ranking"]'); await sleep(80);
  ok('Ranking: explica cómo se ganan los puntos y que el apodo es opcional', /1 por tarjeta repasada, 5 por respuesta correcta y 10 por acierto/.test(T(app(doc))) && /Sin apodo no apareces/.test(T(app(doc))));
  doc.getElementById('esApodo').value='<b>yo</b>'; clic(doc,'[data-es="apodo-guardar"]'); await sleep(40);
  ok('  un apodo con signos raros se rechaza sin enviarlo', /de 3 a 16 letras/.test(T(app(doc))) && !srv.llamadas.some(x=>x.nombre==='lab_apodo'));
  doc.getElementById('esApodo').value='Kelsen'; clic(doc,'[data-es="apodo-guardar"]'); await sleep(60);
  ok('  si otro ya lo usa, se avisa', /ya lo usa otra persona/.test(T(app(doc))));
  doc.getElementById('esApodo').value='  Ulpiano '; clic(doc,'[data-es="apodo-guardar"]'); await sleep(80);
  ok('  con un apodo libre, aparece en el ranking marcado como propio', /apareces como «Ulpiano»/.test(T(app(doc))) && /Ulpiano/.test(T(doc.querySelector('.es-rank-top li.yo'))) && w.localStorage.getItem('lab_apodo_v1')==='Ulpiano');
  clic(doc,'[data-es="apodo-quitar"]'); await sleep(80);
  ok('  y puede salir del ranking cuando quiera', /Saliste del ranking/.test(T(app(doc))) && !w.localStorage.getItem('lab_apodo_v1') && !doc.querySelector('.es-rank-top li.yo'));
  /* el ganador del mes pasado */
  srv.ganador=yoA; clic(doc,'[data-es="rank-volver"]'); await sleep(20);
  const dE=abrir(srv,'https://miuapp.cl/?derechotech',{lab_yo_v1:yoA,jornada3_v1:'tech'}), docE=dE.window.document; await sleep(1200);
  clic(docE,'.tab[data-tab="estudio"]'); await sleep(200);
  ok('Quien ganó el mes pasado lo ve en la portada, para mostrárselo al CCEE', /Ganaste el ranking de noviembre/.test(T(app(docE))));

  /* ═══ sin conexión ═══ */
  const dF=abrir(null), wF=dF.window, docF=wF.document; await sleep(1200);
  clic(docF,'.tab[data-tab="estudio"]'); await sleep(200);
  ok('Sin conexión, la portada funciona y el ranking lo explica', !!app(docF).querySelector('.es-formulas') && /con conexión a internet/.test(T(app(docF).querySelector('.es-rank'))));
  clic(docF,'[data-es="formula"][data-v="rosco"]'); await sleep(30); clic(docF,'[data-es="linea"][data-v="civil"]'); await sleep(30); clic(docF,'[data-es="abrir"][data-v="bienes"]'); await sleep(250);
  for(let k=0;k<40;k++){ const s=wF.__estudio.sesion(); if(!s||s.listo) break; enviar(docF,s.L[s.i].t); await sleep(10); }
  await sleep(60); const pend=+wF.localStorage.getItem('lab_pend_v1');
  ok('  y el Rosco se juega igual: sus puntos ('+pend+') quedan en el teléfono para enviarse después', wF.__estudio.sesion().listo && pend>=100 && pend<=400);
  wF.__srv=srv; const antes=srv.llamadas.length;
  clic(docF,'[data-es="salir"]'); await sleep(30); clic(docF,'.tab[data-tab="estudio"]'); await sleep(30); clic(docF,'[data-es="ranking"]'); await sleep(200);
  ok('  con conexión otra vez, al abrir el ranking se envían', !wF.localStorage.getItem('lab_pend_v1') && srv.llamadas.slice(antes).filter(x=>x.nombre==='lab_sumar').reduce((a,x)=>a+x.p.p_puntos,0)===pend);
}catch(e){R.push('❌ Error: '+(e&&e.stack||e));}
console.log(R.join('\n'));process.exit(0);})();
function vis(el){ return !!el&&el.style.display!=='none'; }
