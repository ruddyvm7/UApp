const fs=require('fs');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const html=fs.readFileSync(process.argv[2]||'trabajo.html','utf8').replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,'<script>window.supabase={createClient:function(){var q={select:function(){return q},eq:function(){return q},gte:function(){return q},order:function(){return q},insert:function(){return Promise.resolve({error:null})},then:function(ok){return Promise.resolve({data:[],error:null}).then(ok)}};return {from:function(){return q}}}};<\/script>');
const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
(async()=>{try{
  const d=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://miuapp.cl/?derechotech",beforeParse(w){w.scrollTo=()=>{};w.confirm=()=>true;w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});
  const w=d.window, doc=w.document; await sleep(1200);
  doc.querySelector('.tab[data-tab="malla"]').click(); await sleep(250);
  /* v2.13.5 · el promedio de notas salió de Avance; el avance es una pila debajo de la malla */
  doc.querySelector('.tab[data-tab="malla"]').click(); await sleep(250);
  ok('Avance ya no muestra «Promedio de notas»', !doc.getElementById('promedioBox') && !/Promedio de notas/.test(T(doc.getElementById('malla'))));
  const years=doc.getElementById('years'), top=doc.getElementById('avanceTop');
  ok('La malla va primero y el avance queda debajo de ella', years && top && (years.compareDocumentPosition(top) & w.Node.DOCUMENT_POSITION_FOLLOWING));
  ok('Sin ramos aprobados, la pila no aparece', T(top)==='');
  const P=w.__mallaSnap(), M=P[P.cur], tres=M.C.filter(c=>c.t===1).slice(0,3);
  tres.forEach(c=>{M.S[c.id]='ok';}); if(P.guardar)P.guardar();
  doc.querySelector('.tab[data-tab="hor"]').click(); await sleep(60); doc.querySelector('.tab[data-tab="malla"]').click(); await sleep(250);
  const total=M.C.length, pct=Math.round(3*100/total);
  ok('Con 3 ramos aprobados aparece la pila con el porcentaje', !!top.querySelector('.av-bat') && new RegExp('^'+pct+'\\s?%$').test(T(top.querySelector('.av-bat-pct'))));
  ok('  la pila se llena según el avance', top.querySelector('.av-bat-cuerpo i').style.width===pct+'%');
  ok('  y dice cuántas asignaturas llevas y cuántas faltan', new RegExp('3 de '+total+' asignaturas, te faltan '+(total-3)).test(T(top)));
  ok('  con su descripción para lectores de pantalla', top.querySelector('.av-bat').getAttribute('aria-label')===pct+' por ciento de la carrera aprobada');
}catch(e){ R.push('❌ ERR '+(e&&e.stack||e)); }
console.log(R.join('\n')); process.exit(0);})();
