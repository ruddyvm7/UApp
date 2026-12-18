/* Arma una sola página para las pruebas en jsdom: mete adentro el CSS y el JS de cada sección (estudiar/, respaldo/…) y
   simula la red para los mazos (window.__sinRed = true simula estar sin conexión). */
const fs=require('fs'), path=require('path');
/* v2.15 · con --adelanto arma la versión que muestra la prueba cuando va adelantada (adelanto.py): su página y, de cada
   archivo, la copia del adelanto si existe. Sale en trabajo-adelanto.html */
const adelantada=process.argv.includes('--adelanto'), arg=process.argv.slice(2).filter(a=>a!=='--adelanto');
const repo=arg[0]||path.join(__dirname,'..','..'), out=arg[1]||path.join(__dirname,adelantada?'trabajo-adelanto.html':'trabajo.html');
const AD=path.join(repo,'demo','adelanto'), PAG=path.join(repo,'_desarrollo','demo','adelanto','index.html');
if(adelantada&&!fs.existsSync(PAG)){ console.log('sin adelanto: no hay nada que armar'); process.exit(0); }
let html=fs.readFileSync(adelantada?PAG:path.join(repo,'index.html'),'utf8');
const leer=r=>fs.readFileSync(adelantada&&fs.existsSync(path.join(AD,r))?path.join(AD,r):path.join(repo,r),'utf8');
let n=0;
html=html.replace(/<link rel="stylesheet" href="([a-z][a-z0-9_-]*\/[^"?]+)\?v=[^"]+">/g,(m,r)=>{n++;return '<style>'+leer(r)+'</style>';});
html=html.replace(/<script src="([a-z][a-z0-9_-]*\/[^"?]+)\?v=[^"]+"><\/script>/g,(m,r)=>{n++;const js=leer(r); if(/<\/script/i.test(js)) throw new Error('</script> dentro de '+r); return '<script>'+js+'</script>';});
const mazos={}; for(const f of fs.readdirSync(path.join(repo,'estudiar/mazos'))) if(f.endsWith('.json')) mazos[f.slice(0,-5)]=JSON.parse(leer('estudiar/mazos/'+f));
/* v2.13: los ramos que crecieron con los apuntes se prueban con su versión fija de 16 tarjetas y 8 preguntas
   (mazos-fijos/, ver congelar.py), con su entrada del índice; el contenido real queda en window.__MAZOS_REALES */
const reales=JSON.parse(JSON.stringify(mazos)), FIJ=path.join(__dirname,'mazos-fijos');
if(fs.existsSync(path.join(FIJ,'indice.json'))){
  const IF=JSON.parse(fs.readFileSync(path.join(FIJ,'indice.json'),'utf8'));
  for(const k of Object.keys(IF)){
    mazos[k]=JSON.parse(fs.readFileSync(path.join(FIJ,k+'.json'),'utf8'));
    const re=new RegExp('^    '+JSON.stringify(k).replace(/[-]/g,'\\-')+':\\{.*\\}(,?)$','m');
    if(!re.test(html)) throw new Error('no encontré '+k+' en el índice de estudiar.js');
    html=html.replace(re,(m,coma)=>'    '+JSON.stringify(k)+':'+JSON.stringify(IF[k])+coma);
  }
}
const stub='<script>window.__MAZOS_PRUEBA='+JSON.stringify(mazos).replace(/<\//g,'<\\/')+';window.__MAZOS_REALES='+JSON.stringify(reales).replace(/<\//g,'<\\/')+';window.__fetchLog=[];window.__sinRed=false;'+
 'window.fetch=function(u){u=String(u);window.__fetchLog.push(u);var m=/estudiar\\/mazos\\/([a-z0-9-]+)\\.json/.exec(u);'+
 'if(m&&!window.__sinRed&&window.__MAZOS_PRUEBA[m[1]]){var d=window.__MAZOS_PRUEBA[m[1]];var r={ok:true,status:200,json:function(){return Promise.resolve(JSON.parse(JSON.stringify(d)));},clone:function(){return r;}};return Promise.resolve(r);}'+
 'return Promise.reject(new TypeError("Failed to fetch"));};<\/script>';
html=html.replace(/<meta charset="utf-8">/i,m=>m+stub);
fs.writeFileSync(out,html); console.log('armado',out,'('+n+' archivos adentro,',Object.keys(mazos).length,'mazos simulados)');
