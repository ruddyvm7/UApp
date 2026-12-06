/* ===== UApp · Iuris Lab en red (v2.12) =====
   Puntaje, ranking del mes con apodo opcional e invitaciones de «Tres vidas». Habla con Supabase solo mediante las
   funciones lab_* (_desarrollo/iuris-lab.sql), que revisan cada dato y ponen los topes (150 puntos por ronda y 400 al
   día). Sin conexión la app funciona igual: esa ronda no suma puntos y el ranking se ve cuando vuelve internet.
   Lo que queda en el teléfono (no va en el respaldo): lab_yo_v1, un código al azar sin nombre; lab_apodo_v1, el apodo
   elegido, y lab_partida_v1 (en estudiar.js), una partida de Tres vidas que espera la vida de un amigo. */
(function(){
  var KYO="lab_yo_v1", KAPODO="lab_apodo_v1";
  var MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  function cliente(){ return (typeof sbc!=="undefined"&&sbc&&sbc.rpc)?sbc:null; }
  function rpc(nombre,params){
    var c=cliente(); if(!c) return Promise.reject(new Error("Sin conexión"));
    return c.rpc(nombre,params).then(function(r){ if(r&&r.error){ var e=new Error(r.error.message||"error"); e.servidor=true; throw e; } return r?r.data:null; });
  }
  function nuevoCodigo(){
    try{ if(window.crypto&&crypto.randomUUID) return crypto.randomUUID(); }catch(e){}
    var h="0123456789abcdef", s="";
    for(var i=0;i<36;i++){ s+=(i===8||i===13||i===18||i===23)?"-":(i===14?"4":h.charAt(Math.floor(Math.random()*16))); }
    return s;
  }
  var memoria=null;
  function yo(){
    try{ var v=localStorage.getItem(KYO); if(/^[0-9a-f-]{36}$/.test(v||"")) return v; v=nuevoCodigo(); localStorage.setItem(KYO,v); return v; }
    catch(e){ return memoria||(memoria=nuevoCodigo()); }
  }
  function primero(d){ return Array.isArray(d)?(d[0]||null):d; }
  function iso(d){ return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-01"; }
  /* suma en tramos de hasta 150 (el tope por ronda de la base); devuelve el total del día o null sin conexión */
  /* Los puntos que no se alcanzan a enviar (sin conexión) quedan en el teléfono y se mandan con la próxima suma. */
  var KPEND="lab_pend_v1";
  function pendientes(){ try{ var n=parseInt(localStorage.getItem(KPEND),10); return n>0?Math.min(400,n):0; }catch(e){ return 0; } }
  function guardarPend(n){ try{ if(n>0) localStorage.setItem(KPEND,String(Math.min(400,n))); else localStorage.removeItem(KPEND); }catch(e){} }
  function sumar(puntos){
    puntos=Math.max(0,Math.round(+puntos||0))+pendientes(); if(puntos<=0) return Promise.resolve(null);
    var cola=[]; while(puntos>0){ cola.push(Math.min(150,puntos)); puntos-=150; }
    var falta=cola.reduce(function(a,b){ return a+b; },0), total=null;
    guardarPend(falta);
    var ultimo=Promise.resolve(null);
    cola.forEach(function(p){ ultimo=ultimo.then(function(){ return rpc("lab_sumar",{p_yo:yo(),p_puntos:p}).then(function(t){ falta-=p; guardarPend(falta); total=t; return t; }); }); });
    return ultimo.then(function(){ return total; }).catch(function(e){
      /* si la base los rechazó, reintentar no sirve; si fue la conexión, quedan para la próxima */
      if(e&&e.servidor&&/no v[aá]lid/i.test(e.message||"")) guardarPend(0);
      return null;
    });
  }
  function ranking(){ return rpc("lab_ranking",{}).then(function(d){ return Array.isArray(d)?d:[]; }).catch(function(){ return null; }); }
  function miMes(){ return rpc("lab_mi_mes",{p_yo:yo()}).then(primero).catch(function(){ return null; }); }
  /* ¿este teléfono ganó el mes pasado? Devuelve el nombre del mes o null */
  function ganadorAnterior(){
    var d=new Date(); d=new Date(d.getFullYear(),d.getMonth()-1,1);
    return rpc("lab_mi_mes",{p_yo:yo(),p_mes:iso(d)}).then(primero).then(function(x){ return x&&x.puesto===1&&x.puntos>0?MESES[d.getMonth()]:null; }).catch(function(){ return null; });
  }
  function apodoGuardado(){ try{ return localStorage.getItem(KAPODO)||""; }catch(e){ return ""; } }
  function apodo(a){
    a=String(a||"").replace(/\s+/g," ").trim();
    return rpc("lab_apodo",{p_yo:yo(),p_apodo:a}).then(function(r){
      try{ if(r==="ok") localStorage.setItem(KAPODO,a); else if(r==="quitado") localStorage.removeItem(KAPODO); }catch(e){}
      return r;
    });
  }
  function invitar(m){ return rpc("lab_invitar",{p_yo:yo(),p_mazo:m}); }
  function vida(codigo){ return rpc("lab_vida",{p_yo:yo(),p_codigo:codigo}); }
  function jugar(codigo){ return rpc("lab_jugar",{p_codigo:codigo,p_amigo:yo()}); }
  window.__lab={pendientes:pendientes,yo:yo,sumar:sumar,ranking:ranking,miMes:miMes,ganadorAnterior:ganadorAnterior,apodo:apodo,apodoGuardado:apodoGuardado,
    invitar:invitar,vida:vida,jugar:jugar};
})();
