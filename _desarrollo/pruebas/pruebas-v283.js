/* v2.8.3 · el RUT se recuerda solo mientras la app está abierta: no queda guardado en el teléfono, se borra la copia
   antigua y sigue llegando al formulario de la Carrera al enviar la solicitud */
const fs=require('fs'), path=require('path');const {JSDOM}=require('jsdom');
const R=[];const ok=(n,c)=>R.push((c?'✅':'❌')+' '+n);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const STUB='<script>(function(){var q={select:function(){return q},eq:function(){return q},gte:function(){return q},order:function(){return q},limit:function(){return q},'+
 'insert:function(){return Promise.resolve({error:null})},then:function(ok){return Promise.resolve({data:[],error:null}).then(ok)}};'+
 'window.supabase={createClient:function(){return {from:function(){return q},rpc:function(){return Promise.resolve({data:null,error:null})}}}};})();</script>';
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'trabajo.html'),'utf8').replace(/<script src="https:\/\/cdn[^>]*supabase[^>]*><\/script>/,STUB);
function abrir(ls){return new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://miuapp.cl/?derechotech",beforeParse(w){
  Object.entries(ls||{}).forEach(([k,v])=>w.localStorage.setItem(k,v));w.scrollTo=()=>{};w.confirm=()=>true;w.open=()=>null;
  w.matchMedia=q=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});}});}
(async()=>{try{
  const d=abrir({'rut_v1':'111111111','jornada3_v1':'tech'}); const w=d.window; await sleep(900);
  ok('La copia del RUT que dejaban las versiones anteriores se borra al abrir la app', w.localStorage.getItem('rut_v1')===null);
  w._guardaRut('11.111.111-1');
  ok('El RUT escrito se recuerda mientras la app está abierta', w._rutGuardado()==='111111111');
  ok('…pero no queda guardado en el teléfono', w.localStorage.getItem('rut_v1')===null && w.sessionStorage.getItem('rut_v1')==='111111111');
  w._guardaRut('');
  ok('Borrar el campo borra el RUT', w._rutGuardado()==='' && w.sessionStorage.getItem('rut_v1')===null);
  let url=''; try{ w._guardaRut('222222222'); url=String(w._urlSolicitud()); }catch(e){}
  const conCampo=/cedula/.test(fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8'));
  ok('El RUT sigue llegando al formulario de la Carrera al enviar', !conCampo || url.includes('222222222'));
  ok('El respaldo de datos no incluye el RUT', !Object.keys(w.__respaldo.armar().datos).some(k=>k.indexOf('rut')>=0));
  w.close();
}catch(e){ R.push('ERR '+(e&&e.stack||e)); }
console.log(R.join('\n')); console.log('\n'+R.filter(x=>x.startsWith('✅')).length+'/'+R.length+' bien');})();
