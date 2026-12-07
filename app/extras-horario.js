/* ═══ UApp · funciones tomadas de la revisión de apps similares ═══
   1. Horario de clases al calendario del teléfono (como TUM Campus App)
   2. Conversor de puntaje a nota (como escaladenotas.cl)
   3. Fuente en las respuestas de Dona (como NotebookLM)
   4. Guía para primer año (como la guía de supervivencia de CEEINF UTFSM) */
(function(){
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function min(hm){ var p=String(hm).split(":"); return (+p[0])*60+(+p[1]||0); }
  function dia(d){ return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
  function fecha(f){ var p=f.split("-"); return new Date(+p[0],+p[1]-1,+p[2]); }
  function aviso(t){ try{ if(typeof showHorMsg==="function") showHorMsg(t,"info"); }catch(e){} }
  function registrar(a,b){ try{ if(typeof logInteraccion==="function") logInteraccion(a,b); }catch(e){} }

  /* ═════════ 1 · Horario de clases al calendario ═════════ */
  /* Fechas del Calendario Académico 2026 (Res. de Rectoría N°289/2025) */
  var PERIODOS={
    tech:{ini:"2026-09-07",fin:"2026-12-04",sin:["2026-09-14","2026-09-15","2026-09-16","2026-09-17","2026-09-18","2026-10-12"]}
  };
  var FERIADOS_2026=["2026-10-12","2026-10-31","2026-11-01","2026-12-08"];
  var LETRA=["D","L","M","X","J","V","S"];
  /* jornadas semestrales: las clases duran hasta la última evaluación de su calendario */
  function finSemestral(){
    var fin="2026-12-04";
    try{
      var D=window.__pruDatos&&window.__pruDatos(), y=new Date().getFullYear();
      (D&&D.EVALS||[]).forEach(function(e){ ["e1","e2","e3"].forEach(function(k){ (e[k]||[]).forEach(function(v){
        var md=String(Array.isArray(v)?v[0]:v).split("~").pop(); if(/^\d\d-\d\d$/.test(md)&&md!=="99-99"){ var f=y+"-"+md; if(f>fin) fin=f; } }); }); });
    }catch(e){}
    return fin;
  }
  function periodo(){
    var j=window.__jornada||"tech", hoy=dia(new Date());
    var P=PERIODOS[j];
    if(!P) P={ini:hoy,fin:finSemestral(),sin:FERIADOS_2026};
    return {ini:(P.ini>hoy?P.ini:hoy),fin:P.fin,sin:P.sin};
  }
  /* v2.13.3 · el período de clases de la jornada, para Inicio: antes de «ini» y después de «fin» no muestra clases.
     Al cargar el horario de un período nuevo hay que poner al día PERIODOS (y la fecha base de finSemestral). */
  window.__periodoClases=function(){
    var P=PERIODOS[window.__jornada||"tech"];
    return P?{ini:P.ini,fin:P.fin}:{ini:null,fin:finSemestral()};
  };
  function clasesDeLaSemana(){
    var I={},H={};
    try{ I=(typeof insc!=="undefined"&&insc)?insc:{}; H=(typeof HOR!=="undefined"&&HOR)?HOR:{}; }catch(e){}
    var out=[];
    Object.keys(I).forEach(function(id){
      var B=H[I[id]]; if(!B||!B.s) return;
      B.s.forEach(function(se){ if(String(se[6])===String(id)&&se[8]!=="Sin clases") out.push(se); });
    });
    out.sort(function(a,b){ return ("LMXJVS".indexOf(a[0])-"LMXJVS".indexOf(b[0]))||(min(a[1])-min(b[1])); });
    var u=[];   /* une bloques seguidos del mismo ramo el mismo día */
    out.forEach(function(se){
      var p=u[u.length-1];
      if(p&&p.dia===se[0]&&p.ramo===se[3]&&min(se[1])-min(p.fin)<=15){ p.fin=se[2]; if(se[7]&&p.nrc.indexOf(se[7])<0) p.nrc.push(se[7]); }
      else u.push({dia:se[0],ini:se[1],fin:se[2],ramo:se[3],sala:se[4],prof:se[5],nrc:se[7]?[se[7]]:[],modo:se[8]||"",id:se[6]});
    });
    return u;
  }
  function txt(s){ return String(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n"); }
  function plegar(l){
    var out=[],cur="",b=0;
    Array.from(l).forEach(function(ch){ var n=encodeURIComponent(ch).replace(/%[0-9A-F]{2}/gi,"x").length; if(b+n>74){ out.push(cur); cur=" "+ch; b=1+n; } else { cur+=ch; b+=n; } });
    out.push(cur); return out.join("\r\n");
  }
  function hhmm(hm){ var p=hm.split(":"); return ("0"+p[0]).slice(-2)+("0"+(p[1]||"0")).slice(-2)+"00"; }
  function idEstable(s){ var x=5381; for(var i=0;i<s.length;i++){ x=((x<<5)+x+s.charCodeAt(i))>>>0; } return x.toString(36); }
  function horarioICS(){
    var P=periodo(), clases=clasesDeLaSemana(), stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//UApp//Horario//ES","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:UApp · Horario de clases"], n=0;
    clases.forEach(function(c){
      var d=fecha(P.ini), meta=LETRA.indexOf(c.dia); if(meta<0) return;
      while(d.getDay()!==meta) d.setDate(d.getDate()+1);
      var primera=dia(d); if(primera>P.fin) return;
      var excl=P.sin.filter(function(f){ return f>=primera&&f<=P.fin&&fecha(f).getDay()===meta; });
      var enLinea=/online|l[ií]nea/i.test(c.modo);
      L.push("BEGIN:VEVENT","UID:"+idEstable((window.__jornada||"")+"|"+c.id+"|"+c.dia+"|"+c.ini)+"@miuapp.cl","DTSTAMP:"+stamp,
             "SUMMARY:"+txt(c.ramo),
             "DTSTART:"+primera.replace(/-/g,"")+"T"+hhmm(c.ini),"DTEND:"+primera.replace(/-/g,"")+"T"+hhmm(c.fin),
             "RRULE:FREQ=WEEKLY;UNTIL="+P.fin.replace(/-/g,"")+"T235959");
      if(excl.length) L.push("EXDATE:"+excl.map(function(f){ return f.replace(/-/g,"")+"T"+hhmm(c.ini); }).join(","));
      if(enLinea) L.push("LOCATION:En línea"); else if(c.sala&&c.sala!=="—") L.push("LOCATION:"+txt("Sala "+c.sala));
      var det=[]; if(c.nrc.length) det.push("NRC "+c.nrc.join(" y ")); if(c.prof) det.push(c.prof); if(c.modo) det.push(enLinea?"Clase en línea":"Presencial");
      L.push("DESCRIPTION:"+txt(det.join(". ")+"\nmiuapp.cl"),"END:VEVENT"); n++;
    });
    L.push("END:VCALENDAR");
    return {ics:L.map(plegar).join("\r\n")+"\r\n",n:n,fin:P.fin};
  }
  function horarioAlCalendario(){
    var r=horarioICS();
    if(!r.n){ aviso("Marca tus ramos en Horario para pasar tus clases al calendario."); return; }
    window.__ultimoICSHorario=r.ics;
    try{
      var url=URL.createObjectURL(new Blob([r.ics],{type:"text/calendar;charset=utf-8"})), a=document.createElement("a");
      a.href=url; a.download="UApp-horario.ics"; document.body.appendChild(a); a.click();
      setTimeout(function(){ try{ URL.revokeObjectURL(url); a.remove(); }catch(e){} },2000);
    }catch(e){}
    var F=fecha(r.fin), MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
    aviso("📅 Listo: abre el archivo descargado para agregar tus "+r.n+(r.n===1?" clase semanal":" clases semanales")+" al calendario, hasta el "+F.getDate()+" de "+MES[F.getMonth()]+". El receso y los feriados quedan fuera.");
    registrar("horario","al calendario");
  }

  /* ═════════ 2 · Conversor de puntaje a nota ═════════ */
  /* Escala chilena: 1,0 a 7,0, aprobación 4,0 con la exigencia indicada */
  function notaDesde(p,P,E){
    var corte=E*P;
    var n=(p<corte)?1+3*p/corte:4+3*(p-corte)/(P-corte);
    return Math.round((n+1e-9)*10)/10;
  }
  function num(v){ var x=parseFloat(String(v||"").replace(",",".")); return isNaN(x)?null:x; }
  function coma(x,d){ return x.toFixed(d).replace(".",","); }
  function pintarConversor(){
    var box=document.getElementById("convBox"); if(!box||box.getAttribute("data-listo")) return;
    box.setAttribute("data-listo","1");
    box.innerHTML='<section class="cv-card" aria-label="Convertir puntaje en nota"><div class="cv-cab"><b>Puntaje a nota</b><span>Escala de 1,0 a 7,0</span></div>'+
      '<div class="cv-campos"><label>Tu puntaje<input id="cvP" inputmode="decimal" placeholder="Ej.: 45"></label>'+
      '<label>Puntaje total<input id="cvT" inputmode="decimal" placeholder="Ej.: 60"></label>'+
      '<label>Exigencia (%)<input id="cvE" inputmode="decimal" value="60"></label></div><div class="cv-res" id="cvR" aria-live="polite"></div></section>';
    ["cvP","cvT","cvE"].forEach(function(id){ document.getElementById(id).addEventListener("input",calcularConversor); });
    calcularConversor();
  }
  function calcularConversor(){
    var p=num((document.getElementById("cvP")||{}).value), P=num((document.getElementById("cvT")||{}).value), e=num((document.getElementById("cvE")||{}).value), out=document.getElementById("cvR");
    if(!out) return;
    if(e===null||e<1||e>99){ out.innerHTML='<span class="cv-msg">La exigencia debe estar entre 1 % y 99 %.</span>'; return; }
    if(P===null||P<=0){ out.innerHTML='<span class="cv-msg">Escribe el puntaje total de la prueba y tu puntaje.</span>'; return; }
    var corte=Math.round(e/100*P*100)/100;
    var pie='Con '+coma(e,0)+' % de exigencia, el 4,0 se logra con '+(corte%1?coma(corte,1):corte)+' de '+P+' puntos.';
    if(p===null){ out.innerHTML='<span class="cv-msg">'+pie+'</span>'; return; }
    if(p<0||p>P){ out.innerHTML='<span class="cv-msg">Tu puntaje debe estar entre 0 y '+P+'.</span>'; return; }
    var n=notaDesde(p,P,e/100);
    out.innerHTML='<span class="cv-nota '+(n>=4?'ok':'no')+'">'+coma(n,1)+'</span><span class="cv-msg">'+pie+'</span>';
  }
  window.__notaDesde=notaDesde;

  /* ═════════ 3 · Fuente en las respuestas de Dona ═════════ */
  /* Solo se muestra cuando la respuesta permite afirmarla con certeza */
  window.__fuenteDona=function(f){
    try{
      var t=String(f.a||"").replace(/<[^>]+>/g," "), arts=[], m, re=/art(?:[ií]culo|\.)\s*(\d+)/gi, src=null, doc=null;
      while((m=re.exec(t))) if(arts.indexOf(m[1])<0) arts.push(m[1]);
      if(/Validaci[oó]n de Estudios y Traslados/i.test(t)) src="Reglamento de Validación de Estudios y Traslados";
      else if(arts.length){ src="Reglamento General del Estudiante de Pregrado, "+(arts.length>1?"arts. ":"art. ")+arts.join(" y "); doc="reg"; }
      else if(/Calendario/.test(f.c||"")) src="Calendario Académico 2026, Res. de Rectoría N°289/2025";
      if(!src) return "";
      return '<div class="dona-fuente"><span>Fuente: '+esc(src)+'</span>'+(doc?'<button type="button" class="dona-ver" data-doc="'+doc+'">Abrir</button>':'')+'</div>';
    }catch(e){ return ""; }
  };

  /* ═════════ 4 · Guía para primer año ═════════ */
  var GUIA=[
    {g:"Asistencia y evaluaciones",q:["¿Cuánta asistencia necesito?","¿Con qué nota apruebo un ramo?","¿Cómo se calcula la nota final del ramo?","¿Qué pasa si falto a una prueba?","¿Cómo justifico una inasistencia o falta médica?","¿Qué es el examen de repetición y cuándo lo puedo dar?"]},
    {g:"Si algo no sale bien",q:["Si repruebo un ramo, ¿qué tengo que hacer?","¿Cuántas veces puedo reprobar un ramo antes de que me eliminen?"]},
    {g:"Primeros trámites y apoyo",q:["¿Cómo accedo a mi correo institucional o recupero mi clave?","¿Cómo pido apoyo psicopedagógico?"]}
  ];
  function pintarGuia(){
    var box=document.getElementById("guiaBox"); if(!box) return;
    var n=GUIA.reduce(function(s,x){ return s+x.q.length; },0);
    box.innerHTML='<details class="guia"><summary><span class="guia-ico" aria-hidden="true">🧭</span><span><b>Guía para primer año</b><small>'+n+' preguntas esenciales, respondidas por Dona con su fuente.</small></span></summary>'+
      GUIA.map(function(G){ return '<p class="guia-g">'+esc(G.g)+'</p>'+G.q.map(function(q){ return '<button type="button" class="guia-q" data-q="'+esc(q)+'">'+esc(q)+'</button>'; }).join(""); }).join("")+'</details>';
  }
  function preguntarADona(q){
    var abrir=document.getElementById("abrirDona"), fab=document.getElementById("chatFab");
    if(abrir) abrir.click(); else if(fab) fab.click();
    setTimeout(function(){
      var inp=document.getElementById("chatIn"), send=document.getElementById("chatSend");
      if(inp&&send){ inp.value=q; send.click(); }
    },120);
    registrar("guia",q);
  }

  function iniciar(){
    var b=document.getElementById("icsHor"); if(b) b.addEventListener("click",horarioAlCalendario);
    pintarConversor(); pintarGuia();
    document.addEventListener("click",function(e){
      var v=e.target.closest?e.target.closest(".dona-ver"):null;
      if(v){ try{ if(typeof window.openDoc==="function") window.openDoc(v.getAttribute("data-doc")); }catch(x){} return; }
      var g=e.target.closest?e.target.closest(".guia-q"):null;
      if(g) preguntarADona(g.getAttribute("data-q"));
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",iniciar); else setTimeout(iniciar,0);
  window.__horarioICS=horarioICS;
})();
