/* ===== Prototipo 3 jornadas: Diurno / Vespertino Regular / Vespertino TECH ===== */
(function(){
  /* --- Malla semestral (Res. 165/2022): mismo plan de 55 ramos, agrupado en 10 semestres oficiales --- */
  var SEM_OF={1:1,2:1,3:1,4:1,6:1,10:1, 5:2,7:2,8:2,9:2,11:2,12:2, 13:3,14:3,15:3,16:3,18:3,20:3,
    17:4,19:4,21:4,22:4,23:4,24:4, 25:5,26:5,27:5,29:5,31:5, 28:6,30:6,32:6,33:6,34:6,35:6,
    36:7,37:7,38:7,39:7,42:7,43:7, 40:8,41:8,44:8,45:8,46:8,47:8,48:8, 49:9,50:9,51:9,52:9,53:9,55:9, 54:10};
  var COURSES_SEM=COURSES.map(function(c){return Object.assign({},c,{t:SEM_OF[c.id]});});
  var YEARS_SEM=[{y:1,t:[1,2]},{y:2,t:[3,4]},{y:3,t:[5,6]},{y:4,t:[7,8]},{y:5,t:[9,10]}];
  var byId_SEM={};COURSES_SEM.forEach(function(c){byId_SEM[c.id]=c;});

  /* --- Malla NO AJUSTADA semestral (Plan 2017 · Res.135/2017): 58 ramos en 10 semestres nativos, ubicación EXACTA (no referencial) --- */
  var NA_SEM_OF={1:1,2:1,3:1,4:1,5:1,6:1,7:2,8:2,9:2,10:2,11:2,12:2,13:3,14:3,15:3,16:3,17:3,18:3,19:4,20:4,21:4,22:4,23:4,24:4,25:5,26:5,27:5,28:5,29:5,30:5,31:6,32:6,33:6,34:6,35:6,36:7,37:7,38:7,39:7,40:7,41:7,42:8,43:8,44:8,45:8,46:8,47:8,48:9,49:9,50:9,51:9,52:9,53:10,54:10,55:10,56:10,57:10,58:10};
  var COURSES_NASEM=COURSES_NA.map(function(c){return Object.assign({},c,{t:NA_SEM_OF[c.id]});});
  var byId_NASEM={};COURSES_NASEM.forEach(function(c){byId_NASEM[c.id]=c;});
  var KEY_SEM="malla_sem_diurno_v1", stateSEM={};
  function loadSEM(){stateSEM={};try{var s=localStorage.getItem(KEY_SEM);if(s)stateSEM=JSON.parse(s);}catch(e){}}
  function saveSEM(){try{localStorage.setItem(KEY_SEM,JSON.stringify(stateSEM));}catch(e){}}
  function preIdsSEM(c){return prerrequisitosDe(c,COURSES_SEM);}
  function isUnlockedSEM(c){return preIdsSEM(c).every(function(id){return stateSEM[id]==="ok";});}
  function statusOfSEM(c){var s=stateSEM[c.id];if(s==="ok")return"ok";if(s==="no")return"no";return isUnlockedSEM(c)?"open":"lock";}
  function cycleSEM(c){var s=statusOfSEM(c);if(s==="lock")return;if(s==="open")stateSEM[c.id]="ok";else if(s==="ok")stateSEM[c.id]="no";else delete stateSEM[c.id];saveSEM();renderSEM();}
  function preShortSEM(c){if(c.p&&c.p.upTo)return "Requiere: todo hasta "+byId_SEM[c.p.upTo].n;var pre=c.p||[];if(!pre.length)return "Sin requisitos";return "Requiere: "+pre.map(function(id){return byId_SEM[id].n;}).join(", ");}
  function yearDoneSEM(Y){return COURSES_SEM.filter(function(c){return Y.t.indexOf(c.t)>=0;}).every(function(c){return stateSEM[c.id]==="ok";});}
  function toggleYearSEM(Y){var ids=COURSES_SEM.filter(function(c){return Y.t.indexOf(c.t)>=0;}).map(function(c){return c.id;});var d=yearDoneSEM(Y);ids.forEach(function(id){if(d)delete stateSEM[id];else stateSEM[id]="ok";});saveSEM();renderSEM();}
  function renderSEM(){
    yearsEl.innerHTML="";
    YEARS_SEM.forEach(function(Y,yi){
      Y.t.forEach(function(t,ti){
        var col=document.createElement("div");
        col.className="lvl"+(ti===0&&yi>0?" ystart":"");
        var yb=ti===Y.t.length-1?'<button class="yrbtn'+(yearDoneSEM(Y)?' on':'')+'" data-y="'+Y.y+'">'+(yearDoneSEM(Y)?'↺ Quitar año':'✓ Aprobar año')+'</button>':"";
        var h='<div class="lvl-h"><div class="lvl-eyebrow">Año '+Y.y+'</div><div class="lvl-num">Semestre '+t+'</div>'+yb+'</div><div class="lvl-tiles">';
        COURSES_SEM.filter(function(c){return c.t===t;}).forEach(function(c){
          var s=statusOfSEM(c);
          var area=ADOT[c.a]||"var(--muted)";
          var lab=s==="ok"?"✓ Aprobado":s==="no"?"✗ Reprobado":s==="lock"?"🔒 Bloqueado":"○ Pendiente";
          var aSt=s==="ok"?"aprobado":s==="no"?"reprobado":s==="lock"?("bloqueado. "+preShortSEM(c)):"disponible";
          var badge=c.tag==="he"?'<span class="tbadge" aria-hidden="true">⭐</span>':c.tag==="fg"?'<span class="tbadge" aria-hidden="true">🌐</span>':c.tag==="sp"?'<span class="tbadge" aria-hidden="true">🔨</span>':c.tag==="opt"?'<span class="tbadge" aria-hidden="true">＋</span>':"";
          h+='<div class="tile '+s+'" data-id="'+c.id+'" role="button" tabindex="0" aria-label="'+c.n+', '+aSt+'"><span class="abar" style="background:'+area+'" aria-hidden="true"></span>'+badge+'<div class="tname">'+c.n+'</div><div class="tfoot"><span class="tstat">'+lab+'</span></div><div class="treq">'+preShortSEM(c)+'</div></div>';
        });
        h+='</div>';
        col.innerHTML=h;
        yearsEl.appendChild(col);
      });
    });
    yearsEl.querySelectorAll(".tile").forEach(function(el){var c=byId_SEM[+el.dataset.id];var act=function(){if(statusOfSEM(c)!=="lock")cycleSEM(c);};el.onclick=act;el.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();act();}};});
    yearsEl.querySelectorAll(".yrbtn").forEach(function(b){var Y=YEARS_SEM.find(function(y){return y.y==+b.dataset.y;});b.onclick=function(e){e.stopPropagation();toggleYearSEM(Y);};});
    var total=COURSES_SEM.length, ap=COURSES_SEM.filter(function(c){return stateSEM[c.id]==="ok";}).length, pct=Math.round(ap/total*100);
    setProgress(pct);
    var _p=document.getElementById("pct");if(_p)_p.textContent=pct+"%";
    var _s=document.getElementById("pcsub");if(_s)_s.textContent=ap+" de "+total+" ramos";
  }

  /* --- Estado/render de la malla NO AJUSTADA semestral (plan 2017) por jornada --- */
  var KEY_NASEM="malla_nasem_diurno_v1", stateNASEM={};
  function loadNASEM(){stateNASEM={};try{var s=localStorage.getItem(KEY_NASEM);if(s)stateNASEM=JSON.parse(s);}catch(e){}}
  function saveNASEM(){try{localStorage.setItem(KEY_NASEM,JSON.stringify(stateNASEM));}catch(e){}}
  function isUnlockedNASEM(c){return (c.p||[]).every(function(id){return stateNASEM[id]==="ok";});}
  function statusOfNASEM(c){var s=stateNASEM[c.id];if(s==="ok")return"ok";if(s==="no")return"no";return isUnlockedNASEM(c)?"open":"lock";}
  function cycleNASEM(c){var s=statusOfNASEM(c);if(s==="lock")return;if(s==="open")stateNASEM[c.id]="ok";else if(s==="ok")stateNASEM[c.id]="no";else delete stateNASEM[c.id];saveNASEM();renderNASEM();}
  function preShortNASEM(c){var pre=c.p||[];if(!pre.length)return "Sin requisitos";return "Requiere: "+pre.map(function(id){return byId_NASEM[id].n;}).join(", ");}
  function yearDoneNASEM(Y){return COURSES_NASEM.filter(function(c){return Y.t.indexOf(c.t)>=0;}).every(function(c){return stateNASEM[c.id]==="ok";});}
  function toggleYearNASEM(Y){var ids=COURSES_NASEM.filter(function(c){return Y.t.indexOf(c.t)>=0;}).map(function(c){return c.id;});var d=yearDoneNASEM(Y);ids.forEach(function(id){if(d)delete stateNASEM[id];else stateNASEM[id]="ok";});saveNASEM();renderNASEM();}
  function renderNASEM(){
    yearsEl.innerHTML="";
    YEARS_SEM.forEach(function(Y,yi){
      Y.t.forEach(function(t,ti){
        var col=document.createElement("div");
        col.className="lvl"+(ti===0&&yi>0?" ystart":"");
        var yb=ti===Y.t.length-1?'<button class="yrbtn'+(yearDoneNASEM(Y)?' on':'')+'" data-y="'+Y.y+'">'+(yearDoneNASEM(Y)?'↺ Quitar año':'✓ Aprobar año')+'</button>':"";
        var h='<div class="lvl-h"><div class="lvl-eyebrow">Año '+Y.y+'</div><div class="lvl-num">Semestre '+t+'</div>'+yb+'</div><div class="lvl-tiles">';
        COURSES_NASEM.filter(function(c){return c.t===t;}).forEach(function(c){
          var s=statusOfNASEM(c);
          var area=ADOT[c.a]||"var(--muted)";
          var lab=s==="ok"?"✓ Aprobado":s==="no"?"✗ Reprobado":s==="lock"?"🔒 Bloqueado":"○ Pendiente";
          var aSt=s==="ok"?"aprobado":s==="no"?"reprobado":s==="lock"?("bloqueado. "+preShortNASEM(c)):"disponible";
          var badge=c.tag==="he"?'<span class="tbadge" aria-hidden="true">⭐</span>':c.tag==="fg"?'<span class="tbadge" aria-hidden="true">🌐</span>':c.tag==="sp"?'<span class="tbadge" aria-hidden="true">🔨</span>':c.tag==="opt"?'<span class="tbadge" aria-hidden="true">＋</span>':"";
          h+='<div class="tile '+s+'" data-id="'+c.id+'" role="button" tabindex="0" aria-label="'+c.n+', '+aSt+'"><span class="abar" style="background:'+area+'" aria-hidden="true"></span>'+badge+'<div class="tname">'+c.n+'</div><div class="tfoot"><span class="tstat">'+lab+'</span></div><div class="treq">'+preShortNASEM(c)+'</div></div>';
        });
        h+='</div>';
        col.innerHTML=h;
        yearsEl.appendChild(col);
      });
    });
    yearsEl.querySelectorAll(".tile").forEach(function(el){var c=byId_NASEM[+el.dataset.id];var act=function(){if(statusOfNASEM(c)!=="lock")cycleNASEM(c);};el.onclick=act;el.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();act();}};});
    yearsEl.querySelectorAll(".yrbtn").forEach(function(b){var Y=YEARS_SEM.find(function(y){return y.y==+b.dataset.y;});b.onclick=function(e){e.stopPropagation();toggleYearNASEM(Y);};});
    var total=COURSES_NASEM.length, ap=COURSES_NASEM.filter(function(c){return stateNASEM[c.id]==="ok";}).length, pct=Math.round(ap/total*100);
    setProgress(pct);
    var _p=document.getElementById("pct");if(_p)_p.textContent=pct+"%";
    var _s=document.getElementById("pcsub");if(_s)_s.textContent=ap+" de "+total+" ramos";
  }

  /* --- Selector de malla (ajustada/no ajustada) para Diurno y V.Regular --- */
  var curMallaSem="ajustada"; /* por jornada */
  /* Instantánea de la malla activa para los documentos imprimibles */
  function expSnapSem(){
    window.__mallaSnap=function(){return {reg:"sem",pref:"S",
      cur:(curMallaSem==="noajustada")?"na":"aj",
      aj:{C:COURSES_SEM,S:stateSEM,U:isUnlockedSEM},
      na:{C:COURSES_NASEM,S:stateNASEM,U:isUnlockedNASEM},
      guardar:function(){try{saveSEM();}catch(e){}try{saveNASEM();}catch(e){}try{ if(curMallaSem==="noajustada") renderNASEM(); else renderSEM(); }catch(e){}},
      plan:(curMallaSem==="noajustada")?"Plan No Ajustado (Res. 135/2017)":"Plan Ajustado (Res. 165/2022)"};};
  }
  function keyMallaSem(j){return "malla_sel_"+j+"_v1";}
  function showMallaSem(j,sel){
    curMallaSem=(sel==="noajustada")?"noajustada":"ajustada";
    try{localStorage.setItem(keyMallaSem(j),curMallaSem);}catch(e){}
    var nm=names[j];
    var tgl=document.getElementById("mallaToggle");
    if(tgl){
      tgl.style.display="";
      tgl.textContent=curMallaSem==="noajustada"?"← Volver a la malla vigente (2023)":"Ver malla no ajustada (2017)";
      tgl.classList.toggle("na",curMallaSem==="noajustada");
    }
    var note=document.getElementById("mallaNote");
    if(note){
      note.style.display="";
      if(curMallaSem==="noajustada"){
        KEY_NASEM="malla_nasem_"+j+"_v1"; loadNASEM(); expSnapSem();
        note.innerHTML="<b>"+nm+" · Malla no ajustada · Plan 2017 (Res. 135/2017), régimen semestral.</b> Solo para estudiantes de ese plan. Ubicación por semestre y prerrequisitos <b>oficiales exactos</b>.";
        renderNASEM();
      }else{
        KEY_SEM="malla_sem_"+j+"_v1"; loadSEM(); expSnapSem();
        note.innerHTML="<b>"+nm+" · Plan vigente (Res. 165/2022), régimen semestral.</b> Los prerrequisitos son los oficiales del plan.";
        renderSEM();
      }
    }
  }

  /* --- PLANIFICADOR SEMESTRAL (Diurno / V.Regular) · Res. 009/2024 art. 17 y 19 --- */
  /* Ancla real de niveles = nivel del ramo más atrasado sin aprobar en la malla del alumno.
     Devuelve {anchor, hasAvance} para que Horarios valide el tope de 3 niveles con la misma regla que el planificador. */
  /* ================= SIMULADOR DE NOTAS ================= */
  /* Esquema de un ramo según su plan y ponderaciones. Devuelve {nombre,comp:[{lab,pct}],req,nf,esp,pend} */
  /* Registro de ponderación efectivo según la jornada.
     TECH (trimestral) usa su propia tabla de la hoja PORCENTAJES:
       · Asignaturas de departamento (1er año): 35 / 35 + parcial 30
       · Asignaturas regulares (2º año en adelante): 45 / 45 + parcial 10
     Las asignaturas especiales conservan su esquema propio. */
  function ponRec(cid,plan){
    var tabla=(plan==="na")?PON_NA:PON_AJ;
    var p=tabla[String(cid)];
    if(!p)return null;
    if(curJornada!=="tech")return p;
    if(p.esp||p.pend)return p;
    return /^Departamento/.test(p.n)
      ? {n:"Departamento TECH",ev:[35,35],p:30}
      : {n:"Regular TECH",ev:[45,45],p:10};
  }
  function esquemaDe(cid,plan){
    var p=ponRec(cid,plan);
    if(!p)return null;
    if(p.pend)return {nombre:p.n,pend:true};
    var comp=[];
    (p.ev||[]).forEach(function(pct,i){comp.push({lab:(i+1)+"ª evaluación",pct:pct});});
    if(p.p!=null)comp.push({lab:"Parcial (acumulativa)",pct:p.p});
    return {nombre:p.n,comp:comp,req:(p.req!=null?p.req:null),nf:p.nf||null,esp:!!p.esp};
  }
  /* Almacenamiento local de notas por jornada */
  function notasKey(){return "notas_"+(curJornada||"tech")+"_v1";}
  function loadNotas(){try{return JSON.parse(localStorage.getItem(notasKey()))||{};}catch(e){return {};}}
  function saveNotas(o){try{localStorage.setItem(notasKey(),JSON.stringify(o));}catch(e){}}
  /* Notas en escala 10 a 70 (10=1,0 · 70=7,0). Devuelve el valor 10-70 o null. */
  function parseNota(v){
    if(v==null)return null;
    v=String(v).trim().replace(",",".");
    if(v==="")return null;
    var n=parseFloat(v);
    if(isNaN(n))return null;
    return n; // se valida rango aparte (badG)
  }
  function badNota(v){var n=parseNota(v);return n!=null&&(n<10||n>70);}
  function to7(x){return (x/10).toFixed(1).replace(".",",");}  // 55 -> "5,5"
  /* Cálculo con notas 10-70. Devuelve promedio en escala 10-70 con lo ingresado y cuánto % falta. */
  function calcRamo(esq,notas){
    var suma=0,pctUsado=0,ultima=null,idxUlt=esq.comp.length-1,bad=false;
    esq.comp.forEach(function(c,i){
      if(badNota(notas[i]))bad=true;
      var nt=parseNota(notas[i]);
      if(nt!=null&&nt>=10&&nt<=70){suma+=nt*c.pct;pctUsado+=c.pct;if(i===idxUlt)ultima=nt;}
    });
    var promParcial=pctUsado>0?(suma/pctUsado):null;   // promedio 10-70 con lo ingresado
    var promTotal=(pctUsado>0)?(suma/100):null;         // sobre el 100%
    var faltaPct=100-pctUsado;
    return {suma:suma,pctUsado:pctUsado,faltaPct:faltaPct,promParcial:promParcial,promTotal:promTotal,completo:(pctUsado>=99.9),ultima:ultima,bad:bad};
  }
  /* Situación final (solo cuando el 100% está ingresado). prom en escala 10-70. */
  function situacion(esq,r,notas){
    var prom=r.promTotal;
    if(esq.esp){
      var reqIdx=(esq.req!=null)?esq.req:(esq.comp.length-1);
      var notaReq=parseNota(notas[reqIdx]);
      if(notaReq!=null && notaReq<40)return {cls:"vr",emoji:"🔁",txt:"A reintentar",detail:"La nota final ("+to7(notaReq)+") debe ser ≥ 4,0. "+(esq.nf||"")};
      if(prom>=40 && notaReq!=null && notaReq>=40)return {cls:"vg",emoji:"✅",txt:"Aprobado",detail:"Promedio "+to7(prom)+" y nota final ≥ 4,0 ✓"};
      if(prom<40)return {cls:"vr",emoji:"🔁",txt:"A reintentar",detail:"Promedio "+to7(prom)+", bajo 4,0."};
      return {cls:"vg",emoji:"✅",txt:"Aprobado",detail:"Promedio "+to7(prom)};
    }
    var a=Math.round(prom);
    if(a>=60)return {cls:"vg",emoji:"🏆",txt:"Excelencia jurídica",detail:"Alegato impecable. Esta nota habla por sí sola."};
    if(a>=50)return {cls:"vg",emoji:"⚖️",txt:"Argumentos firmes",detail:"Buen resultado. Un paso seguro hacia la toga."};
    if(a>=40)return {cls:"vg",emoji:"✅",txt:"Primer fallo a favor",detail:"Aprobado. Hay margen para crecer, pero el ramo ya es tuyo."};
    if(a>=35)return {cls:"vy",emoji:"📝",txt:"Segunda instancia",detail:"Con derecho a examen: entre 3,5 y 3,9. Llega listo a defender tu nota."};
    return {cls:"vr",emoji:"🔁",txt:"A reintentar",detail:"Bajo 3,5. No es el final, es un nuevo juicio."};
  }
  function fmtN(n){return (Math.round(n*100)/100).toFixed(2).replace(".",",");}
  /* Coordenadas de la aguja del reloj para un valor 1,0-7,0 (recibe escala 10-70) */
  function needlePos(v70){
    var v=v70/10; var f=Math.max(0,Math.min(1,(v-1)/6)); var a=Math.PI*(1-f); var r=68;
    return {x:(100+r*Math.cos(a)).toFixed(1),y:(100-r*Math.sin(a)).toFixed(1)};
  }

  /* Construye una tarjeta de calculadora con reloj y mensaje */
  function cardCalc(cid,plan,nombreRamo,notasStore,storeId,secTxt){
    var esq=esquemaDe(cid,plan);
    if(!esq)return "";
    if(esq.pend)return '<div class="card ccalc"><div class="cchead"><b>'+(nombreRamo||esq.nombre)+'</b></div><div class="ccpend">Esquema por confirmar con la Carrera.</div></div>';
    var notas=notasStore[storeId]||[];
    var rows=esq.comp.map(function(c,i){
      var val=(notas[i]!=null)?notas[i]:"";
      var bad=badNota(val);
      return '<div class="ccrow"><span class="cclab">'+c.lab+'</span><span class="ccpct">'+c.pct+'%</span>'+
        '<input class="ccinput'+(bad?' ccbad':'')+'" type="text" inputmode="numeric" maxlength="5" data-store="'+storeId+'" data-i="'+i+'" value="'+escHtml(val)+'" placeholder="10–70" aria-label="Nota '+c.lab+'"></div>';
    }).join("");
    var badge=esq.esp?'<span class="ccesp">Especial</span>':'';
    var reqTxt=(esq.esp&&(esq.req!=null||esq.nf))?'<div class="ccreq">⚠️ La nota final debe ser ≥ 4,0'+(esq.nf?' · '+esq.nf:'')+'</div>':'';
    return '<div class="card ccalc" data-card="'+storeId+'" data-plan="'+plan+'">'+
      '<div class="cchead"><b>'+(nombreRamo||esq.nombre)+'</b>'+badge+(secTxt?'<span class="ccsec">'+secTxt+'</span>':'')+'</div>'+
      '<div class="ccscheme">'+esq.nombre+(esq.esp?'':' · '+esq.comp.map(function(c){return c.pct+'%';}).join(' / '))+'</div>'+
      rows+reqTxt+
      '<div class="ccresult" data-store="'+storeId+'">'+resultHTML(esq,notas)+'</div>'+
      '</div>';
  }
  /* Bloque de resultado: reloj + número + mensaje. Se regenera al escribir. */
  function resultHTML(esq,notas){
    var r=calcRamo(esq,notas);
    var np=needlePos(0);
    var big="—",vt="",vd="Ingresa tus notas (10–70) para calcular.",vcls="";
    if(r.bad){
      vd="Las notas van de <b>10 a 70</b> (10 = 1,0 · 55 = 5,5 · 70 = 7,0). Corrige los valores en rojo.";vt="⚠️ Nota fuera de rango";vcls="vr";
    }else if(r.pctUsado>0){
      var mostrar=r.completo?r.promTotal:r.promParcial;
      np=needlePos(Math.round(mostrar));
      big=to7(Math.round(mostrar))+(r.completo?"":" *");
      if(!r.completo){
        // promedio parcial: cuánto necesita en lo que falta
        var need=function(tg){var v=(tg*100-r.suma)/r.faltaPct;return v<=10?"cualquier nota":(v>70?"más de 7,0 (no alcanza)":to7(Math.ceil(v)));};
        vt="🧮 Promedio parcial";vcls="";
        vd="Llevas <b>"+to7(Math.round(r.promParcial))+"</b> con lo ingresado. En el <b>"+r.faltaPct+"%</b> que falta necesitas <b>"+need(40)+"</b> para aprobar"+(esq.esp?"":" y <b>"+need(35)+"</b> para ir a examen")+".";
      }else{
        var sit=situacion(esq,r,notas);
        vt=sit.emoji+" "+sit.txt;vcls=sit.cls;vd=sit.detail;
      }
    }
    return '<div class="gaugewrap"><svg class="gauge" viewBox="0 0 200 118" aria-hidden="true">'+
      '<path class="gz gz-r" d="M20,100 A80,80 0 0 1 79.3,22.7"/>'+
      '<path class="gz gz-a" d="M79.3,22.7 A80,80 0 0 1 100,20"/>'+
      '<path class="gz gz-g" d="M100,20 A80,80 0 0 1 180,100"/>'+
      '<line class="needle" x1="100" y1="100" x2="'+np.x+'" y2="'+np.y+'"/>'+
      '<circle class="hub" cx="100" cy="100" r="6"/>'+
      '<text class="gtick" x="16" y="114">1,0</text>'+
      '<text class="gtick" x="100" y="13" text-anchor="middle">4,0</text>'+
      '<text class="gtick" x="184" y="114" text-anchor="end">7,0</text></svg>'+
      '<div class="big '+vcls+'">'+big+'</div></div>'+
      '<div class="vt '+vcls+'">'+vt+'</div><div class="vd">'+vd+'</div>';
  }

  /* Vista principal: tarjetas de los ramos inscritos */
  window.__renderCalc=function(){
    var host=document.getElementById("calcCards");if(!host)return;
    var notas=loadNotas();
    var ids=Object.keys(insc);
    if(!ids.length){
      host.innerHTML='<div class="ccempty">Aún no marcaste ramos en <b>Horario</b>. Ve a Horario, piquea tus ramos del trimestre y volverán aquí como calculadoras listas para usar.<br><br>También puedes abrir <b>Todas las calculadoras</b> para explorar cualquier esquema.</div>';
      return;
    }
    var esTech=(curJornada==="tech");
    var plan=((esTech?curMalla:curMallaSem)==="noajustada")?"na":"aj";
    var byIdMap={};(esTech?(plan==="na"?COURSES_NA:COURSES):(plan==="na"?COURSES_NASEM:COURSES_SEM)).forEach(function(c){byIdMap[c.id]=c;});
    var html=ids.map(function(id){
      var key=insc[id];
      var pl=esTech?plan:((String(key).indexOf("na_")===0)?"na":"aj");
      var nm=(byIdMap[id]&&byIdMap[id].n)||"";
      var secTxt="";
      if(esTech){var mt=/s(\d+)$/.exec(key||"");if(mt)secTxt="Sección "+mt[1];}
      else{var m=/_sec(.+?)(?:_alt)?$/.exec(key||"");if(m)secTxt="Sección "+m[1].replace(/_/g,"-");}
      return cardCalc(id,pl,nm,notas,"r"+id,secTxt);
    }).join("");
    host.innerHTML=html;
    bindCalcInputs(host);
  };
  function bindCalcInputs(host){
    host.querySelectorAll(".ccinput").forEach(function(inp){
      inp.oninput=function(){
        var notas=loadNotas();
        var sid=inp.dataset.store,i=+inp.dataset.i;
        if(!notas[sid])notas[sid]=[];
        notas[sid][i]=inp.value;
        saveNotas(notas);
        updateCardResult(inp.closest(".card"),sid);
        if(inp.value!==""&&!isNaN(parseFloat(inp.value)))marcaCalculo(sid);
      };
    });
  }
  /* Actualiza reloj + mensaje de una tarjeta sin tocar los inputs (preserva foco) */
  var _calcTimer=null, _calcVistos={};
  function marcaCalculo(sid){
    if(_calcVistos[sid]) return;         /* ya se contó este ramo en esta sesión */
    clearTimeout(_calcTimer);
    _calcTimer=setTimeout(function(){
      if(_calcVistos[sid])return;
      _calcVistos[sid]=true;
      if(typeof logInteraccion==="function")logInteraccion("simulador","calcular nota");
    },1200);                              /* espera a que deje de escribir */
  }
  function updateCardResult(card,sid){
    if(!card)return;
    var cid=sid.replace(/^[ra]/,"");
    var plan=(insc[cid]&&String(insc[cid]).indexOf("na_")===0)?"na":(card.dataset.plan||"aj");
    var esq=esquemaDe(cid,plan);
    if(!esq||esq.pend)return;
    var notas=loadNotas()[sid]||[];
    var res=card.querySelector(".ccresult");
    if(res)res.innerHTML=resultHTML(esq,notas);
    // marcar inputs fuera de rango
    card.querySelectorAll(".ccinput").forEach(function(inp){
      inp.classList.toggle("ccbad",badNota(inp.value));
    });
  }

  /* Todas las calculadoras: una calculadora por CONFIGURACIÓN única (no por ramo) */
  window.__renderAllCalc=function(){
    var host=document.getElementById("allCalcList");if(!host)return;
    var notas=loadNotas();
    var plan=((curJornada==="tech"?curMalla:curMallaSem)==="noajustada")?"na":"aj";
    var tabla=(plan==="na")?PON_NA:PON_AJ;
    var Tmap=(plan==="na")?NA_SEM_OF:SEM_OF;
    function firma(p){return JSON.stringify([p.n,p.ev,p.p,p.req,p.nf]);}
    var vistas={}, primero=[], superior=[], especiales=[];
    Object.keys(tabla).forEach(function(cid){
      var p=ponRec(cid,plan);if(!p||p.pend)return;
      var f=firma(p);
      if(vistas[f])return;
      vistas[f]=true;
      if(p.esp){especiales.push({cid:cid,p:p});return;}
      var niv=(Tmap&&Tmap[cid])||1;
      (niv<=2?primero:superior).push({cid:cid,p:p});
    });
    var byPct=function(a,b){return a.p.n.localeCompare(b.p.n);};
    primero.sort(byPct);superior.sort(byPct);
    function grupo(title,arr,usarNombreRamo){
      if(!arr.length)return "";
      return '<div class="acgrp serif">'+title+'</div>'+arr.map(function(x){
        return cardCalc(x.cid,plan,usarNombreRamo?x.p.n:x.p.n,notas,"a"+x.cid,"");
      }).join("");
    }
    host.innerHTML=grupo("Asignaturas de primer año",primero,false)+
                   grupo("Asignaturas de segundo año en adelante",superior,false)+
                   grupo("Asignaturas con ponderación especial",especiales,false);
    bindCalcInputs(host);
  };

  window.__anchorAvance=function(){
    if(!curJornada||curJornada==="tech")return {anchor:null,hasAvance:false};
    var na=(curMallaSem==="noajustada");
    var list=na?COURSES_NASEM:COURSES_SEM;
    var st=na?stateNASEM:stateSEM;
    var marcados=0,pendMin=99;
    list.forEach(function(c){
      var s=st[c.id];
      if(s==="ok"||s==="no")marcados++;
      if(s!=="ok"){ if(c.t<pendMin)pendMin=c.t; }
    });
    if(marcados===0)return {anchor:null,hasAvance:false};
    return {anchor:(pendMin===99?1:pendMin),hasAvance:true};
  };

  window.__planSem=function(){
    if(!curJornada||curJornada==="tech")return false;
    var out=document.getElementById("planOut"); if(!out)return true;
    var na=(curMallaSem==="noajustada");
    var list=na?COURSES_NASEM:COURSES_SEM;
    var st=na?stateNASEM:stateSEM;
    var by=na?byId_NASEM:byId_SEM;
    var CR=na?CR_NOAJUST:CR_AJUSTADA;
    var unlocked=na?isUnlockedNASEM:isUnlockedSEM;
    var maxDif=2, capBase=30, maxR=8;
    var hasHor=(curJornada==="diurno");

    var pend=list.filter(function(c){return st[c.id]!=="ok";});
    var anchor=pend.length?Math.min.apply(null,pend.map(function(c){return c.t;})):1;
    var apCount=list.length-pend.length;
    var isSemn=function(c){return /^Seminario/i.test(c.n);};
    var isMand=function(c){return st[c.id]==="no"||c.t===anchor;};

    /* Oferta del período desde el horario oficial (solo secciones del plan del alumno) */
    var offById={}, altOnly={};
    if(hasHor){
      Object.keys(HOR_DIURNO).forEach(function(k){
        var blk=HOR_DIURNO[k];
        if(blk.plan!==(na?"na":"aj"))return;
        var g={};
        blk.s.forEach(function(se){var id=se[6];if(id==null)return;(g[id]=g[id]||[]).push(se);});
        Object.keys(g).forEach(function(idS){
          var id=+idS, c=by[id]; if(!c)return;
          if(blk.alt && !(st[id]==="no" || (c.t===anchor && st[id]!=="ok"))){ altOnly[id]=1; return; }
          (offById[id]=offById[id]||[]).push({label:blk.l,alt:!!blk.alt,sessions:g[idS],key:k,idB:id});
        });
      });
    }

    var _pm=function(t){var p=String(t).split(":");return (+p[0])*60+(+p[1]);};
    var idxOf=function(t){for(var i=0;i<BL_DIURNO.length;i++)if(_pm(BL_DIURNO[i][0])===_pm(t))return i;return -1;};
    var endOf=function(t){var e=-1;BL_DIURNO.forEach(function(b,i){if(_pm(b[0])<_pm(t))e=i;});return e;};
    var cellsOf=function(ss){var cs=[];ss.forEach(function(se){var a=idxOf(se[1]);var b=endOf(se[2]);if(a<0)return;if(b<a)b=a;for(var i=a;i<=b;i++)cs.push(se[0]+i);});return cs;};

    /* Candidatos: pendientes, con prerrequisitos cumplidos, dentro de 3 niveles, no Seminario */
    var elig=pend.filter(function(c){return unlocked(c)&&(c.t-anchor)<=maxDif&&!isSemn(c);});
    /* menos opciones de sección primero: evita que un ramo flexible le quite el único bloque a otro */
    elig.sort(function(a,b){var ma=isMand(a)?0:1,mb=isMand(b)?0:1;var oa=(offById[a.id]||[]).length,ob=(offById[b.id]||[]).length;return ma-mb||a.t-b.t||oa-ob||a.id-b.id;});

    var chosen=[],occ={},crSum=0,confl=[],noCap=[];
    if(hasHor){
      elig.forEach(function(c){
        if(!offById[c.id])return;
        if(chosen.length>=maxR)return;
        var mand=isMand(c);
        if(!mand && crSum+(CR[c.id]||0)>capBase){noCap.push(c);return;}
        var placed=false;
        for(var i=0;i<offById[c.id].length;i++){
          var o=offById[c.id][i], cs=cellsOf(o.sessions), clash=false;
          for(var j2=0;j2<cs.length;j2++){if(occ[cs[j2]]){clash=true;break;}}
          if(clash)continue;
          cs.forEach(function(x){occ[x]=1;});
          chosen.push({c:c,o:o,mand:mand}); crSum+=CR[c.id]||0; placed=true; break;
        }
        if(!placed)confl.push(c);
      });
    }else{
      elig.forEach(function(c){
        if(chosen.length>=maxR)return;
        var mand=isMand(c);
        if(!mand && crSum+(CR[c.id]||0)>capBase){noCap.push(c);return;}
        chosen.push({c:c,o:null,mand:mand}); crSum+=CR[c.id]||0;
      });
    }
    var chosenIds={};chosen.forEach(function(x){chosenIds[x.c.id]=1;});

    /* No ofertados este período (dentro de niveles y desbloqueados) */
    var noOfer=hasHor?elig.filter(function(c){return !offById[c.id]&&!chosenIds[c.id];}):[];
    noOfer.sort(function(a,b){var ma=isMand(a)?0:1,mb=isMand(b)?0:1;return ma-mb||a.t-b.t;});

    /* Excluidos con razón (solo entre los ofertados, como referencia útil) */
    var excl=[];
    if(hasHor){
      Object.keys(offById).forEach(function(idS){
        var id=+idS,c=by[id]; if(!c)return;
        if(st[id]==="ok"||chosenIds[id]||isSemn(c))return;
        var r;
        if(!unlocked(c))r="faltan prerrequisitos";
        else if(c.t-anchor>maxDif)r="supera el tope de 3 niveles (art. 17)";
        else if(confl.indexOf(c)>=0)r="choca de horario con un ramo prioritario";
        else if(noCap.indexOf(c)>=0)r="excedería el máximo de 30 SCT del período";
        else r="quedó fuera por el máximo de ramos";
        excl.push({c:c,r:r});
      });
    }else{
      noCap.forEach(function(c){excl.push({c:c,r:"excedería el máximo de 30 SCT del período"});});
    }
    excl.sort(function(a,b){return a.c.t-b.c.t;});

    /* Render */
    /* v2.15 · lo que pide una acción queda a la vista, arriba; lo que solo explica va plegado al final */
    var warn=(crSum>capBase)?'<p class="u-aviso">Los ramos obligatorios superan el máximo de <b>30 SCT</b> del período: debes regularizar con la Dirección de Carrera, porque inscribir sobre 30 créditos requiere autorización.</p>':'';
    var h=(apCount===0?'<p class="u-aviso">Aún no marcas ramos aprobados. Hazlo en <b>Avance Curricular</b> para una propuesta real.</p>':'')+warn;
    if(!hasHor)h+='<p class="u-aviso">Los horarios de esta jornada aún no están publicados: la propuesta considera malla, prerrequisitos y créditos, sin verificar choques de horario.</p>';
    var semC=list.filter(function(c){return isSemn(c)&&st[c.id]!=="ok";})[0];
    var semNota=(semC&&hasHor&&offById[semC.id])?'<p class="u-nota">El <b>'+semC.n+'</b> (Seminario de Tesis) lo inscribe la Carrera mediante un formulario habilitado para ese efecto: no lo eliges tú.</p>':'';
    if(chosen.length){
      h+='<div class="hgrp serif">Ramos propuestos ('+chosen.length+')<span class="u-dato">'+crSum+' SCT</span></div>';
      if(hasHor) h+='<div class="pusar"><button type="button" class="pusar-btn" id="usarProp">Usar esta propuesta en Mi horario</button><div class="pusar-t">Marca en Horario las '+chosen.length+' secciones propuestas.</div></div>';
      chosen.forEach(function(x){
        var c=x.c,o=x.o;
        var mand=(st[c.id]==="no"||c.t===anchor);
        var nsec=(offById[c.id]||[]).length;
        /* semáforo: rojo=obligatorio · azul=única sección · verde=varias secciones */
        var tone=mand?"pc-red":(nsec>=2?"pc-green":"pc-blue");
        var rep=(st[c.id]==="no")?' <span class="pflag">Repite · obligatorio</span>':(c.t===anchor?' <span class="pflag2">Nivel obligatorio</span>':'');
        var meta='Semestre '+c.t+' · '+(CR[c.id]||0)+' SCT'+(nsec>=2?' · '+nsec+' secciones':(nsec===1?' · única sección':''));
        var horas='Horario por publicar';
        var altSecc='';
        if(o){
          var parts=o.label.split(" · ");
          var secTxt=parts.slice(2).join(" · ");
          horas=o.sessions.map(function(se){return DIAS[se[0]].slice(0,3)+' '+se[1]+'–'+se[2];}).join(" · ");
          var sala=o.sessions[0][4],profe=o.sessions[0][5];
          if(sala&&sala!=="—")horas+=" · "+sala;
          if(profe&&profe!=="—")horas+=" · "+profe;
          /* si hay más secciones, listarlas como alternativas */
          if(nsec>=2){
            var others=offById[c.id].filter(function(oo){return oo!==o;});
            var od=others.map(function(oo){
              var sec=oo.label.split(" · ").slice(2).join(" · ");
              var dias=oo.sessions.map(function(se){return DIAS[se[0]].slice(0,3)+' '+se[1];}).join("/");
              return sec+' ('+dias+')';
            });
            if(od.length)altSecc='<div class="palt">También: '+od.join(" · ")+'</div>';
          }
        }
        h+='<div class="pcard '+tone+'"><div class="pn">'+c.n+rep+'</div><div class="pm">'+meta+'</div>'+
           '<div class="popt popt-on">'+(o?'<div class="pm">'+secTxt+' <span class="pflag3">Propuesta</span></div>':'')+'<div class="pt">'+horas+'</div>'+altSecc+'</div></div>';
      });
      h+=semNota;
      if(hasHor)h+='<div class="hgrp serif">Horario propuesto</div>'+buildTable([].concat.apply([],chosen.filter(function(x){return x.o;}).map(function(x){return x.o.sessions;})));
    }else{
      h+='<div class="u-vacio">'+(apCount===0
        ? '<b>No hay ramos para proponer con las reglas actuales'+(hasHor?' y la oferta de este período':'')+'.</b><span>Marca tu avance en <b>Avance Curricular</b>.</span>'
        : '<b>No hay ramos para proponer con tu avance'+(hasHor?' y la oferta de este período':'')+'.</b>'+
          (hasHor?'<span>Revisa «Todos los horarios» en Horario o consulta en la Dirección de Carrera.</span>':''))+'</div>'+semNota;
    }
    if(noOfer.length){
      h+='<details class="u-plegable" open><summary>Pendientes sin oferta este período <span class="u-cuenta">'+noOfer.length+'</span></summary><ul class="u-lista">';
      noOfer.forEach(function(c){
        var flag=isMand(c)?' <span class="pflag">'+(st[c.id]==="no"?'Reprobado':'Nivel más bajo')+'</span>':'';
        var extra=altOnly[c.id]?'se dicta solo en sección alterna (para quienes lo reprobaron o lo deben del nivel más bajo)':'no aparece en el horario publicado; se inscribe cuando se dicte (art. 19)';
        h+='<li class="pexc"><b>'+c.n+flag+'</b><span>Semestre '+c.t+' · '+extra+'</span></li>';
      });
      h+='</ul></details>';
    }
    if(excl.length){h+='<details class="u-plegable"><summary>No incluidos <span class="u-cuenta">'+excl.length+'</span></summary><ul class="u-lista">';excl.forEach(function(x){h+='<li class="pexc"><b>'+x.c.n+'</b><span>Semestre '+x.c.t+' · '+x.r+'</span></li>';});h+='</ul></details>';}
    h+='<details class="u-plegable"><summary>Cómo se arma esta propuesta</summary>';
    h+='<div class="pinfo">Propuesta según tu malla <b>'+(na?"no ajustada (Res. 135/2017)":"vigente (Res. 165/2022)")+'</b> y tu avance marcado en Avance Curricular.</div>';
    h+='<div class="presum">Tu nivel más bajo pendiente es <b>semestre '+anchor+'</b>. El reglamento (Res. 009/2024, art. 17) permite cursar asignaturas de hasta <b>3 niveles consecutivos</b> desde ahí —hasta <b>semestre '+Math.min(anchor+maxDif,10)+'</b>—, inscribiendo <b>primero</b> las reprobadas y pendientes del nivel más bajo (las reprobadas son de inscripción obligatoria cuando se dictan). El máximo del período es <b>30 SCT</b>, sujeto a autorización de la Dirección de Carrera. Esta propuesta suma <b>'+crSum+' SCT</b>.</div>';
    if(hasHor)h+='<div class="pinfo">Coincidencias de horario: en tu jornada no se autorizan. El planificador nunca propone ramos que choquen.</div>';
    h+='</details>';
    out.innerHTML=h;
    var _ub=document.getElementById("usarProp");
    if(_ub) _ub.onclick=function(){ if(window.__usarPropuesta) window.__usarPropuesta(chosen.filter(function(x){return x.o&&x.o.key;}).map(function(x){ return {id:x.o.idB, key:x.o.key, n:x.c.n}; })); };
    return true;
  };

  /* --- Selector y rotulado de jornada --- */
  var KEYJ="jornada3_v1";
  var names={tech:"Jornada Vespertina TECH",vregular:"Jornada Vespertina Regular",diurno:"Jornada Diurna"};
  var curJornada=null; window.__jornada=curJornada;
  function getJ(){try{var v=localStorage.getItem(KEYJ);return names[v]?v:null;}catch(e){return null;}}
  function setJ(j){try{if(names[j])localStorage.setItem(KEYJ,j);}catch(e){}}
  function show(){var o=document.getElementById("jornadaOverlay");if(o){o.classList.toggle("jov-cambio",!!getJ());o.style.display="flex";}}/* v2.11 · con jornada ya elegida, la ventana solo pregunta la jornada (sin la bienvenida) */
  function hide(){var o=document.getElementById("jornadaOverlay");if(o)o.style.display="none";}

  /* --- Placeholder "pendiente de publicar" en secciones aún sin datos de la jornada --- */
  function pendIdsFor(j){
    if(j==="tech")return [];
    if(j==="diurno")return [];            /* Diurno: horarios y pruebas publicados */
    return [];                            /* V.Regular: horarios y pruebas publicados */
  }
  function setPend(j,nm){
    var ids=pendIdsFor(j);
    ["hor","pru"].forEach(function(id){
      var sec=document.getElementById(id); if(!sec)return;
      var wrap=sec.querySelector(".wrap"); if(!wrap)return;
      var on=ids.indexOf(id)>=0;
      var card=wrap.querySelector(".pendCard");
      if(on){
        if(!card){
          card=document.createElement("div");card.className="pendCard";
          card.innerHTML='<div class="pi">📌</div><div class="pt">Información pendiente de publicar</div><div class="pd"></div>';
          var mh=wrap.querySelector(".mh");
          if(mh&&mh.nextSibling)wrap.insertBefore(card,mh.nextSibling);else wrap.appendChild(card);
        }
        card.querySelector(".pd").innerHTML="El contenido de esta sección para la <b>"+nm+"</b> aún no ha sido publicado. Se cargará próximamente.";
        sec.classList.add("pend-on");
      }else{
        if(card)card.remove();
        sec.classList.remove("pend-on");
      }
    });
  }

  /* Centra el grupo de pestañas marcando la primera y la última VISIBLE.
     Los márgenes automáticos reparten el espacio sobrante a ambos lados y,
     cuando las pestañas no caben, se anulan solos y la barra se desplaza. */
  function centrarTabs(){
    var tb=document.querySelector(".tabbar"); if(!tb)return;
    var todas=[].slice.call(tb.querySelectorAll(".tab"));
    todas.forEach(function(b){ b.classList.remove("tab-first","tab-last"); });
    var vis=todas.filter(function(b){ return b.style.display!=="none"; });
    if(vis.length){
      vis[0].classList.add("tab-first");
      vis[vis.length-1].classList.add("tab-last");
    }
  }

  function applyJornada(j){
    if(!names[j])j="tech";   /* lista blanca: si el valor guardado fue manipulado, caer a un valor seguro */
    curJornada=j; window.__jornada=curJornada;
    if(typeof setHorJornada==='function')setHorJornada(j);
    var nm=names[j];
    var sub=document.querySelector(".brandtxt span"); if(sub)sub.textContent=nm+" · Derecho · Universidad Autónoma de Chile";
    document.title="UApp · "+nm+" · Derecho";
    var bn=document.getElementById("jornadaBarName"); if(bn)bn.textContent=nm;
    var bar=document.getElementById("jornadaBar"); if(bar)bar.style.display="flex";
    /* paleta por jornada */
    document.body.classList.remove("j-diurno","j-vregular");
    if(j==="diurno")document.body.classList.add("j-diurno");
    else if(j==="vregular")document.body.classList.add("j-vregular");
    /* lema solo en Vespertino TECH */
    var motto=document.querySelector("footer .motto"); if(motto)motto.style.display=(j==="tech")?"":"none";
    /* secciones sin datos propios: mensaje pendiente */
    setPend(j,nm);
    if(typeof renderHorView==='function' && document.getElementById("hor")){ try{renderHorView(typeof horMode!=='undefined'?horMode:"fit");}catch(e){} }
    if(typeof planPropose==='function'){ try{planPropose();}catch(e){} }
    if(typeof renderPru==='function'){ try{renderPru(typeof pruMode!=='undefined'?pruMode:"mine");}catch(e){} }
    /* rótulos del período según régimen */
    var sem=(j!=="tech");
    var hm=document.querySelector('#hor .mh');if(hm)hm.textContent=sem?"Horario del semestre":"Horario del trimestre";
    var hs=document.querySelector('#hor .msub');if(hs)hs.textContent=sem?"Primavera 2026 · 2º semestre.":"3er trimestre 2026.";
    var pm=document.querySelector('#pru .mh');if(pm)pm.textContent=sem?"Pruebas del semestre":"Pruebas del trimestre";
    var ps=document.querySelector('#pru .msub');
    if(ps){
      var t=sem?"Calendario oficial de evaluaciones · Primavera 2026.":(ps.dataset.orig||ps.textContent);
      ps.dataset.orig=t; ps.textContent=t;
    }
    if(typeof aplicaVisPru==="function")aplicaVisPru();
    if(typeof renderMural==='function')renderMural();
    var tgl=document.getElementById("mallaToggle");
    var note=document.getElementById("mallaNote");
    if(j==="tech"){
      if(tgl){tgl.style.display="";tgl.onclick=function(){showMalla(curMalla==="noajustada"?"ajustada":"noajustada");};}
      showMalla(curMalla);
    }else{
      /* Diurno y V.Regular: selector ajustada(2023)/no ajustada(2017), ambas semestrales */
      var sel="ajustada"; try{sel=localStorage.getItem(keyMallaSem(j))||"ajustada";}catch(e){}
      if(tgl)tgl.onclick=function(){showMallaSem(j,curMallaSem==="noajustada"?"ajustada":"noajustada");};
      showMallaSem(j,sel);
    }
    centrarTabs();
    if(j==="tech"&&window.__snapTech)window.__mallaSnap=window.__snapTech;
  }

  /* reset consciente de la jornada */
  var resetBtn=document.getElementById("reset");
  if(resetBtn){
    var oldReset=resetBtn.onclick;
    resetBtn.onclick=function(){
      if(curJornada&&curJornada!=="tech"){
        if(confirm("¿Reiniciar todo tu progreso?")){
          if(curMallaSem==="noajustada"){stateNASEM={};saveNASEM();renderNASEM();}
          else{stateSEM={};saveSEM();renderSEM();}
        }
      }else if(oldReset){oldReset();}
    };
  }

  /* wiring */
  var bl=document.querySelector(".brandlogo img"), jl=document.getElementById("jovLogo");
  if(bl&&jl)jl.src=bl.src;
  document.querySelectorAll("#jornadaOverlay [data-j]").forEach(function(b){b.onclick=function(){setJ(b.dataset.j);applyJornada(b.dataset.j);hide();};});
  var chg=document.getElementById("jornadaChange"); if(chg)chg.onclick=show;
  /* Enlaces directos por jornada: /derechodiurno, ?j=tech, #vespertino… (+ "fijo" oculta el cambio) */
  function jornadaFromURL(){
    /* 1º el query/hash explícito (la carpeta /prueba-diurno/ contiene "diurn" y no debe ganar) */
    var q=(location.search+(/^#(vida|desafio)/.test(location.hash)?"":location.hash)).toLowerCase();   /* v2.12: los códigos de invitaciones y desafíos no son jornadas */
    if(q.indexOf("tech")>=0||q.indexOf("trimestral")>=0)return "tech";
    if(q.indexOf("vespertino")>=0||q.indexOf("vreg")>=0||q.indexOf("regular")>=0)return "vregular";
    if(q.indexOf("diurn")>=0)return "diurno";
    /* 2º el path como respaldo */
    var s=location.pathname.toLowerCase();
    if(s.indexOf("diurn")>=0)return "diurno";
    if(s.indexOf("tech")>=0||s.indexOf("trimestral")>=0)return "tech";
    if(s.indexOf("vespertino")>=0||s.indexOf("vreg")>=0)return "vregular";
    return null;
  }
  var urlJ=jornadaFromURL();
  if(urlJ)setJ(urlJ);
  if(urlJ&&/fijo|lock/.test((location.search+location.hash).toLowerCase())){
    var cb=document.getElementById("jornadaChange"); if(cb)cb.style.display="none";
  }
  var cur=urlJ||getJ();
  if(cur){applyJornada(cur);hide();}else{show();}
})();
