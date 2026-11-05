/* ═══ Cierre de período ═══
   Al empezar un período la app archiva los ramos que el estudiante tenía
   inscritos. Al abrir Avance se le pregunta cómo le fue en cada uno y la
   malla se actualiza sola, para que Horarios, el Planificador y el respaldo
   partan de datos reales. Cada período se pregunta una sola vez. */
(function(){
  var ahoraNo=false;
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function jor(){ try{ return window.__jornada||localStorage.getItem("jornada3_v1")||"tech"; }catch(e){ return "tech"; } }
  function baseInsc(){ var j=jor(); return (j==="tech")?"insc_sec_v1":"insc_sec_"+j+"_v1"; }
  function leer(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function pendientes(){
    var base=baseInsc(), arch=leer(base+"_archivo");
    /* la marca de "ya respondido" no puede empezar con el nombre de la selección:
       el archivador de períodos la confundiría con un período antiguo */
    if(!arch||arch==="{}"||leer("cierre_v1_"+base)===arch) return null;
    var sel; try{ sel=JSON.parse(arch)||{}; }catch(e){ return null; }
    var P=null; try{ P=(typeof _snap==="function")?_snap():(window.__mallaSnap?window.__mallaSnap():null); }catch(e){}
    if(!P) return null;
    var filas=[];
    Object.keys(sel).forEach(function(id){
      var plan=(typeof _planBloque==="function")?_planBloque(sel[id]):"aj";
      var M=P[plan]; if(!M||!M.C) return;
      var c=M.C.filter(function(x){return x.id===+id;})[0]; if(!c) return;
      filas.push({id:+id,plan:plan,n:c.n,t:c.t,actual:(M.S&&M.S[+id])||null});
    });
    if(!filas.length) return null;
    filas.sort(function(a,b){return (a.t-b.t)||a.n.localeCompare(b.n);});
    return {base:base,arch:arch,filas:filas,P:P};
  }
  function pintar(){
    var box=document.getElementById("cierreBox"); if(!box) return;
    var d=ahoraNo?null:pendientes();
    if(!d){ box.style.display="none"; box.innerHTML=""; return; }
    var eleccion={};
    d.filas.forEach(function(f){ if(f.actual==="ok"||f.actual==="no") eleccion[f.id]=f.actual; });
    function boton(f,v,txt){ var on=eleccion[f.id]===v;
      return '<button type="button" class="ci-op'+(on?' on':'')+'" data-id="'+f.id+'" data-v="'+v+'" aria-pressed="'+on+'">'+txt+'</button>'; }
    box.innerHTML='<div class="ci-t">Terminó tu período anterior</div>'+
      '<p class="ci-p">¿Cómo te fue en los ramos que tenías inscritos? Al guardarlo, tu avance se actualiza y Horarios te muestra lo que puedes tomar ahora.</p>'+
      d.filas.map(function(f){ return '<div class="ci-row"><div class="ci-n">'+esc(f.n)+'<span>Nivel '+f.t+'</span></div>'+
        '<div class="ci-ops" role="group" aria-label="'+esc(f.n)+'">'+boton(f,"ok","Aprobé")+boton(f,"no","Reprobé")+boton(f,"skip","No la cursé")+'</div></div>'; }).join("")+
      '<div class="ci-acts"><button type="button" class="ci-save" id="ciGuardar">Actualizar mi avance</button>'+
      '<button type="button" class="ci-later" id="ciLuego">Ahora no</button></div>';
    box.style.display="";
    var g=document.getElementById("ciGuardar");
    function rotulo(){ var n=Object.keys(eleccion).length; g.disabled=!n; g.textContent=n?"Actualizar mi avance ("+n+")":"Actualizar mi avance"; }
    rotulo();
    box.querySelectorAll(".ci-op").forEach(function(btn){
      btn.onclick=function(){
        eleccion[+btn.dataset.id]=btn.dataset.v;
        box.querySelectorAll('.ci-op[data-id="'+btn.dataset.id+'"]').forEach(function(o){ var on=(o===btn); o.classList.toggle("on",on); o.setAttribute("aria-pressed",on); });
        rotulo();
      };
    });
    g.onclick=function(){
      var cambios=0;
      d.filas.forEach(function(f){ var v=eleccion[f.id]; if(v==="ok"||v==="no"){ d.P[f.plan].S[f.id]=v; cambios++; } });
      try{ if(d.P.guardar) d.P.guardar(); }catch(e){}
      try{ localStorage.setItem("cierre_v1_"+d.base,d.arch); }catch(e){}
      box.style.display="none"; box.innerHTML="";
      try{ if(typeof showHorMsg==="function") showHorMsg(cambios?"✅ Tu avance quedó actualizado ("+cambios+(cambios===1?" ramo).":" ramos)."):"Listo: tu avance no cambió.","info"); }catch(e){}
      try{ if(typeof logInteraccion==="function") logInteraccion("avance","cierre de periodo"); }catch(e){}
    };
    document.getElementById("ciLuego").onclick=function(){ ahoraNo=true; box.style.display="none"; box.innerHTML=""; };
  }
  window.__pintaCierre=pintar;
  function enlazar(){
    document.querySelectorAll('.tab[data-tab="malla"]').forEach(function(t){ t.addEventListener("click",function(){ setTimeout(pintar,0); }); });
    var m=document.getElementById("malla"); if(m&&m.style.display!=="none") pintar();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",enlazar); else enlazar();
})();
