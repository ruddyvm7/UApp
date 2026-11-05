if('serviceWorker' in navigator && !(typeof ES_PRUEBA!=="undefined"&&ES_PRUEBA)){
  /* v2.8.1 · ya no se recarga sola: en la primera visita el service worker toma el control sin recargar (antes la
     página se cargaba dos veces), y cuando llega una versión nueva se avisa con un botón, para no cortar un
     simulacro o una sala en vivo a la mitad */
  var __habiaSW=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(!__habiaSW){ __habiaSW=true; return; }
    if(document.getElementById('nuevaVersion')) return;
    var d=document.createElement('div'); d.id='nuevaVersion'; d.setAttribute('role','status');
    d.innerHTML='<span>Hay una versión nueva de UApp.</span><button type="button">Actualizar</button>';
    d.querySelector('button').onclick=function(){ window.location.reload(); };
    document.body.appendChild(d);
  });
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('./sw.js').then(function(reg){
      reg.update().catch(function(){});   /* sin conexión no se puede buscar una versión nueva: no es un error */
      setInterval(function(){reg.update().catch(function(){});},60*60*1000);
    }).catch(function(){});
  });
}
/* Archivos con versión (?v=…), como el código y el diseño de cada sección: quedan guardados en el
   teléfono (caché «uapp-recursos») para funcionar sin conexión, y se borran las versiones que esta
   página ya no usa. Los mazos de Estudiar los ordena su propio archivo. */
(function(){
  function recursos(){
    try{
      if(typeof ES_PRUEBA!=="undefined"&&ES_PRUEBA) return;
      if(!window.caches||!caches.open) return;
      var vig={};
      document.querySelectorAll('script[src*="?v="],link[href*="?v="],img[src*="?v="]').forEach(function(el){ vig[el.src||el.href]=1; });
      caches.open('uapp-recursos').then(function(c){
        return c.keys().then(function(ks){
          var hay={};
          ks.forEach(function(rq){ if(rq.url.indexOf('/estudiar/mazos/')>=0) return; if(vig[rq.url]) hay[rq.url]=1; else c.delete(rq); });
          Object.keys(vig).forEach(function(u){ if(!hay[u]) c.add(u).catch(function(){}); });
        });
      }).catch(function(){});
    }catch(e){}
  }
  window.addEventListener('load',function(){ setTimeout(recursos,5000); });
})();
