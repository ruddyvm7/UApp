/* v2.13 · Fallo de la semana: módulo de Inicio aparte del mural.
   Simula Supabase con filas de la tabla avisos y revisa que el fallo salga en su módulo y no en el mural,
   que respete la vigencia y el máximo de dos, que escape el texto y que abra la ventana con el enlace. */
const fs=require('fs');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=fs.readFileSync('trabajo.html','utf8');

const TXT="Corte Suprema · Rol 1.234-2026 · 24 de noviembre de 2026 · Derecho Civil\n\n"+
  "Un arrendador cortó la luz para presionar el pago. La Corte acogió la protección: nadie puede hacerse justicia por sí mismo.\n\n"+
  "Por qué importa: une la autotutela con las garantías constitucionales.";
const fallo=(o)=>Object.assign({nivel:"fallo",jornada:"todas",publicado:true,titulo:"Fallo",texto:TXT,desde:"2026-01-01",hasta:"2099-12-31",
  doc_url:"https://www.pjud.cl/fallo-de-prueba",doc_label:"Leer el fallo",autor:"Centro de Estudiantes",mostrar_vigencia:false,created_at:"2026-12-07T12:00:00Z"},o);
const FILAS=[
  {nivel:"normal",jornada:"tech",publicado:true,titulo:"Aviso del mural",texto:"Texto del aviso",desde:null,hasta:null,created_at:"2026-12-06T12:00:00Z"},
  fallo({titulo:"¿Puede el arrendador cortar la luz?",created_at:"2026-12-07T12:00:00Z"}),
  fallo({titulo:"Segundo fallo <b>vigente</b>",created_at:"2026-12-06T12:00:00Z"}),
  fallo({titulo:"Tercer fallo vigente, más antiguo",created_at:"2026-12-05T12:00:00Z"}),
  fallo({titulo:"Fallo vencido",hasta:"2020-01-01",created_at:"2026-12-08T12:00:00Z"}),
  fallo({titulo:"Fallo futuro",desde:"2099-01-01",created_at:"2026-12-09T12:00:00Z"}),
  fallo({titulo:"Fallo en borrador",publicado:false,created_at:"2026-12-10T12:00:00Z"})
];
function abrir(filas){
  const stub='<script>window.__filas='+JSON.stringify(filas).replace(/</g,'\\u003c')+';'+
    'window.supabase={createClient:()=>({from:()=>({select:()=>{const f=[];const b={eq:(k,v)=>{f.push([k,v]);return b;},'+
    'order:()=>Promise.resolve({data:window.__filas.filter(r=>f.every(([k,v])=>r[k]===v)).sort((x,y)=>y.created_at<x.created_at?-1:1),error:null})};return b;},'+
    'insert:()=>Promise.resolve({error:null})})})};<\/script>';
  const html=base.replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,stub);
  return new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://miuapp.cl/?derechotech",
    beforeParse(w){w.scrollTo=()=>{};w.confirm=()=>true;w.open=u=>{w.__ab=u;};
      w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});
}
(async()=>{try{
  let d=abrir(FILAS); await sleep(1000);
  let w=d.window, doc=w.document;
  const box=doc.getElementById('falloBox'), mural=doc.getElementById('muralList');
  ok('El módulo está en Inicio, aparte del mural', !!box && !!doc.querySelector('#mural .i2-col2 #falloBox') && !mural.contains(box));
  ok('El módulo se muestra con fallos vigentes', box && box.hidden===false && /Fallo de la semana/.test(box.textContent));
  const cards=[...box.querySelectorAll('.fx-card')];
  ok('Muestra a lo más dos, el más reciente primero', cards.length===2 && /arrendador/.test(cards[0].textContent));
  ok('No muestra vencidos, futuros ni borradores', !/vencido|futuro|borrador|Tercer/.test(box.textContent));
  ok('La tarjeta muestra la línea de datos y el primer párrafo', /Rol 1\.234-2026/.test(cards[0].querySelector('.fx-meta').textContent) && /arrendador cortó la luz/.test(cards[0].querySelector('.fx-x').textContent));
  ok('Escapa el HTML del título', !cards[1].querySelector('.fx-t b') && /<b>vigente<\/b>/.test(cards[1].querySelector('.fx-t').textContent));
  ok('El mural no muestra fallos', /Aviso del mural/.test(mural.textContent) && !/arrendador|Segundo fallo/.test(mural.textContent));
  cards[0].click(); await sleep(150);
  const m=doc.getElementById('avisoModal'), cta=doc.querySelector('#avisoBody a.mcta');
  ok('Al tocar se abre el comentario completo', m && m.style.display==='flex' && doc.getElementById('avisoTag').textContent==='Fallo de la semana' && /Por qué importa/.test(doc.getElementById('avisoBody').textContent));
  ok('El comentario trae el enlace al fallo', cta && cta.getAttribute('href')==='https://www.pjud.cl/fallo-de-prueba' && /Leer el fallo/.test(cta.textContent));
  ok('No muestra vigencia en el fallo', !/Vigente hasta/.test(doc.getElementById('avisoBody').textContent));
  d.window.close();

  d=abrir(FILAS.filter(f=>f.nivel!=="fallo")); await sleep(1000);
  doc=d.window.document;
  ok('Sin fallos vigentes el módulo queda oculto', doc.getElementById('falloBox').hidden===true && !doc.getElementById('falloBox').textContent.trim());
  d.window.close();
}catch(e){ R.push('❌ ERR '+e.message); }
console.log(R.join('\n')); process.exit(0); })();
