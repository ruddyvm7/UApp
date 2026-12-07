/* ===== Avisos locales: solo se usan si no hay conexión con Supabase (los del panel no se pudieron leer)
   v2.9.1: se quitó el último (la encuesta docente, sin fecha de término y con <b> que se veía como texto).
   Si se agrega uno, el texto va sin HTML (se muestra tal cual) y con «hasta» (AAAA-MM-DD) para que venza solo:
   {tipo:"Aviso", nivel:"importante", titulo:"…", texto:"…", hasta:"2027-03-15"} */
const AVISOS=[];
/* Conexión a Supabase (llave pública) para leer avisos en vivo */
const SB_URL="https://pohrbljeamhfkcjxikct.supabase.co";
const SB_KEY="sb_publishable_XVNXhyYjebrrs0R0oKgLZw_9tBbDazZ";
/* v2.8.1 · la app pública siempre consulta como anónima: no guarda ni lee sesiones. Antes compartía el almacenamiento
   del panel (mismo dominio) y en el teléfono de un editor la app usaba su sesión de editor sin que se notara */
let sbc=null; try{ sbc=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"uapp-publica"}}); }catch(e){}

/* ¿Estamos en el ambiente de prueba (carpeta /prueba…)? Si es así:
   no se registran visitas, interacciones ni consultas (para no contaminar
   las métricas reales), no se activa el guardado sin conexión, y se pide
   a los buscadores no indexar la página. El mismo archivo sirve para
   producción y para prueba sin mantener dos versiones. */
var ES_PRUEBA=false; try{ ES_PRUEBA=/\/prueba/i.test(location.pathname); }catch(e){}
if(ES_PRUEBA){
  try{
    var mr=document.createElement("meta"); mr.name="robots"; mr.content="noindex,nofollow";
    document.head.appendChild(mr);
    document.addEventListener("DOMContentLoaded",function(){
      var b=document.createElement("div");
      b.textContent="🧪 Ambiente de prueba";
      b.style.cssText="position:fixed;left:10px;bottom:10px;z-index:9999;background:#8b0c0c;color:#fff;font:600 11px/1 'Nunito',system-ui,sans-serif;padding:6px 10px;border-radius:20px;opacity:.92;pointer-events:none";
      document.body.appendChild(b);
    });
  }catch(e){}
}

/* Contador de visitas anónimo: una marca por dispositivo y por día.
   No guarda identidad ni IP; solo fecha, jornada y si la app está instalada.
   Registra a lo más una vez cada 24 h para no inflar cifras ni saturar la base. */
/* Registro anónimo de interacciones: qué sección y qué acción, con la jornada.
   Mide intensidad de uso. No guarda identidad ni IP. Falla en silencio. */
function logInteraccion(seccion,accion){
  try{
    if(ES_PRUEBA) return;
    if(!sbc||!seccion||!accion) return;
    var jor=null; try{ jor=localStorage.getItem("jornada3_v1")||null; }catch(e){}
    sbc.from("interacciones").insert({
      seccion:String(seccion).slice(0,40),
      accion:String(accion).slice(0,40),
      jornada:jor
    }).then(function(r){
      if(r&&r.error&&window.console)console.warn("[UApp] interacción no registrada:",r.error.message||r.error);
    },function(e){ if(window.console)console.warn("[UApp] interacción: error de red",e&&e.message); });
  }catch(e){}
}

(function registrarVisita(){
  try{
    if(ES_PRUEBA) return;
    if(!sbc) return;
    var d0=new Date(), HOY=d0.getFullYear()+"-"+("0"+(d0.getMonth()+1)).slice(-2)+"-"+("0"+d0.getDate()).slice(-2);   /* día en Chile */
    var KEY="visita_v1";
    var ult=null; try{ ult=localStorage.getItem(KEY); }catch(e){}
    if(ult===HOY) return;                 /* ya se contó hoy en este dispositivo */
    /* La jornada puede venir en el enlace (?derechodiurno) y todavía no estar
       guardada cuando corre este contador. Se lee primero de la URL. */
    var jor=null;
    try{
      var q=(location.search+location.hash+" "+location.pathname).toLowerCase();
      if(q.indexOf("tech")>=0||q.indexOf("trimestral")>=0) jor="tech";
      else if(q.indexOf("vespertino")>=0||q.indexOf("vreg")>=0||q.indexOf("regular")>=0) jor="vregular";
      else if(q.indexOf("diurn")>=0) jor="diurno";
      if(!jor) jor=localStorage.getItem("jornada3_v1")||null;
    }catch(e){}
    /* ¿abierta como app instalada? (standalone) */
    var app=false;
    try{
      app=(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches)
          || window.navigator.standalone===true;
    }catch(e){}
    sbc.from("visitas").insert({ jornada:jor, instalada:!!app })
      .then(function(r){
        if(r&&r.error){ if(window.console)console.warn("[UApp] visita no registrada:",r.error.message||r.error); return; }
        try{ localStorage.setItem(KEY,HOY); }catch(e){}
      },function(e){ if(window.console)console.warn("[UApp] visita: error de red",e&&e.message); });
  }catch(e){}
})();

/* Convierte en enlaces clicables las URLs de un texto YA ESCAPADO.
   Se aplica después de esc() para no abrir la puerta a inyección de código. */
/* Formato ligero para los avisos: **negrita**. Se aplica DESPUÉS de escapar,
   por lo que no permite inyectar HTML. */
function fmtTxt(s){ return String(s).replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>'); }
function linkify(escaped){
  return String(escaped).replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/g,function(m){
    var url=m, tail="";
    var t=/[.,;:!?)\]]+$/.exec(url);
    if(t){ tail=t[0]; url=url.slice(0,url.length-tail.length); }
    if(!url)return m;
    var href=url.replace(/&amp;/g,"&");
    if(/^www\./i.test(href))href="https://"+href;
    var txt=url.replace(/^https?:\/\//i,"").replace(/\/$/,"");
    if(txt.length>42)txt=txt.slice(0,39)+"…";
    return '<a class="mlink" href="'+href+'" target="_blank" rel="noopener noreferrer">'+txt+'</a>'+tail;
  });
}
function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
/* ═══ v2.13 · Fallo de la semana: módulo de Inicio, aparte del mural ═══
   Son filas de la tabla avisos con nivel «fallo» y jornada «todas». El mural nunca las muestra, porque
   filtra por la jornada del estudiante (también en las versiones viejas de la app). Llegan como borrador
   desde la tarea programada y se publican en el panel. Se muestran los vigentes (desde ≤ hoy ≤ hasta),
   a lo más dos, el más reciente primero. El texto parte con una línea de datos (tribunal, rol, fecha y
   ramo), un párrafo en blanco y el comentario; la tarjeta muestra esa línea y el primer párrafo. */
async function renderFallo(){
  const box=document.getElementById("falloBox"); if(!box) return;
  let filas=[];
  if(sbc){
    try{
      const q=sbc.from('avisos').select('*').eq('publicado',true).eq('nivel','fallo').order('created_at',{ascending:false});
      const r=await Promise.race([q,new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),6000))]);
      if(r && !r.error && Array.isArray(r.data)) filas=r.data;
    }catch(e){}
  }
  const d0=new Date(), HOY=d0.getFullYear()+"-"+("0"+(d0.getMonth()+1)).slice(-2)+"-"+("0"+d0.getDate()).slice(-2);
  const vig=filas.filter(a=>a && a.nivel==="fallo" && (!a.desde||a.desde<=HOY) && (!a.hasta||a.hasta>=HOY)).slice(0,2);
  window.__fallos=vig.map(a=>({tipo:"Fallo de la semana",nivel:"fallo",titulo:a.titulo||"",texto:a.texto||"",desde:a.desde||null,hasta:a.hasta||null,
    autor:a.autor||"Centro de Estudiantes",fecha:a.created_at||null,verVig:false,dleft:null,
    cta:(a.doc_url&&String(a.doc_url).trim())?{url:String(a.doc_url).trim(),label:(a.doc_label&&String(a.doc_label).trim())||"Leer el fallo"}:null}));
  if(!window.__fallos.length){ box.innerHTML=""; box.hidden=true; return; }
  box.innerHTML='<div class="i2-fallo"><div class="fx-head"><span class="fx-ico" aria-hidden="true">⚖️</span><div>'+
    '<h2 class="fx-h">Fallo de la semana</h2><p class="fx-sub">Jurisprudencia reciente, comentada por el Centro de Estudiantes.</p></div></div>'+
    window.__fallos.map(function(a,k){
      var partes=String(a.texto).split(/\n\s*\n/), meta=partes.length>1?partes[0].trim():"";
      var ext=(partes.length>1?partes[1]:partes[0]).replace(/\*\*/g,"").trim();
      return '<article class="fx-card" data-k="'+k+'" tabindex="0" role="button" aria-label="Leer el comentario: '+esc(a.titulo)+'">'+
        (meta?'<p class="fx-meta">'+esc(meta)+'</p>':'')+'<h3 class="fx-t">'+esc(a.titulo)+'</h3>'+
        '<p class="fx-x">'+esc(ext)+'</p><span class="fx-mas">Leer el comentario →</span></article>';
    }).join("")+'</div>';
  box.hidden=false;
  box.querySelectorAll(".fx-card").forEach(function(c){
    var go=function(){ if(typeof logInteraccion==="function")logInteraccion("fallo","abrir"); openAviso(+c.dataset.k,window.__fallos); };
    c.onclick=go;
    c.onkeydown=function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); go(); } };
  });
}
async function renderMural(){
  renderFallo();
  const box=document.getElementById("muralList"); if(!box) return;
  const jornada=(function(){try{return localStorage.getItem("jornada3_v1")||"tech";}catch(e){return "tech";}})();
  const TIPO={importante:"Importante",info:"Información",evento:"Evento",normal:"Aviso"};
  let source=null;
  if(sbc){
    try{
      /* Carrera contra un timeout: si el servidor no responde en 6s, usamos el respaldo local */
      const query=sbc.from('avisos')
        .select('*')
        .eq('publicado',true).eq('jornada',jornada)
        .order('created_at',{ascending:false});
      const r=await Promise.race([
        query,
        new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),6000))
      ]);
      if(r && !r.error && Array.isArray(r.data)){
        source=r.data.map(a=>({tipo:TIPO[a.nivel]||"Aviso",nivel:a.nivel||"normal",titulo:a.titulo||"",texto:a.texto||"",hasta:a.hasta||null,desde:a.desde||null,autor:(a.autor||a.publicado_por||a.creado_por||"")||"",fecha:a.created_at||null,fijado:(a.fijado===true),verVig:(a.mostrar_vigencia!==false),cta:(a.doc_url&&String(a.doc_url).trim())?{url:String(a.doc_url).trim(),label:(a.doc_label&&String(a.doc_label).trim())||"📄 Ver documento"}:null}));
      }
    }catch(e){}
  }
  /* Respaldo si no hay conexión: avisos locales (solo en TECH); otras jornadas quedan vacías */
  const sinConexion=(source===null);
  if(source===null){ source = (jornada==="tech") ? AVISOS : []; }
  const today=new Date(); today.setHours(0,0,0,0);
  const NIV={importante:{c:"#8b0c0c",bg:"#fdeaea"},info:{c:"#1d4ed8",bg:"#e9f0fd"},evento:{c:"#9a6b00",bg:"#fbf3df"},normal:{c:"#6c0909",bg:"#fffdf8"}};
  let items=source.map(a=>{
    let dleft=null;
    if(a.hasta){const d=new Date(a.hasta+"T00:00:00");dleft=Math.round((d-today)/86400000);}
    let okDesde=true;
    if(a.desde){const ds=new Date(a.desde+"T00:00:00");okDesde=today>=ds;}
    return Object.assign({},a,{dleft:dleft,okDesde:okDesde});
  }).filter(a=> a.okDesde);
  const vencidos=items.filter(a=> a.dleft!==null && a.dleft<0).sort((x,y)=> y.dleft-x.dleft);
  items=items.filter(a=> a.dleft===null || a.dleft>=0);
  items.sort((x,y)=>{
    if(x.fijado!==y.fijado) return x.fijado?-1:1;   /* fijados siempre arriba */
    if(x.dleft===null && y.dleft===null) return 0;
    if(x.dleft===null) return 1;                    /* sin vencimiento, al final */
    if(y.dleft===null) return -1;
    return x.dleft-y.dleft;
  });
  window.__muralItems=items.concat(vencidos);
  window.__muralPast=vencidos.length;
  /* Sin avisos vigentes: se avisa, pero igual se ofrece el historial si hay vencidos */
  if(!items.length){
    box.innerHTML=sinConexion
      ? '<div class="muralempty">No pudimos cargar los avisos: revisa tu conexión y vuelve a abrir UApp.</div>'
      : '<div class="muralempty">No hay avisos por ahora 🎉</div>';
    if(vencidos.length){
      box.insertAdjacentHTML("beforeend",
        '<button type="button" class="archbtn" id="archBtn">🗄️ Ver avisos anteriores ('+vencidos.length+')</button>');
      var ab0=document.getElementById("archBtn");
      if(ab0)ab0.onclick=function(){ abrirHistorial(0,vencidos); };
    }
    return;
  }
  box.innerHTML=items.map((a,ix)=>{
    const n=NIV[a.nivel]||NIV.normal;
    let cd="";
    if(a.fijado){
      cd='<span class="mcount" style="color:'+n.c+'">📌 Fijado</span>';
    } else if(a.dleft!==null && a.verVig!==false){
      const t=a.dleft===0?"Último día":a.dleft===1?"Queda 1 día":"Quedan "+a.dleft+" días";
      cd='<span class="mcount" style="color:'+n.c+'">⏳ '+t+'</span>';
    } else if(a.dleft===null && a.badge){
      cd='<span class="mcount" style="color:'+n.c+'">'+esc(a.badge)+'</span>';
    }
    return '<div class="mcard" data-ix="'+ix+'" tabindex="0" role="button" aria-label="Abrir aviso: '+esc(a.titulo)+'" style="border-left-color:'+n.c+'">'+
      '<div class="mtop"><span class="mtag" style="color:'+n.c+';background:'+n.bg+'">'+esc(a.tipo)+'</span>'+cd+'</div>'+
      '<div class="mtitle">'+esc(a.titulo)+'</div>'+
      '<div class="mtext">'+fmtTxt(linkify(esc(a.texto)))+'</div>'+
      '<div class="mmore" style="color:'+n.c+'">Ver aviso completo →</div>'+
      (a.cta?'<div class="mdocflag">📎 Incluye documento</div>':'')+
      '</div>';
  }).join("");
  /* Acceso al historial de avisos vencidos (fuera del mural) */
  if(vencidos.length){
    box.insertAdjacentHTML("beforeend",
      '<button type="button" class="archbtn" id="archBtn">🗄️ Ver avisos anteriores ('+vencidos.length+')</button>');
    var ab=document.getElementById("archBtn");
    if(ab)ab.onclick=function(){ abrirHistorial(items.length,vencidos); };
  }
  /* Marcar solo las tarjetas cuyo texto realmente quedó cortado */
  box.querySelectorAll(".mcard").forEach(function(c){
    var t=c.querySelector(".mtext");
    if(t && t.scrollHeight > t.clientHeight+2) c.classList.add("clamped");
    var open=function(){ openAviso(+c.dataset.ix); };
    c.onclick=open;
    c.onkeydown=function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); open(); } };
  });
}
/* Historial: avisos que ya vencieron, en ventana aparte (no ocupan el mural) */
function abrirHistorial(offset,vencidos){
  if(typeof logInteraccion==="function")logInteraccion("mural","ver historial");
  var NIV={importante:{c:"#8b0c0c",bg:"#fdeaea"},info:{c:"#1d4ed8",bg:"#e9f0fd"},evento:{c:"#9a6b00",bg:"#fbf3df"},normal:{c:"#6c0909",bg:"#fffdf8"}};
  var fmt=function(d){ try{ return new Date(d).toLocaleDateString("es-CL",{day:"numeric",month:"short",year:"numeric"}); }catch(e){ return ""; } };
  var host=document.getElementById("archList"); if(!host)return;
  host.innerHTML=vencidos.map(function(a,k){
    var n=NIV[a.nivel]||NIV.normal;
    var d=Math.abs(a.dleft);
    var cuando=(d===0?"venció hoy":d===1?"venció ayer":"venció hace "+d+" días");
    return '<div class="arow" data-ix="'+(offset+k)+'" tabindex="0" role="button" aria-label="Abrir aviso: '+esc(a.titulo)+'">'+
      '<div class="atop"><span class="mtag" style="color:'+n.c+';background:'+n.bg+'">'+esc(a.tipo)+'</span>'+
      '<span class="awhen">'+esc(a.hasta?fmt(a.hasta+"T00:00:00"):cuando)+'</span></div>'+
      '<div class="atitle">'+esc(a.titulo)+'</div>'+
      (a.cta?'<div class="mdocflag">📎 Incluye documento</div>':'')+
      '</div>';
  }).join("");
  host.querySelectorAll(".arow").forEach(function(r){
    var go=function(){ cerrarHistorial(); openAviso(+r.dataset.ix); };
    r.onclick=go;
    r.onkeydown=function(ev){ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); go(); } };
  });
  var m=document.getElementById("archModal");
  if(m){ m.style.display="flex"; try{document.body.style.overflow="hidden";}catch(e){} }
}
function cerrarHistorial(){
  var m=document.getElementById("archModal");
  if(m)m.style.display="none";
  try{document.body.style.overflow="";}catch(e){}
}
/* Ventana con el aviso completo y sus datos */
function openAviso(ix,lista){
  var items=lista||window.__muralItems||[]; var a=items[ix]; if(!a)return;
  if(typeof logInteraccion==="function")logInteraccion("mural","abrir aviso");
  var NIV={importante:{c:"#8b0c0c",bg:"#fdeaea"},info:{c:"#1d4ed8",bg:"#e9f0fd"},evento:{c:"#9a6b00",bg:"#fbf3df"},normal:{c:"#6c0909",bg:"#fffdf8"},fallo:{c:"#1f5f5b",bg:"#e6f2f0"}};
  var n=NIV[a.nivel]||NIV.normal;
  var fmt=function(d){ try{ return new Date(d).toLocaleDateString("es-CL",{day:"numeric",month:"long",year:"numeric"}); }catch(e){ return ""; } };
  var meta=[];
  if(a.autor) meta.push('<div class="avmeta"><span class="avml">Publicado por</span><span class="avmv">'+esc(a.autor)+'</span></div>');
  if(a.fecha) meta.push('<div class="avmeta"><span class="avml">Fecha de publicación</span><span class="avmv">'+esc(fmt(a.fecha))+'</span></div>');
  if(a.desde) meta.push('<div class="avmeta"><span class="avml">Vigente desde</span><span class="avmv">'+esc(fmt(a.desde+"T00:00:00"))+'</span></div>');
  var venc=(a.dleft!==null&&a.dleft<0);
  if(a.hasta && (a.verVig!==false || venc)){
    var vig=venc?"Venció el":"Vigente hasta";
    var det="";
    if(a.dleft!==null&&a.dleft>=0&&a.verVig!==false)det=' · '+(a.dleft===0?"último día":a.dleft===1?"queda 1 día":"quedan "+a.dleft+" días");
    meta.push('<div class="avmeta"><span class="avml">'+vig+'</span><span class="avmv">'+esc(fmt(a.hasta+"T00:00:00"))+det+'</span></div>');
  }
  var _safeU=function(u){u=String(u||"").trim();return /^https?:\/\//i.test(u)?u:(/^www\./i.test(u)?"https://"+u:"#");};
  var cta=a.cta?'<a class="mcta" style="background:'+n.c+'" href="'+esc(_safeU(a.cta.url))+'"'+(_safeU(a.cta.url)!=="#"?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(a.cta.label)+'</a>':"";
  var t=document.getElementById("avisoTag"); if(t){t.textContent=a.tipo;t.style.color=n.c;t.style.background=n.bg;}
  var ti=document.getElementById("avisoTitle"); if(ti)ti.textContent=a.titulo;
  var bd=document.getElementById("avisoBody");
  if(bd)bd.innerHTML='<div class="avtext">'+fmtTxt(linkify(esc(a.texto)))+'</div>'+cta+(meta.length?'<div class="avmetas">'+meta.join("")+'</div>':'');
  var m=document.getElementById("avisoModal");
  if(m){m.style.display="flex";try{document.body.style.overflow="hidden";}catch(e){}
    var bx=m.querySelector(".a11y-box"); if(bx)bx.scrollTop=0;
    var x=document.getElementById("avisoX"); if(x&&x.focus)try{x.focus();}catch(e){}}
}
document.getElementById("mallaToggle").onclick=()=>showMalla(curMalla==="noajustada"?"ajustada":"noajustada");showMalla(curMalla);renderMural();
(function(){var tp=document.getElementById("toPlan");if(tp)tp.onclick=function(){go("plan");};
  var vv=document.getElementById("planVolver");
  if(vv)vv.onclick=function(){ go("hor"); };
  var b1=document.getElementById("dlHor");if(b1)b1.onclick=function(){docHorario();};
  var b2=document.getElementById("dlPru");if(b2)b2.onclick=function(){docPruebas();};
  var b3=document.getElementById("dlPlan");if(b3)b3.onclick=function(){docRespaldo();};})();
