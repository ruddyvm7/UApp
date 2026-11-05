/* ═══ UApp · Avance: más funciones tomadas de apps similares ═══
   1. Mantener presionado un ramo ilumina lo que exige y lo que desbloquea (Malla FCFM)
   2. Celebración al completar un año (Malla FCFM)
   3. Descargar la malla con tu avance en PDF (malla interactiva UNAB) */
(function(){
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function malla(){ try{ var P=window.__mallaSnap&&window.__mallaSnap(); return P?{P:P,A:P[P.cur]}:null; }catch(e){ return null; } }
  function aviso(t){ try{ if(typeof showHorMsg==="function") showHorMsg(t,"info"); }catch(e){} }
  function lista(n){ return n.length<2?n.join(""):n.slice(0,-1).join(", ")+" y "+n[n.length-1]; }
  function sinMovimiento(){ return document.body.classList.contains("reduce-motion")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches); }

  /* ═════════ 1 · Prerrequisitos al mantener presionado ═════════ */
  /* misma regla que la malla (prerrequisitosDe, en datos/tech.js) */
  function prerreqs(c,C){ return prerrequisitosDe(c,C); }
  var foco=null, suprimir=false, timer=null, x0=0, y0=0;
  function banner(){
    var b=document.getElementById("mvBanner");
    if(!b){ b=document.createElement("div"); b.id="mvBanner"; b.className="mv-banner"; b.setAttribute("role","status"); document.body.appendChild(b); }
    return b;
  }
  function enfocar(id){
    var M=malla(), yrs=document.getElementById("years"); if(!M||!yrs) return;
    var C=M.A.C, c=C.filter(function(x){ return x.id===id; })[0]; if(!c) return;
    var req=prerreqs(c,C), des=C.filter(function(x){ return prerreqs(x,C).indexOf(id)>=0; }).map(function(x){ return x.id; });
    var tramo=(c.p&&c.p.upTo)?C.filter(function(x){ return x.id===c.p.upTo; })[0]:null;
    var nom=function(ids){ return ids.map(function(i){ var y=C.filter(function(x){ return x.id===i; })[0]; return y?y.n:""; }).filter(Boolean); };
    yrs.classList.add("mv-foco");
    yrs.querySelectorAll(".tile").forEach(function(t){
      var tid=+t.getAttribute("data-id");
      t.classList.toggle("mv-este",tid===id); t.classList.toggle("mv-req",req.indexOf(tid)>=0); t.classList.toggle("mv-des",des.indexOf(tid)>=0);
    });
    var b=banner();
    b.innerHTML='<div class="mv-b-txt"><b>'+esc(c.n)+'</b>'+
      '<span><i class="mv-pt req"></i>'+(tramo?'Requiere: todos los ramos hasta '+esc(tramo.n)+' (nivel '+tramo.t+')':(req.length?'Requiere: '+esc(lista(nom(req))):'Sin prerrequisitos'))+'</span>'+
      '<span><i class="mv-pt des"></i>'+(des.length?'Desbloquea: '+esc(lista(nom(des))):'No desbloquea otros ramos')+'</span></div>'+
      '<button type="button" class="mv-b-cerrar">Listo</button>';
    b.classList.add("ver"); foco=id;
    try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){}
    try{ if(typeof logInteraccion==="function") logInteraccion("malla","ver prerrequisitos"); }catch(e){}
  }
  function salir(){
    var yrs=document.getElementById("years");
    if(yrs){ yrs.classList.remove("mv-foco"); yrs.querySelectorAll(".mv-este,.mv-req,.mv-des").forEach(function(t){ t.classList.remove("mv-este","mv-req","mv-des"); }); }
    var b=document.getElementById("mvBanner"); if(b) b.classList.remove("ver");
    foco=null;
  }
  function baldosa(e){ var t=e.target&&e.target.closest?e.target.closest("#years .tile"):null; return t; }
  function cancelar(){ if(timer){ clearTimeout(timer); timer=null; } }

  /* ═════════ 2 · Celebración al completar un año ═════════ */
  var completos=null;
  function aniosCompletos(){
    var r={};
    document.querySelectorAll("#years .lvl").forEach(function(l){
      var e=l.querySelector(".lvl-eyebrow"); if(!e) return; var y=e.textContent.trim();
      if(!(y in r)) r[y]=true;
      l.querySelectorAll(".tile").forEach(function(t){ if(!t.classList.contains("ok")) r[y]=false; });
    });
    return Object.keys(r).filter(function(k){ return r[k]; });
  }
  function confeti(){
    if(sinMovimiento()) return;
    var c=document.createElement("canvas"), x=null; c.className="mv-confeti"; c.setAttribute("aria-hidden","true");
    try{ x=c.getContext&&c.getContext("2d"); }catch(e){}
    if(!x) return;
    c.width=window.innerWidth; c.height=window.innerHeight; document.body.appendChild(c);
    var col=["#AE2C2C","#E0A526","#2F9E5B","#F2A5A1","#FFFFFF"], P=[], t0=performance.now();
    for(var i=0;i<110;i++) P.push({x:c.width/2+(Math.random()-.5)*140,y:c.height*.38,vx:(Math.random()-.5)*10,vy:-Math.random()*10-4,r:Math.random()*360,vr:(Math.random()-.5)*14,w:6+Math.random()*6,h:8+Math.random()*8,c:col[i%col.length]});
    (function paso(t){
      x.clearRect(0,0,c.width,c.height);
      P.forEach(function(p){ p.vy+=.32; p.vx*=.99; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r*Math.PI/180); x.fillStyle=p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore(); });
      if(t-t0<1900) requestAnimationFrame(paso); else if(c.parentNode) c.parentNode.removeChild(c);
    })(t0);
  }
  function revisarAnios(){
    var ahora=aniosCompletos();
    if(completos){
      var nuevos=ahora.filter(function(y){ return completos.indexOf(y)<0; });
      if(nuevos.length){
        var y=nuevos[nuevos.length-1];
        aviso("🎉 ¡Completaste el "+y+"! "+(ahora.length>1?"Ya llevas "+ahora.length+" años completos.":"Tu primer año completo."));
        confeti();
        try{ if(typeof logInteraccion==="function") logInteraccion("malla","año completo"); }catch(e){}
      }
    }
    completos=ahora;
  }

  /* ═════════ 3 · Descargar la malla con tu avance ═════════ */
  function mallaPDF(){
    var M=malla(); if(!M){ aviso("No pudimos leer tu malla."); return; }
    var A=M.A, S=A.S||{}, C=A.C.slice().sort(function(a,b){ return a.t-b.t; });
    var ok=C.filter(function(c){ return S[c.id]==="ok"; }).length, no=C.filter(function(c){ return S[c.id]==="no"; }).length, pct=Math.round(ok/C.length*100);
    var J={tech:"Vespertina TECH",diurno:"Diurna",vregular:"Vespertina Regular"}[window.__jornada||"tech"]||"";
    var plan=M.P.cur==="na"?"Plan No Ajustado (2017)":"Plan Ajustado";
    var hoy=new Date(), MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
    var fecha=hoy.getDate()+" de "+MES[hoy.getMonth()]+" de "+hoy.getFullYear();
    var estado=function(c){
      if(S[c.id]==="ok"){ var nt=window.__notasCarrera&&window.__notasCarrera()[c.id]; return ["Aprobado"+(typeof nt==="number"?", "+nt.toFixed(1).replace(".",","):""),"ok"]; }
      if(S[c.id]==="no") return ["Reprobado","no"];
      var t=document.querySelector('#years .tile[data-id="'+c.id+'"]');
      return (t&&t.classList.contains("lock"))?["Bloqueado","lock"]:["Pendiente","pend"];
    };
    var filas="", nivel=null;
    C.forEach(function(c){
      if(c.t!==nivel){ nivel=c.t; filas+='<tr class="niv"><td colspan="3">Nivel '+nivel+'</td></tr>'; }
      var e=estado(c); filas+='<tr><td>'+esc(c.n)+'</td><td>'+esc(c.a||"")+'</td><td class="e '+e[1]+'">'+e[0]+'</td></tr>';
    });
    var css="*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#2E2828;background:#fff}#hoja{padding:28px 34px}"+
      "h1{margin:0;font-size:22px;color:#AE2C2C}.sub{margin:4px 0 16px;font-size:12px;color:#776E6E}"+
      ".res{display:flex;gap:18px;align-items:center;padding:14px 16px;border:1px solid #EFE4E3;border-radius:12px;margin-bottom:16px}"+
      ".res b{font-size:30px;color:#2E2828}.barra{height:10px;border-radius:6px;background:#F8E4E2;overflow:hidden;flex:1}.barra i{display:block;height:100%;background:#AE2C2C}"+
      "table{width:100%;border-collapse:collapse;font-size:11.5px}td{padding:6px 8px;border-bottom:1px solid #EFE4E3}tr{page-break-inside:avoid}"+
      ".niv td{background:#FBF5F5;font-weight:bold;color:#AE2C2C;padding-top:9px}.e{font-weight:bold;text-align:right;white-space:nowrap}"+
      ".ok{color:#1F6B3A}.no{color:#8F2323}.lock{color:#9A9090}.pend{color:#8A5A00}.pie{margin-top:16px;font-size:10px;color:#9A9090}";
    var interno='<div id="hoja"><h1>Avance curricular</h1><p class="sub">Derecho, Universidad Autónoma de Chile, sede Temuco. Jornada '+esc(J)+', '+esc(plan)+'. '+fecha+'.</p>'+
      '<div class="res"><b>'+pct+' %</b><div style="flex:1"><div style="font-size:12px;margin-bottom:6px">'+ok+' de '+C.length+' asignaturas aprobadas'+(no?', '+no+' reprobada'+(no>1?'s':''):'')+(function(){ var R=window.__promedioCarrera&&window.__promedioCarrera(); return R?'. Promedio de las notas anotadas: '+R.prom.toFixed(2).replace('.',',')+' ('+R.con+' ramos)':''; })()+'</div><div class="barra"><i style="width:'+pct+'%"></i></div></div></div>'+
      '<table><tbody>'+filas+'</tbody></table>'+
      '<p class="pie">Documento generado por UApp a partir de lo que marcaste en tu teléfono. No es un certificado oficial: para eso, solicita tu concentración de notas en Registro Curricular.</p></div>';
    var html='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Avance curricular</title><style>'+css+'</style></head><body>'+interno+'</body></html>';
    window.__mallaPdfHTML=html;
    try{ if(typeof descargarPDF==="function") descargarPDF("Avance curricular",css,interno,html); }catch(e){}
    try{ if(typeof logInteraccion==="function") logInteraccion("malla","descargar PDF"); }catch(e){}
  }

  /* ═════════ eventos ═════════ */
  function iniciar(){
    document.addEventListener("pointerdown",function(e){
      var t=baldosa(e); if(!t||(e.button&&e.button!==0)) return;
      x0=e.clientX||0; y0=e.clientY||0; cancelar();
      timer=setTimeout(function(){ timer=null; suprimir=true; enfocar(+t.getAttribute("data-id")); },450);
    },true);
    document.addEventListener("pointermove",function(e){ if(timer&&(Math.abs((e.clientX||0)-x0)>10||Math.abs((e.clientY||0)-y0)>10)) cancelar(); },true);
    ["pointerup","pointercancel","pointerleave"].forEach(function(ev){ document.addEventListener(ev,cancelar,true); });
    document.addEventListener("contextmenu",function(e){ var t=baldosa(e); if(!t) return; e.preventDefault(); suprimir=true; enfocar(+t.getAttribute("data-id")); },true);
    /* el toque que termina un «mantener presionado», o que cierra la vista, no marca el ramo */
    document.addEventListener("click",function(e){
      if(e.target.closest&&e.target.closest(".mv-b-cerrar")){ salir(); return; }
      /* se registra aquí, antes de que la malla se redibuje y la baldosa deje de estar en la página */
      if(!suprimir&&foco===null&&e.target.closest&&e.target.closest("#years")) setTimeout(revisarAnios,80);
      if(suprimir){ suprimir=false; if(baldosa(e)){ e.stopPropagation(); e.preventDefault(); } return; }
      if(foco!==null){
        var enMalla=e.target.closest&&e.target.closest("#years");
        salir();
        if(enMalla){ e.stopPropagation(); e.preventDefault(); }
      }
    },true);
    document.addEventListener("keydown",function(e){
      var t=document.activeElement&&document.activeElement.closest?document.activeElement.closest("#years .tile"):null;
      if(t&&(e.key==="p"||e.key==="P")){ e.preventDefault(); if(foco===+t.getAttribute("data-id")) salir(); else enfocar(+t.getAttribute("data-id")); }
      else if(e.key==="Escape"&&foco!==null) salir();
    });
    /* celebración: se compara el estado de los años antes y después de cada toque en la malla */
    document.addEventListener("click",function(e){
      if(e.target.closest&&e.target.closest('.tab[data-tab="malla"]')) setTimeout(function(){ completos=aniosCompletos(); },60);
      if(e.target.closest&&!e.target.closest("#malla")&&foco!==null) salir();
    });
    var b=document.getElementById("mallaPdf"); if(b) b.addEventListener("click",mallaPDF);
    setTimeout(function(){ completos=aniosCompletos(); },300);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",iniciar); else setTimeout(iniciar,0);
  window.__mallaPDF=mallaPDF; window.__enfocarRamo=enfocar;
})();

/* ═══ UApp · Promedio acumulado de la carrera (como Power Planner) ═══
   Promedio simple de las notas finales de los ramos aprobados (art. 51 del Reglamento),
   con la equivalencia del art. 50. Las notas se guardan en este teléfono. */
(function(){
  var CLAVE="uapp_notas_carrera_v1", abierto=false;
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function malla(){ try{ var P=window.__mallaSnap&&window.__mallaSnap(); return P?{P:P,A:P[P.cur]}:null; }catch(e){ return null; } }
  function cargar(){ try{ return JSON.parse(localStorage.getItem(CLAVE)||"{}")||{}; }catch(e){ return {}; } }
  var N=cargar();
  function guardar(){ try{ localStorage.setItem(CLAVE,JSON.stringify(N)); }catch(e){} }
  function notas(){ var M=malla(), p=M?M.P.cur:"aj"; N[p]=N[p]||{}; return N[p]; }
  function coma(x,d){ return x.toFixed(d).replace(".",","); }
  /* acepta 5,5 · 5.5 · 55 (formato 10 a 70) */
  function leer(v){
    v=String(v||"").trim().replace(",","."); if(!v) return null;
    var x=Number(v); if(isNaN(x)) return NaN;
    if(x>=10&&x<=70&&v.indexOf(".")<0) x=x/10;
    return Math.round((x+1e-9)*10)/10;
  }
  function aprobados(){ var M=malla(); if(!M) return []; var S=M.A.S||{}; return M.A.C.filter(function(c){ return S[c.id]==="ok"; }).sort(function(a,b){ return a.t-b.t||a.id-b.id; }); }
  function promedio(){
    var L=aprobados(), n=notas(), v=L.map(function(c){ return n[c.id]; }).filter(function(x){ return typeof x==="number"; });
    if(!v.length) return null;
    return {prom:v.reduce(function(a,b){ return a+b; },0)/v.length,con:v.length,total:L.length};
  }
  /* art. 50: 4,0–4,9 Aprobado · 5,0–5,9 con distinción · 6,0–7,0 con distinción máxima */
  function categoria(p){ var r=Math.round((p+1e-9)*10)/10; return r>=6?"Aprobado con distinción máxima":r>=5?"Aprobado con distinción":"Aprobado"; }
  function pintar(){
    var box=document.getElementById("promedioBox"); if(!box) return;
    var L=aprobados(); if(!L.length){ box.innerHTML=""; return; }
    var R=promedio(), n=notas();
    var h='<section class="pr-card" aria-label="Promedio de notas"><div class="pr-cab"><div><b>Promedio de notas</b><small>'+
      (R?R.con+' de '+R.total+' ramos aprobados con nota':'Anota la nota final de tus ramos aprobados para calcularlo')+'</small></div>'+
      (R?'<span class="pr-valor">'+coma(R.prom,2)+'</span>':'')+'</div>';
    if(R) h+='<p class="pr-cat">Equivale a «'+categoria(R.prom)+'» según el art. 50 del Reglamento.</p>';
    h+='<button type="button" class="pr-btn" id="prToggle" aria-expanded="'+abierto+'">'+(abierto?'Listo':(R?'Editar notas':'Anotar notas'))+'</button>';
    if(abierto){
      h+='<div class="pr-lista">'; var nivel=null;
      L.forEach(function(c){
        if(c.t!==nivel){ nivel=c.t; h+='<p class="pr-niv">Nivel '+nivel+'</p>'; }
        var v=n[c.id];
        h+='<label class="pr-fila"><span>'+esc(c.n)+'</span><input inputmode="decimal" autocomplete="off" data-id="'+c.id+'" value="'+(typeof v==="number"?coma(v,1):"")+'" placeholder="—" aria-label="Nota final de '+esc(c.n)+'"></label>';
      });
      h+='</div><p class="pr-nota">Escribe notas de 4,0 a 7,0 (también sirve 55 para 5,5). Es el promedio simple de las notas que anotes; el oficial lo calcula la Universidad según tu plan de estudios (art. 51 del Reglamento).</p>';
    }
    box.innerHTML=h+'</section>';
  }
  function anotar(inp){
    var id=+inp.getAttribute("data-id"), x=leer(inp.value), n=notas();
    if(x===null){ delete n[id]; inp.classList.remove("mal"); guardar(); return true; }
    if(isNaN(x)||x<4||x>7){ inp.classList.add("mal"); inp.setAttribute("aria-invalid","true"); return false; }
    n[id]=x; inp.classList.remove("mal"); inp.removeAttribute("aria-invalid"); guardar(); return true;
  }
  function iniciar(){
    document.addEventListener("click",function(e){
      if(e.target.closest&&e.target.closest("#prToggle")){ abierto=!abierto; pintar(); return; }
      if(e.target.closest&&e.target.closest('#years,.tab[data-tab="malla"],#mallaToggle')) setTimeout(pintar,120);
    });
    document.addEventListener("change",function(e){
      var inp=e.target; if(!inp||!inp.closest||!inp.closest("#promedioBox .pr-fila")) return;
      if(anotar(inp)){ var R=promedio(), box=document.getElementById("promedioBox"), v=box.querySelector(".pr-valor");
        /* actualiza el encabezado sin redibujar la lista, para no perder el foco */
        var cab=box.querySelector(".pr-cab small"), cat=box.querySelector(".pr-cat");
        if(R&&v&&cab&&cat){ v.textContent=coma(R.prom,2); cab.textContent=R.con+" de "+R.total+" ramos aprobados con nota"; cat.textContent="Equivale a «"+categoria(R.prom)+"» según el art. 50 del Reglamento."; }
        else { var f=document.activeElement&&document.activeElement.getAttribute?document.activeElement.getAttribute("data-id"):null; pintar(); if(f){ var nx=document.querySelector('#promedioBox input[data-id="'+f+'"]'); if(nx) nx.focus(); } }
      }
    });
    document.addEventListener("input",function(e){ var inp=e.target; if(inp&&inp.closest&&inp.closest("#promedioBox .pr-fila")&&inp.classList.contains("mal")){ var x=leer(inp.value); if(x===null||(x>=4&&x<=7)) inp.classList.remove("mal"); } });
    pintar();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",iniciar); else setTimeout(iniciar,0);
  window.__promedioCarrera=function(){ return promedio(); };
  window.__notasCarrera=function(){ return notas(); };
  window.__pintarPromedio=pintar;
})();
