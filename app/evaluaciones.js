/* ═══ Evaluaciones: calendario + detalle semanal ═══
   La Carrera publica el calendario al comienzo del período (fechas) y, la
   semana anterior a cada evaluación, la hora, la sala y la modalidad.
   · El calendario vive en la app (Pruebas).
   · El detalle semanal lo publica el Centro de Estudiantes desde el panel,
     pegando la tabla de Teams (tabla «evaluaciones» de Supabase).
   Aquí se juntan las dos fuentes: «Esta semana» arriba del Mural, y el
   detalle dentro de las tarjetas de Pruebas. */
(function(){
  var DET=[], cargadoPara=null, cargando=false;
  var DIAS=["dom","lun","mar","mié","jue","vie","sáb"], MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  var ROT={tri:{p1:"1ª prueba",p2:"2ª prueba",fin:"Examen final"},sem:{e1:"1ª evaluación",e2:"2ª evaluación",e3:"3ª evaluación"}};
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function jor(){ try{ return window.__jornada||localStorage.getItem("jornada3_v1")||"tech"; }catch(e){ return "tech"; } }
  function iso(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
  function hoy(off){ var d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+(off||0)); return iso(d); }
  function etiquetaDia(f){
    if(f===hoy(0)) return "Hoy"; if(f===hoy(1)) return "Mañana";
    var d=new Date(f+"T12:00:00"); return DIAS[d.getDay()]+" "+d.getDate()+" "+MES[d.getMonth()];
  }

  /* ── El mismo ramo escrito de distintas formas («Fuente de las Obligaciones»,
        «FUENTES DE LAS OBLIGACIONES», «Reorg. y Liquidación Patrimonial»…) ── */
  var VACIAS={de:1,del:1,la:1,las:1,los:1,y:1,e:1,el:1,en:1,a:1,al:1};
  /* palabras que pueden faltar al final sin que sea otro ramo */
  var COLA={seg:1,social:1,persona:1,patrimonial:1,debate:1,derecho:1,chile:1};
  function palabras(s){
    s=String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    s=s.replace(/\bd\s*[°º]/g," derecho ").replace(/\([^)]*\)/g," ").replace(/[^a-z0-9 ]/g," ");
    return s.split(/\s+/).filter(function(w){return w&&!VACIAS[w];})
            .map(function(w){ return (w.length>3&&/s$/.test(w))?w.slice(0,-1):w; });
  }
  function igual(a,b){ return a===b||(a.length>=4&&b.length>=4&&(a.indexOf(b)===0||b.indexOf(a)===0)); }
  function mismoRamo(x,y){
    var a=palabras(x), b=palabras(y); if(!a.length||!b.length) return false;
    var c=a.length<=b.length?a:b, l=a.length<=b.length?b:a;
    for(var i=0;i<c.length;i++){ if(!igual(c[i],l[i])) return false; }
    for(var k=c.length;k<l.length;k++){ if(!COLA[l[k]]) return false; }
    return true;
  }
  window.__mismoRamo=mismoRamo;

  /* ── Los ramos que el estudiante marcó en Horarios, con su sección ── */
  function seccionDe(k){ var m=/(?:sec|s)(\d+)$/i.exec(String(k||"")); return m?+m[1]:0; }
  function misRamos(){
    var out=[], I={}, P=null;
    try{ I=(typeof insc!=="undefined"&&insc)?insc:{}; }catch(e){}
    try{ P=(typeof _snap==="function")?_snap():null; }catch(e){}
    if(!P) return out;
    Object.keys(I).forEach(function(id){
      var k=I[id], plan=(typeof _planBloque==="function")?_planBloque(k):"aj", M=P[plan];
      var c=M&&M.C?M.C.filter(function(x){return x.id===+id;})[0]:null;
      if(c) out.push({n:c.n, sec:seccionDe(k)});
    });
    return out;
  }
  function secNum(s){ var m=/(\d+)/.exec(String(s||"")); return m?+m[1]:0; }
  function esMio(nombre, sec, mios){
    var r=mios.filter(function(m){ return mismoRamo(m.n,nombre); });
    if(!r.length) return false;
    var s=secNum(sec); if(!s) return true;
    return r.some(function(m){ return !m.sec || m.sec===s; });
  }

  /* ── Lo que trae el calendario en un rango de fechas ── */
  function delCalendario(desde, hasta){
    var D=(typeof window.__pruDatos==="function")?window.__pruDatos():null, out=[];
    if(!D||!D.EVALS) return out;
    var anio=new Date().getFullYear(), reg=(D.REG==="tri")?"tri":"sem";
    D.EVALS.forEach(function(e){
      var campos=(reg==="tri")?["p1","p2"]:["e1","e2","e3"];
      campos.forEach(function(k){
        (e[k]||[]).forEach(function(v){
          var md=Array.isArray(v)?v[0]:v, sec=Array.isArray(v)?v[1]:null;
          if(!md||md==="99-99") return;
          md=String(md).replace(/^~/,"").split("~")[0];
          var f=anio+"-"+md; if(f<desde||f>hasta) return;
          out.push({fecha:f, asig:e.asig, tipo:ROT[reg][k], sec:sec?("S"+sec):""});
        });
      });
      if(reg==="tri" && e.fin && e.fin!=="?"){ var f=anio+"-"+e.fin; if(f>=desde&&f<=hasta) out.push({fecha:f, asig:e.asig, tipo:ROT.tri.fin, sec:""}); }
    });
    return out;
  }
  function detalleTxt(r){
    var p=[]; if(r.hora)p.push(r.hora); if(r.modalidad)p.push(r.modalidad); if(r.sala)p.push("sala "+r.sala);
    if(!r.hora&&!r.sala) p.unshift("hora y sala por confirmar");
    if(r.docente)p.push(r.docente);
    return p.join(" · ");
  }

  /* ── «Esta semana» ── */
  function pintarSemana(){
    var box=document.getElementById("semanaBox"); if(!box) return;
    var desde=hoy(0), hasta=hoy(7), mios=misRamos(), personal=mios.length>0, items=[];
    DET.forEach(function(r){
      if(r.fecha<desde||r.fecha>hasta) return;
      if(personal && !esMio(r.asignatura, r.seccion, mios)) return;
      items.push({fecha:r.fecha, asig:r.asignatura, sec:r.seccion||"", nota:r.nota||"", det:detalleTxt(r), hora:r.hora||""});
    });
    delCalendario(desde,hasta).forEach(function(c){
      if(personal && !esMio(c.asig, c.sec, mios)) return;
      var ya=items.some(function(it){ return it.fecha===c.fecha && mismoRamo(it.asig,c.asig); });
      if(!ya) items.push({fecha:c.fecha, asig:c.asig, sec:c.sec, nota:"", det:"", tipo:c.tipo, hora:""});
    });
    if(!items.length){ box.style.display="none"; box.innerHTML=""; return; }
    /* por día; dentro del día, cada ramo una vez y una línea por sección */
    var porDia={};
    items.forEach(function(it){
      var D=porDia[it.fecha]||(porDia[it.fecha]=[]);
      var r=D.filter(function(x){ return x.nota===it.nota && mismoRamo(x.asig,it.asig); })[0];
      if(!r){ r={asig:it.asig, nota:it.nota, filas:[]}; D.push(r); }
      r.filas.push(it);
    });
    function primera(r){ return r.filas.map(function(f){return f.hora;}).filter(Boolean).sort()[0]||"99:99"; }
    var h='<div class="sem-h"><b>📅 Esta semana</b><span>'+(personal?"Tus evaluaciones":"Evaluaciones de tu jornada")+'</span></div>';
    Object.keys(porDia).sort().forEach(function(f){
      h+='<div class="sem-dia">'+esc(etiquetaDia(f))+'</div>';
      porDia[f].sort(function(a,b){ return primera(a).localeCompare(primera(b))||a.asig.localeCompare(b.asig); }).forEach(function(r){
        r.filas.sort(function(a,b){ return secNum(a.sec)-secNum(b.sec); });
        h+='<div class="sem-it"><div class="sem-n">'+esc(r.asig)+(r.nota?' <em>('+esc(r.nota)+')</em>':'')+'</div>';
        r.filas.forEach(function(it){
          var pre=it.sec?'<b>'+esc(it.sec)+'</b> · ':'';
          h+=it.det?'<div class="sem-d">'+pre+esc(it.det)+'</div>'
                   :'<div class="sem-d pend">'+pre+(it.tipo?esc(it.tipo)+'. ':'')+'La hora y la sala se publican la semana anterior.</div>';
        });
        h+='</div>';
      });
    });
    if(!personal) h+='<p class="sem-pie">Marca tus ramos en Horarios para ver solo los tuyos.</p>';
    box.innerHTML=h; box.style.display="";
  }

  /* ── El detalle dentro de las tarjetas de Pruebas ── */
  function decorarPruebas(){
    var lista=document.getElementById("pruList"); if(!lista||!DET.length) return;
    var mios=misRamos(), desde=hoy(0);
    lista.querySelectorAll(".ecard").forEach(function(card){
      if(card.getAttribute("data-det")) return;
      card.setAttribute("data-det","1");
      var b=card.querySelector(".ehead b"); if(!b) return;
      var nombre=b.textContent.trim();
      var propias=mios.filter(function(m){ return mismoRamo(m.n,nombre); });
      var filas=DET.filter(function(r){
        if(r.fecha<desde||!mismoRamo(r.asignatura,nombre)) return false;
        var s=secNum(r.seccion);
        return !s||!propias.length||propias.some(function(m){ return !m.sec||m.sec===s; });
      }).slice(0,4);
      if(!filas.length) return;
      var d=document.createElement("div"); d.className="edet";
      d.innerHTML=filas.map(function(r){ return "📍 <b>"+esc(etiquetaDia(r.fecha))+"</b>"+(r.seccion?" ("+esc(r.seccion)+")":"")+": "+esc(detalleTxt(r)||"hora y sala por confirmar"); }).join("<br>");
      card.appendChild(d);
    });
  }

  /* ── Carga: Supabase, con copia local para cuando no hay conexión ── */
  async function cargar(){
    var j=jor();
    if(cargando) return;
    if(cargadoPara!==j){ DET=[]; try{ DET=JSON.parse(localStorage.getItem("evdet_v1_"+j)||"[]")||[]; }catch(e){ DET=[]; } }
    pintarSemana(); decorarPruebas();
    cargando=true;
    try{
      if(typeof sbc!=="undefined" && sbc){
        var q=sbc.from("evaluaciones").select("*").eq("jornada",j).gte("fecha",hoy(-1)).order("fecha");
        var r=await Promise.race([q,new Promise(function(_,rej){ setTimeout(function(){ rej(new Error("timeout")); },6000); })]);
        if(r && !r.error && Array.isArray(r.data)){
          DET=r.data; cargadoPara=j;
          try{ localStorage.setItem("evdet_v1_"+j, JSON.stringify(DET)); }catch(e){}
        }
      }
    }catch(e){}
    cargando=false;
    pintarSemana(); decorarPruebas();
  }

  /* ═══ Pasar las evaluaciones al calendario del teléfono (.ics) ═══
     Un archivo estándar que el iPhone, el computador y la mayoría de los
     calendarios de Android abren para agregar los eventos de una vez.
     Cada evento trae aviso el día anterior. Si ya hay hora y sala
     publicadas, el evento lleva hora; si no, queda como evento de día completo. */
  function txtICS(s){ return String(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n"); }
  function plegar(l){ /* RFC 5545: líneas de hasta 75 bytes */
    var out=[], cur="", b=0;
    Array.from(l).forEach(function(ch){
      var n=encodeURIComponent(ch).replace(/%[0-9A-F]{2}/gi,"x").length;
      if(b+n>74){ out.push(cur); cur=" "+ch; b=1+n; } else { cur+=ch; b+=n; }
    });
    out.push(cur); return out.join("\r\n");
  }
  function ymd(f){ return f.replace(/-/g,""); }
  function masDias(f,n){ var d=new Date(f+"T12:00:00"); d.setDate(d.getDate()+n); return iso(d); }
  function masMin(hm,min){ var p=hm.split(":"), t=(+p[0])*60+(+p[1])+min; return String(Math.floor(t/60)%24).padStart(2,"0")+String(t%60).padStart(2,"0"); }
  function idEstable(s){ var x=5381; for(var i=0;i<s.length;i++){ x=((x<<5)+x+s.charCodeAt(i))>>>0; } return x.toString(36); }
  function eventosICS(){
    var mios=misRamos(), personal=mios.length>0, desde=hoy(0), anio=new Date().getFullYear(), ev=[];
    var D=(typeof window.__pruDatos==="function")?window.__pruDatos():null;
    if(D&&D.EVALS){
      var reg=(D.REG==="tri")?"tri":"sem";
      D.EVALS.forEach(function(e){
        ((reg==="tri")?["p1","p2"]:["e1","e2","e3"]).forEach(function(k){
          (e[k]||[]).forEach(function(v){
            var md=String(Array.isArray(v)?v[0]:v), sec=(Array.isArray(v)&&v[1])?("S"+v[1]):"";
            if(!md||md==="99-99") return;
            var semana=md.indexOf("~")>=0, p=md.split("~");
            var ini=p[0]||p[1], fin=(p[0]&&p[1])?p[1]:null;
            ev.push({asig:e.asig, tipo:ROT[reg][k]+(semana?" (semana)":""), sec:sec, ini:anio+"-"+ini, fin:fin?anio+"-"+fin:(semana&&!p[0]?masDias(anio+"-"+ini,4):null), semana:semana, filas:[]});
          });
        });
        if(reg==="tri" && e.fin && e.fin!=="?") ev.push({asig:e.asig, tipo:ROT.tri.fin, sec:"", ini:anio+"-"+e.fin, fin:null, semana:false, filas:[]});
      });
    }
    /* el detalle publicado se suma al evento del mismo día y ramo; si no está en el calendario, se agrega igual */
    DET.forEach(function(r){
      var m=ev.filter(function(x){ return !x.semana && x.ini===r.fecha && mismoRamo(x.asig,r.asignatura) && (!x.sec||!r.seccion||secNum(x.sec)===secNum(r.seccion)); });
      if(m.length) m.forEach(function(x){ x.filas.push(r); });
      else ev.push({asig:r.asignatura, tipo:"Evaluación"+(r.nota?" "+r.nota:""), sec:r.seccion||"", ini:r.fecha, fin:null, semana:false, filas:[r]});
    });
    ev=ev.filter(function(x){ return (x.fin||x.ini)>=desde; });
    if(personal){
      ev=ev.filter(function(x){ return esMio(x.asig, x.sec, mios); });
      ev.forEach(function(x){                      /* de las secciones publicadas, la suya */
        var propias=mios.filter(function(m){ return mismoRamo(m.n,x.asig); });
        if(x.filas.length>1 && propias.length) x.filas=x.filas.filter(function(r){ var s=secNum(r.seccion); return !s||propias.some(function(m){ return !m.sec||m.sec===s; }); });
      });
    }
    ev.sort(function(a,b){ return a.ini.localeCompare(b.ini)||a.asig.localeCompare(b.asig); });
    return {ev:ev, personal:personal};
  }
  function armarICS(ev){
    var now=new Date(), stamp=now.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//UApp//Evaluaciones//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:UApp · Evaluaciones"];
    ev.forEach(function(x){
      var titulo=x.asig+(x.sec?" "+x.sec:"")+": "+x.tipo;
      var una=(x.filas.length===1)?x.filas[0]:null;
      L.push("BEGIN:VEVENT");
      L.push("UID:"+idEstable(jor()+"|"+x.ini+"|"+x.asig+"|"+x.tipo+"|"+x.sec)+"@miuapp.cl");
      L.push("DTSTAMP:"+stamp);
      L.push("SUMMARY:"+txtICS(titulo));
      if(una && una.hora && /^\d{1,2}:\d{2}$/.test(una.hora)){
        var hm=una.hora.padStart(5,"0").replace(":","");
        L.push("DTSTART:"+ymd(x.ini)+"T"+hm+"00");
        L.push("DTEND:"+ymd(x.ini)+"T"+masMin(una.hora,90)+"00");
      }else{
        L.push("DTSTART;VALUE=DATE:"+ymd(x.ini));
        L.push("DTEND;VALUE=DATE:"+ymd(masDias(x.fin||x.ini,1)));
      }
      if(una && una.sala) L.push("LOCATION:"+txtICS("Sala "+una.sala));
      var desc=x.filas.length
        ? x.filas.map(function(r){ return (r.seccion?r.seccion+": ":"")+detalleTxt(r); }).join("\n")
        : "La hora y la sala se publican la semana anterior en UApp.";
      L.push("DESCRIPTION:"+txtICS(desc+"\nmiuapp.cl"));
      L.push("BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:"+txtICS("Mañana: "+titulo),"END:VALARM");
      L.push("END:VEVENT");
    });
    L.push("END:VCALENDAR");
    return L.map(plegar).join("\r\n")+"\r\n";
  }
  function avisar(t){ try{ if(typeof showHorMsg==="function") showHorMsg(t,"info"); }catch(e){} }
  function alCalendario(){
    var r=eventosICS();
    if(!r.ev.length){ avisar("No hay evaluaciones próximas para agregar."); return; }
    if(!r.personal && !confirm("Aún no marcas tus ramos en Horarios, así que se agregarían las "+r.ev.length+" evaluaciones de tu jornada.\n\n¿Continuar? (Para agregar solo las tuyas, marca primero tus ramos en Horarios.)")) return;
    var txt=armarICS(r.ev); window.__ultimoICS=txt;
    try{
      var url=URL.createObjectURL(new Blob([txt],{type:"text/calendar;charset=utf-8"}));
      var a=document.createElement("a"); a.href=url; a.download="UApp-evaluaciones.ics";
      document.body.appendChild(a); a.click();
      setTimeout(function(){ try{ URL.revokeObjectURL(url); a.remove(); }catch(e){} },2000);
    }catch(e){}
    avisar("📅 Listo: abre el archivo descargado para agregar "+r.ev.length+(r.ev.length===1?" evaluación":" evaluaciones")+" a tu calendario. Cada una trae aviso el día anterior.");
    try{ if(typeof logInteraccion==="function") logInteraccion("pruebas","agregar al calendario"); }catch(e){}
  }
  window.__alCalendario=alCalendario;
  window.__evSemana={cargar:cargar, pintar:pintarSemana};

  function enlazar(){
    /* el Mural se redibuja al abrir la app y al cambiar de jornada */
    var ml=document.getElementById("muralList");
    if(ml && window.MutationObserver) new MutationObserver(function(){ if(cargadoPara!==jor()) cargar(); else pintarSemana(); }).observe(ml,{childList:true});
    /* Pruebas se redibuja al cambiar de vista o de jornada */
    var pl=document.getElementById("pruList");
    if(pl && window.MutationObserver) new MutationObserver(decorarPruebas).observe(pl,{childList:true});
    /* al volver al Mural, por si el estudiante marcó o quitó ramos */
    document.querySelectorAll('.tab[data-tab="mural"]').forEach(function(t){ t.addEventListener("click",function(){ setTimeout(pintarSemana,0); }); });
    /* botón «Al calendario» en Pruebas y notas */
    var ic=document.getElementById("icsPru"); if(ic) ic.addEventListener("click", alCalendario);
    /* Dona se abre desde Info (su botón flotante ya no se muestra) */
    var ad=document.getElementById("abrirDona"); if(ad) ad.addEventListener("click", function(){ var f=document.getElementById("chatFab"); if(f) f.click(); });
    cargar();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",enlazar); else enlazar();
})();
