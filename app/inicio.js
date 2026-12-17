/* ═══ UApp 2.0 · Inicio: «Esta noche», Tu avance y la jornada en la cabecera ═══
   Lee los ramos marcados en Horarios y el avance de la malla; no guarda nada propio. */
(function(){
  var ICONO="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220.0%200.0%201024.0%201024.0%22%20role%3D%22img%22%20aria-label%3D%22UApp%22%3E%3Crect%20width%3D%221024%22%20height%3D%221024%22%20rx%3D%22229.1%22%20fill%3D%22%23FFFFFF%22/%3E%3Cg%20transform%3D%22translate%28115.9%20568.0%29%20scale%280.2914%29%22%3E%3Cpath%20d%3D%22M376%2011Q299%2011%20240.0%20-8.5Q181%20-28%20140.5%20-67.0Q100%20-106%2079.5%20-164.5Q59%20-223%2059%20-300V-621Q59%20-667%2083.0%20-690.5Q107%20-714%20151%20-714Q196%20-714%20219.5%20-690.5Q243%20-667%20243%20-621V-298Q243%20-221%20277.0%20-182.0Q311%20-143%20376%20-143Q440%20-143%20474.0%20-182.0Q508%20-221%20508%20-298V-621Q508%20-667%20531.5%20-690.5Q555%20-714%20599%20-714Q643%20-714%20666.0%20-690.5Q689%20-667%20689%20-621V-300Q689%20-197%20653.5%20-127.5Q618%20-58%20548.0%20-23.5Q478%2011%20376%2011Z%22%20fill%3D%22%23AE2C2C%22/%3E%3Cpath%20d%3D%22M804%209Q773%209%20752.0%20-5.5Q731%20-20%20726.0%20-45.5Q721%20-71%20735%20-103L984%20-639Q1002%20-678%201028.5%20-696.0Q1055%20-714%201089%20-714Q1123%20-714%201148.5%20-696.0Q1174%20-678%201193%20-639L1442%20-103Q1458%20-71%201453.5%20-45.0Q1449%20-19%201428.5%20-5.0Q1408%209%201378%209Q1338%209%201316.5%20-9.0Q1295%20-27%201278%20-67L1224%20-194L1294%20-143H882L953%20-194L899%20-67Q881%20-27%20862.0%20-9.0Q843%209%20804%209ZM1087%20-513%20971%20-236%20943%20-284H1234L1206%20-236L1089%20-513Z%22%20fill%3D%22%23AE2C2C%22/%3E%3Cpath%20d%3D%22M1596%20189Q1554%20189%201531.0%20166.0Q1508%20143%201508%2099V-412Q1508%20-455%201530.5%20-478.0Q1553%20-501%201595%20-501Q1638%20-501%201660.5%20-478.0Q1683%20-455%201683%20-412V-354L1672%20-403Q1686%20-448%201730.5%20-475.5Q1775%20-503%201832%20-503Q1896%20-503%201944.5%20-472.0Q1993%20-441%202020.0%20-384.0Q2047%20-327%202047%20-246Q2047%20-167%202020.0%20-109.0Q1993%20-51%201944.5%20-20.0Q1896%2011%201832%2011Q1777%2011%201733.0%20-15.0Q1689%20-41%201674%20-83H1686V99Q1686%20143%201662.5%20166.0Q1639%20189%201596%20189ZM1776%20-120Q1803%20-120%201823.5%20-133.5Q1844%20-147%201856.0%20-174.5Q1868%20-202%201868%20-246Q1868%20-313%201842.0%20-342.5Q1816%20-372%201776%20-372Q1749%20-372%201728.0%20-359.0Q1707%20-346%201695.0%20-318.5Q1683%20-291%201683%20-246Q1683%20-180%201709.0%20-150.0Q1735%20-120%201776%20-120Z%22%20fill%3D%22%23AE2C2C%22/%3E%3Cpath%20d%3D%22M2208%20189Q2166%20189%202143.0%20166.0Q2120%20143%202120%2099V-412Q2120%20-455%202142.5%20-478.0Q2165%20-501%202207%20-501Q2250%20-501%202272.5%20-478.0Q2295%20-455%202295%20-412V-354L2284%20-403Q2298%20-448%202342.5%20-475.5Q2387%20-503%202444%20-503Q2508%20-503%202556.5%20-472.0Q2605%20-441%202632.0%20-384.0Q2659%20-327%202659%20-246Q2659%20-167%202632.0%20-109.0Q2605%20-51%202556.5%20-20.0Q2508%2011%202444%2011Q2389%2011%202345.0%20-15.0Q2301%20-41%202286%20-83H2298V99Q2298%20143%202274.5%20166.0Q2251%20189%202208%20189ZM2388%20-120Q2415%20-120%202435.5%20-133.5Q2456%20-147%202468.0%20-174.5Q2480%20-202%202480%20-246Q2480%20-313%202454.0%20-342.5Q2428%20-372%202388%20-372Q2361%20-372%202340.0%20-359.0Q2319%20-346%202307.0%20-318.5Q2295%20-291%202295%20-246Q2295%20-180%202321.0%20-150.0Q2347%20-120%202388%20-120Z%22%20fill%3D%22%23AE2C2C%22/%3E%3C/g%3E%3C/svg%3E";
  var DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  var MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var LETRA=["D","L","M","X","J","V","S"];
  /* feriados nacionales que quedan en 2026: ese día no se muestran clases */
  var FERIADOS={"2026-10-12":1,"2026-10-31":1,"2026-11-01":1,"2026-12-08":1,"2026-12-25":1};
  function iso(d){ return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
  function min(hm){ var p=String(hm).split(":"); return (+p[0])*60+(+p[1]||0); }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function tc(s){ s=String(s||""); return (s===s.toUpperCase()) ? s.toLowerCase().replace(/(^|[\s-])(\S)/g,function(m,a,b){ return a+b.toUpperCase(); }) : s; }
  function jor(){ return window.__jornada||"tech"; }
  function inscritos(){ try{ return (typeof insc!=="undefined"&&insc)?insc:{}; }catch(e){ return {}; } }
  function horario(){ try{ return (typeof HOR!=="undefined"&&HOR)?HOR:{}; }catch(e){ return {}; } }
  function enLinea(c){ return /online|l[ií]nea/i.test(c.modo||""); }

  /* clases del estudiante en un día (letra L, M, X, J, V o S), con los bloques seguidos del mismo ramo unidos */
  function sesionesDe(letra){
    var I=inscritos(), H=horario(), out=[];
    Object.keys(I).forEach(function(id){
      var B=H[I[id]]; if(!B||!B.s) return;
      B.s.forEach(function(se){ if(se[0]===letra && String(se[6])===String(id) && se[8]!=="Sin clases") out.push(se); });
    });
    out.sort(function(a,b){ return min(a[1])-min(b[1]); });
    var u=[];
    out.forEach(function(se){
      var p=u[u.length-1];
      if(p && p.ramo===se[3] && min(se[1])-min(p.fin)<=15){ p.fin=se[2]; if(se[7]&&p.nrc.indexOf(se[7])<0) p.nrc.push(se[7]); }
      else u.push({ini:se[1],fin:se[2],ramo:se[3],sala:se[4],prof:se[5],nrc:se[7]?[se[7]]:[],modo:se[8]||""});
    });
    return u;
  }
  function lugar(c){ return enLinea(c)?"En línea":((c.sala&&c.sala!=="—")?"Sala "+c.sala:""); }
  function enLugar(c){ var l=lugar(c); return l?", "+l.charAt(0).toLowerCase()+l.slice(1):""; }
  /* v2.13.3 · el período de clases (extras-horario.js) y la semana de exámenes (pruebas.js) */
  function periodo(){ try{ return (typeof window.__periodoClases==="function")?window.__periodoClases():null; }catch(e){ return null; } }
  function examenes(){ try{ return (typeof window.__pruExamenes==="function")?window.__pruExamenes():null; }catch(e){ return null; } }
  function nombrePeriodo(){ try{ var D=window.__pruDatos&&window.__pruDatos(); return (D&&D.REG==="sem")?"semestre":"trimestre"; }catch(e){ return "trimestre"; } }
  function fecha(f){ var p=String(f).split("-"); return new Date(+p[0],+p[1]-1,+p[2]); }
  function diaLargo(d){ return DIAS[d.getDay()]+" "+d.getDate()+" de "+MESES[d.getMonth()]; }
  function entre(a,b){
    var A=fecha(a), B=fecha(b);
    if(a===b) return "el "+diaLargo(A);
    if(A.getMonth()===B.getMonth()) return "entre el "+A.getDate()+" y el "+B.getDate()+" de "+MESES[B.getMonth()];
    return "entre el "+A.getDate()+" de "+MESES[A.getMonth()]+" y el "+B.getDate()+" de "+MESES[B.getMonth()];
  }
  /* la próxima clase en las dos semanas siguientes, sin pasar del último día de clases («hasta») */
  function proxima(desde,hasta){
    for(var k=1;k<=14;k++){
      var d=new Date(desde.getTime()); d.setDate(d.getDate()+k);
      if(hasta && iso(d)>hasta) return null;
      if(FERIADOS[iso(d)]) continue;
      var s=sesionesDe(LETRA[d.getDay()]);
      if(s.length) return {d:d,k:k,c:s[0]};
    }
    return null;
  }
  function cuando(p){
    if(p.k===1) return "mañana";
    if(p.k<7) return "el "+DIAS[p.d.getDay()];
    return "el "+DIAS[p.d.getDay()]+" "+p.d.getDate();
  }
  /* una pestaña, o una parte de ella como Fechas («pru»), que no tiene pestaña propia */
  function irA(tab){ var t=document.querySelector('.tab[data-tab="'+tab+'"]'); if(t){ t.click(); return; } try{ if(typeof go==="function") go(tab); }catch(e){} }
  function enlazar(el){ el.querySelectorAll("[data-i2]").forEach(function(b){ b.addEventListener("click",function(){ irA(b.getAttribute("data-i2")); }); }); }

  function pintarInicio(){
    var box=document.getElementById("inicioBox"); if(!box) return;
    var ahora=new Date(), hoy=iso(ahora), nm=ahora.getHours()*60+ahora.getMinutes();
    var saludo='<p class="i2-saludo">¡Hola! Hoy es '+DIAS[ahora.getDay()]+" "+ahora.getDate()+" de "+MESES[ahora.getMonth()]+"</p>";
    var per=periodo()||{}, finP=per.fin||null;
    /* v2.13.3 · antes de que empiece el período: cuándo es la primera clase */
    if(per.ini && hoy<per.ini){
      var ant=fecha(per.ini); ant.setDate(ant.getDate()-1);
      var p0=proxima(ant,finP);
      box.innerHTML=saludo+'<h1 class="i2-h1">Las clases empiezan el '+esc(diaLargo(fecha(per.ini)))+'</h1><div class="i2-suave">'+
        (p0?'<p>Tu primera clase es <b>el '+esc(diaLargo(p0.d))+' a las '+esc(p0.c.ini)+'</b>: '+esc(p0.c.ramo)+esc(enLugar(p0.c))+'.</p>':'<p>Revisa tu horario en Mi semana.</p>')+
        '<button type="button" class="i2-btn2" data-i2="hor">Ver mi semana</button></div>';
      enlazar(box); return;
    }
    /* v2.13.3 · terminadas las clases: primero los exámenes y, después, las vacaciones */
    if(finP && hoy>finP){
      var ex=examenes(), np=nombrePeriodo();
      if(ex && hoy<=ex.fin){
        box.innerHTML=saludo+'<h1 class="i2-h1">Terminaron las clases del '+np+'</h1><div class="i2-suave">'+
          '<p>Si te toca examen, es <b>'+esc(entre(ex.ini,ex.fin))+'</b>. En Fechas ves cuándo es el de cada ramo.</p>'+
          '<button type="button" class="i2-btn2" data-i2="pru">Ver mis fechas</button></div>';
      } else {
        /* v2.13.4 · en vacaciones, una invitación a repasar en Iuris Lab */
        box.innerHTML=saludo+'<h1 class="i2-h1">¡Felices vacaciones!</h1><div class="i2-suave">'+
          '<p>Terminó el '+np+'. Si quieres repasar algo, no dudes en pasar por <b>Iuris Lab</b>: tus ramos te esperan con tarjetas, preguntas y juegos.</p>'+
          '<button type="button" class="i2-btn2" data-i2="estudio">Ir a Iuris Lab</button></div>';
      }
      enlazar(box); return;
    }
    /* v2.13.4 · sin ramos marcados: la invitación a marcarlos va después del período, para que en vacaciones no la pida */
    if(!Object.keys(inscritos()).length){
      box.innerHTML=saludo+'<h1 class="i2-h1">Tu día en UApp</h1><div class="i2-suave"><p><b>Marca tus ramos en Horario</b> y aquí verás tu clase del día, con su sala, su hora y cuánto falta.</p>'+
        '<button type="button" class="i2-btn2" data-i2="hor">Ir a Horario</button></div>';
      enlazar(box); return;
    }
    var noche=(jor()!=="diurno");
    var clases=FERIADOS[hoy]?[]:sesionesDe(LETRA[ahora.getDay()]);
    var quedan=clases.filter(function(c){ return min(c.fin)>nm; });
    if(!quedan.length){
      var titulo=FERIADOS[hoy]?"Hoy es feriado":(!clases.length?"Hoy no tienes clases":"Tus clases de hoy terminaron");
      var p=proxima(ahora,finP);
      var txt=p ? '<p>Tu próxima clase es <b>'+esc(cuando(p))+' a las '+esc(p.c.ini)+'</b>: '+esc(p.c.ramo)+esc(enLugar(p.c))+'.</p>'
                : (finP && iso(new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate()+14))>=finP
                   ? '<p>No te quedan más clases este '+nombrePeriodo()+'.</p>' : '<p>No encontramos clases en los próximos días.</p>');
      box.innerHTML=saludo+'<h1 class="i2-h1">'+titulo+'</h1><div class="i2-suave">'+txt+'<button type="button" class="i2-btn2" data-i2="hor">Ver mi semana</button></div>';
      enlazar(box); return;
    }
    var n=clases.length;
    var titulo2=noche ? (n===1?"Esta noche tienes una clase":"Esta noche tienes "+n+" clases")
                      : (n===1?"Hoy tienes una clase":"Hoy tienes "+n+" clases");
    var card;
    if(n===1){
      var c=clases[0], a=min(c.ini), b=min(c.fin);
      var pct= nm<=a?0:(nm>=b?100:Math.round((nm-a)/(b-a)*100));
      var chips=[];
      if(c.modo) chips.push(enLinea(c)?"En línea":"Presencial");
      if(!enLinea(c) && c.sala && c.sala!=="—") chips.push("Sala "+c.sala);
      var enCurso=(pct>0&&pct<100);
      card='<section class="i2-noche" aria-label="Tu clase de '+(noche?'esta noche':'hoy')+'">'+
        '<div class="i2-top"><div><h2>'+esc(c.ramo)+'</h2><p>'+esc(tc(c.prof))+'</p></div>'+
        (c.nrc.length?'<div class="i2-nrc"><span>NRC</span><b>'+esc(c.nrc[0])+'</b></div>':'')+'</div>'+
        ((chips.length||enCurso)?'<div class="i2-chips">'+chips.map(function(x){ return "<span>"+esc(x)+"</span>"; }).join("")+(enCurso?'<span class="i2-encurso">En curso</span>':'')+'</div>':'')+
        '<div class="i2-rail" aria-hidden="true"><i style="left:0;width:'+pct+'%"></i></div>'+
        '<div class="i2-horas"><span>'+esc(c.ini)+'</span><span>'+esc(c.fin)+'</span></div>'+
        '<button type="button" class="i2-btn" data-i2="hor">Ver mi semana</button></section>';
    } else {
      var a0=min(clases[0].ini), b0=min(clases[n-1].fin), tot=Math.max(1,b0-a0);
      var filas=clases.map(function(c){
        return '<div class="i2-fila"><div class="i2-hr"><b>'+esc(c.ini)+'</b> <span>'+esc(c.fin)+'</span></div><div><h3>'+esc(c.ramo)+'</h3><p>'+
               esc([lugar(c),tc(c.prof)].filter(Boolean).join(", "))+'</p></div></div>';
      }).join("");
      var segs=clases.map(function(c){
        return '<i style="left:'+((min(c.ini)-a0)/tot*100).toFixed(1)+'%;width:'+((min(c.fin)-min(c.ini))/tot*100).toFixed(1)+'%'+(nm>=min(c.fin)?';opacity:.5':'')+'"></i>';
      }).join("");
      card='<section class="i2-noche" aria-label="Tus clases de '+(noche?'esta noche':'hoy')+'">'+filas+
        '<div class="i2-rail" aria-hidden="true">'+segs+'</div><div class="i2-horas"><span>'+esc(clases[0].ini)+'</span><span>'+esc(clases[n-1].fin)+'</span></div>'+
        '<button type="button" class="i2-btn" data-i2="hor">Ver mi semana</button></section>';
    }
    box.innerHTML=saludo+'<h1 class="i2-h1">'+titulo2+'</h1>'+card;
    enlazar(box);
  }

  function datosAvance(){
    var P=null; try{ P=window.__mallaSnap&&window.__mallaSnap(); }catch(e){}
    var A=P&&P[P.cur];
    if(!A||!A.C||!A.C.length) return null;
    var C=A.C, S=A.S||{};
    var ok=C.filter(function(c){ return S[c.id]==="ok"; }).length;
    var niveles=Math.max.apply(null,C.map(function(c){ return c.t; }));
    var pend=C.filter(function(c){ return S[c.id]!=="ok"; });
    var nivel=pend.length?Math.min.apply(null,pend.map(function(c){ return c.t; })):niveles;
    var segs="";
    for(var t=1;t<=niveles;t++){
      var del=C.filter(function(c){ return c.t===t; });
      var a=del.filter(function(c){ return S[c.id]==="ok"; }).length;
      segs+=(del.length&&a===del.length)?'<i class="ok"></i>':(a>0?'<i class="par"><b style="width:'+Math.round(a/del.length*100)+'%"></b></i>':'<i></i>');
    }
    return {ok:ok,total:C.length,niveles:niveles,nivel:nivel,pct:Math.round(ok/C.length*100),
            segs:'<span class="i2-seg" style="grid-template-columns:repeat('+niveles+',minmax(0,1fr))" aria-hidden="true">'+segs+'</span>'};
  }
  /* Inicio: tarjeta compacta al final · Avance: la pila de avance, debajo de la malla */
  function pintarAvance(){
    var d=datosAvance(), mini=document.getElementById("avanceMini"), top=document.getElementById("avanceTop");
    if(mini){
      if(!d) mini.innerHTML="";
      else if(!d.ok) mini.innerHTML='<button type="button" class="i2-avc" data-i2="malla"><span class="i2-avc-t"><b>Tu avance</b>'+
        '<span>Marca en Avance los ramos que ya aprobaste y aquí verás cuánto te falta.</span></span><span class="i2-avc-ir">Ir a Avance</span></button>';
      else mini.innerHTML='<button type="button" class="i2-avc" data-i2="malla" aria-label="Tu avance: '+d.pct+' por ciento aprobado, '+d.ok+' de '+d.total+' asignaturas. Ver malla">'+
        '<span class="i2-avc-t"><b>Tu avance</b> <span>'+d.pct+'\u00a0% aprobado, '+d.ok+' de '+d.total+' asignaturas</span></span><span class="i2-avc-ir">Ver malla</span>'+
        '<span class="av-barra" aria-hidden="true"><i style="width:'+d.pct+'%"></i></span></button>';
      enlazar(mini);
    }
    if(top){
      /* v2.13.5 · debajo de la malla: una pila que se llena a medida que avanzas */
      var faltan=d?d.total-d.ok:0;
      top.innerHTML=(d&&d.ok)?'<section class="av-res av-pila" aria-label="Tu avance en la carrera">'+
        '<div class="av-pila-cab"><b>Tu avance en la carrera</b><span>'+d.ok+' de '+d.total+' asignaturas'+(faltan?', te faltan '+faltan:'. ¡Completaste la carrera!')+'</span></div>'+
        '<div class="av-bat" role="img" aria-label="'+d.pct+' por ciento de la carrera aprobada"><span class="av-bat-cuerpo"><i style="width:'+d.pct+'%"></i></span>'+
        '<span class="av-bat-polo"></span><b class="av-bat-pct">'+d.pct+'\u00a0%</b></div></section>':"";
    }
  }

  /* Cada sección entra con un leve desplazamiento (se respeta «Menos movimiento») */
  function animarSecciones(){
    if(!window.MutationObserver) return;
    document.querySelectorAll("body section[id]").forEach(function(s){
      var antes=(s.style.display!=="none");
      new MutationObserver(function(){
        var ahora=(s.style.display!=="none");
        if(ahora&&!antes){ s.classList.remove("u2-entra"); void s.offsetWidth; s.classList.add("u2-entra"); }
        antes=ahora;
      }).observe(s,{attributes:true,attributeFilter:["style"]});
    });
    var m=document.getElementById("mural"); if(m&&m.style.display!=="none") m.classList.add("u2-entra");
  }

  function chip(){
    var c=document.getElementById("jornadaChip"); if(!c) return;
    var j=jor(); c.textContent=(j==="diurno")?"Diurno":((j==="vregular")?"V. Regular":"TECH");
    c.setAttribute("aria-label","Jornada "+c.textContent+". Cambiar jornada");
  }
  function todo(){ try{ chip(); pintarInicio(); pintarAvance(); }catch(e){ if(window.console) console.error("Inicio 2.0:",e); } listo(); }
  /* v2.8.1 · el pie se muestra recién cuando Inicio ya está dibujado: antes saltaba de arriba abajo al cargar (CLS 0,25) */
  function listo(){ try{ document.body.classList.add("i2-listo"); }catch(e){} }
  setTimeout(listo,2500);   /* por si algo falla al dibujar Inicio */

  function iniciar(){
    function cambiarJornada(){ var b=document.getElementById("jornadaChange"); if(b) b.click(); }
    var c=document.getElementById("jornadaChip"); if(c) c.addEventListener("click",cambiarJornada);
    var pj=document.getElementById("prefJornada"); if(pj) pj.addEventListener("click",cambiarJornada);
    function abrirA11y(){ var b=document.getElementById("a11yFab"); if(b) b.click(); }
    var pa=document.getElementById("prefA11y"); if(pa) pa.addEventListener("click",abrirA11y);
    var ah=document.getElementById("a11yHead"); if(ah) ah.addEventListener("click",abrirA11y);
    var jl=document.getElementById("jovLogo"); if(jl) jl.src=ICONO;
    document.querySelectorAll('.tab[data-tab="mural"],.brand2').forEach(function(t){ t.addEventListener("click",function(){ setTimeout(todo,0); }); });
    var jn=document.getElementById("jornadaBarName");
    if(jn&&window.MutationObserver) new MutationObserver(function(){ setTimeout(todo,0); }).observe(jn,{childList:true,characterData:true,subtree:true});
    document.addEventListener("visibilitychange",function(){ if(!document.hidden) todo(); });
    /* Notas: los recuadros informativos se muestran resumidos y se abren al tocarlos */
    document.addEventListener("click",function(e){ var p=(e.target&&e.target.closest)?e.target.closest("#pru .pinfo"):null; if(p&&!e.target.closest("a")) p.classList.toggle("abierto"); });
    /* Avance: el resumen se actualiza al marcar ramos */
    var ml=document.getElementById("malla"); if(ml) ml.addEventListener("click",function(){ setTimeout(pintarAvance,80); });
    document.querySelectorAll('.tab[data-tab="malla"]').forEach(function(t){ t.addEventListener("click",function(){ setTimeout(pintarAvance,0); }); });
    /* Avance: requisitos a pedido (se recuerda la elección) */
    var vr=document.getElementById("verReq"), mm=document.getElementById("malla");
    function requisitos(on){ if(mm) mm.classList.toggle("con-req",on); if(vr) vr.setAttribute("aria-checked",on?"true":"false"); }
    var pref=false; try{ pref=(localStorage.getItem("uapp_req_v1")==="1"); }catch(e){}
    requisitos(pref);
    if(vr) vr.addEventListener("click",function(){ var on=!(mm&&mm.classList.contains("con-req")); requisitos(on); try{ localStorage.setItem("uapp_req_v1",on?"1":"0"); }catch(e){} });
    /* en computador, al pasar el mouse por un ramo se ven sus requisitos */
    var yrs=document.getElementById("years");
    function titulos(){ if(!yrs) return; yrs.querySelectorAll(".tile").forEach(function(t){ var n=t.querySelector(".tname"), r=t.querySelector(".treq"); if(n) t.title=n.textContent+((r&&r.textContent)?". "+r.textContent:""); }); }
    if(yrs&&window.MutationObserver) new MutationObserver(titulos).observe(yrs,{childList:true,subtree:true});
    titulos();
    /* Teléfono: el tablero va hacia abajo; los botones de año desplazan la página y se marcan al bajar */
    function vertical(){ try{ return window.matchMedia("(max-width: 699px)").matches; }catch(e){ return false; } }
    var yn=document.getElementById("ynav");
    function nivelDelAnio(txt){ return [].slice.call(document.querySelectorAll("#years .lvl")).filter(function(l){ var e=l.querySelector(".lvl-eyebrow"); return e&&e.textContent.trim()===txt; })[0]; }
    if(yn) yn.addEventListener("click",function(e){
      var b=(e.target&&e.target.closest)?e.target.closest("button"):null; if(!b||!vertical()) return;
      var l=nivelDelAnio((b.textContent||"").trim()); if(!l) return;
      try{ l.scrollIntoView({behavior:"smooth",block:"start"}); }catch(_){ l.scrollIntoView(); }
    });
    var tic=false;
    window.addEventListener("scroll",function(){
      if(tic||!vertical()||!yn) return; tic=true;
      requestAnimationFrame(function(){
        tic=false; var m=document.getElementById("malla"); if(!m||m.style.display==="none") return;
        var lim=yn.getBoundingClientRect().bottom+8, actual=null;
        document.querySelectorAll("#years .lvl").forEach(function(l){ if(l.getBoundingClientRect().top<=lim){ var e=l.querySelector(".lvl-eyebrow"); if(e) actual=e.textContent.trim(); } });
        if(actual) [].forEach.call(yn.children,function(b){ b.classList.toggle("on",(b.textContent||"").trim()===actual); });
      });
    },{passive:true});
    animarSecciones();
    setInterval(function(){ var m=document.getElementById("mural"); if(m&&m.style.display!=="none") pintarInicio(); },60000);
    todo();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",iniciar); else setTimeout(iniciar,0);
  window.__inicio2={pintar:todo};
})();
