/* ══════════════════════════════════════════════════════════════
   CALENDARIO DE EVALUACIONES · publicación por jornada
   true  = la jornada muestra sus fechas normalmente
   false = solo se muestra un aviso de que se publicará más adelante
           (los datos siguen cargados en el código; nada se pierde)
   PARA PUBLICAR una jornada: cambiar su valor a true y subir el archivo.
   ══════════════════════════════════════════════════════════════ */
var PRUEBAS_VISIBLES={ tech:true, diurno:true, vregular:false };   /* TECH: 3er trimestre · Diurno: primavera 2026 · V.Regular: pendiente */

/* v2.14 · UApp es una herramienta institucional: el Centro de Estudiantes no aparece como autor de la app.
   En TECH Temuco los reportes y consultas siguen llegando al CCEE, que es quien los atiende; en las demás jornadas
   (y en la versión de prueba) van al equipo de UApp. */
window.__canalCCEE=function(){ try{ if(window.__DEMO) return false; return (localStorage.getItem("jornada3_v1")||"")==="tech"; }catch(e){ return false; } };
/* ══════════════════════════════════════════════════════════════
   SOLICITUD DE TOMA DE CARGA MANUAL
   Enlaza con el formulario de la Carrera, prellenado con la
   selección del estudiante y el resultado de las verificaciones.
   · url     = enlace del formulario ("Rellenar formulario")
   · campos  = identificadores de cada pregunta, obtenidos con
               "Obtener dirección URL rellenada previamente"
   · desde/hasta = ventana en que aparece el botón (AAAA-MM-DD);
               si van vacías, se muestra siempre.
   ══════════════════════════════════════════════════════════════ */
var SOLICITUD={
  /* ═══════════════════════════════════════════════════════════
     SOLICITUD DE TOMA DE CARGA · ACTIVA
     Ventana del 7 al 11 de septiembre (Circular N°05/2026).
     Fuera de esas fechas el botón desaparece solo.
     Para el próximo período: cambiar las dos fechas.
     Para apagarla: poner activo en false.
     ═══════════════════════════════════════════════════════════ */
  activo:true,
  desde:"2026-09-07", hasta:"2026-09-11",
  /* Formulario oficial de la Carrera. Los identificadores de cada pregunta
     se obtienen con "Obtener URL previamente rellenada" desde el propio
     formulario; mientras estén vacíos, la app abre el formulario sin
     prellenar y deja los ramos escritos en el resumen. */
  url:"https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=ucHaYEdgmkihNLBwOGzM977P_dy_581AsijJOgLfgENUREY1VlhPODRES01EQTBSVjhVQTk2U05LQSQlQCNjPTEu",
  campos:{
    cedula:      "r25b4c4d8ccfd4565a64cb01d989d3640",
    anio1:       "r6e1b094571ec413495bd2175673741f4",
    anio2:       "rc0ce15e7b0b1452ea10e8f9b2d637a1a",
    anio3:       "rf345b762028b4d02bc4a6bc0e84cdd5d",
    anio4:       "r6dbd8b01ea5249f885aca94049dbdb78",
    anio5:       "r9bf44d7db35540ddac0ed1f4f32958a0",
    alternas:    "r852ead8dd3484bdd8e71440dcd677820",
    verificacion:"",                                   /* el formulario no tiene campo aparte */
    peticiones:  "r63e432b54e084b21bf9f8e3828a418a3"
  },
  /* Todas las preguntas de asignaturas admiten varias respuestas */
  multiple:{ anio1:true, anio2:true, anio3:true, anio4:true, anio5:true, alternas:true }
};
function pruebasVisibles(){
  var j=null;
  try{ j=localStorage.getItem("jornada3_v1"); }catch(e){}
  if(!j){
    try{
      var q=(location.search+location.hash).toLowerCase();
      if(q.indexOf("tech")>=0) j="tech";
      else if(q.indexOf("vespertino")>=0||q.indexOf("vreg")>=0||q.indexOf("regular")>=0) j="vregular";
      else if(q.indexOf("diurn")>=0) j="diurno";
    }catch(e){}
  }
  return PRUEBAS_VISIBLES[j||"tech"]!==false;
}

/* Barra de avance curricular (reemplaza al anillo: ocupa menos alto en pantalla) */
function setProgress(p){var v=Math.max(0,Math.min(100,Number(p)||0));var b=document.getElementById("barFill");if(b)b.style.width=v.toFixed(1)+"%";var w=document.getElementById("progbar");if(w)w.setAttribute("aria-valuenow",Math.round(v));}
/* La malla del Vespertino TECH (COURSES y COURSES_NA), sus créditos (CR_AJUSTADA y CR_NOAJUST), sus horarios
   (HOR_TECH) y la regla de prerrequisitos (prerrequisitosDe) están en datos/tech.js: la comparte con carga-2026/ */
const YEARS=[{y:1,t:[1,2,3]},{y:2,t:[4,5,6]},{y:3,t:[7,8,9]},{y:4,t:[10,11,12]},{y:5,t:[13,14]}];
const byId=Object.fromEntries(COURSES.map(c=>[c.id,c]));
const KEY="malla_derecho_v4";
let state={};try{const s=localStorage.getItem(KEY);if(s)state=JSON.parse(s);}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
let INSC_KEY="insc_sec_v1";
let insc={};
function loadInsc(){insc={};try{const v=JSON.parse(localStorage.getItem(INSC_KEY)||"{}");if(v&&typeof v==="object"&&!Array.isArray(v))insc=v;}catch(e){}}
loadInsc();
function saveInsc(){try{localStorage.setItem(INSC_KEY,JSON.stringify(insc));}catch(e){}}
function keySec(k){const m=/s(\d)/.exec(k||"");return m?+m[1]:0;}
function prereqIds(c){return prerrequisitosDe(c,COURSES);}
function isUnlocked(c){return prereqIds(c).every(id=>state[id]==="ok");}
function statusOf(c){const s=state[c.id];if(s==="ok")return"ok";if(s==="no")return"no";return isUnlocked(c)?"open":"lock";}
function cycle(c){const s=statusOf(c);if(s==="lock")return;if(s==="open")state[c.id]="ok";else if(s==="ok")state[c.id]="no";else delete state[c.id];save();render();}

const ADOT={Civil:"var(--civil)",Procesal:"var(--proc)",Penal:"var(--penal)"};
const TAGS={fg:'<span class="ctag fg">🌐 Formación General</span>',sp:'<span class="ctag sp">🔨 Simulación Práctica</span>',he:'<span class="ctag he">⭐ Hito de Egreso</span>'};
function mark(ok){return ok?'<span class="yes">✓</span>':'<span class="nok">✗</span>';}
function preHTML(c){
  if(c.p&&c.p.upTo){const all=prereqIds(c).every(id=>state[id]==="ok");return `<div class="pre"><b>Prerrequisitos:</b><div class="pitem">• Todos los ramos hasta <i>${byId[c.p.upTo].n}</i> ${mark(all)}</div></div>`;}
  const pre=c.p||[];
  if(!pre.length)return `<div class="pre none">Sin pre-requisitos</div>`;
  const items=pre.map(id=>`<div class="pitem">• ${byId[id].n} ${mark(state[id]==="ok")}</div>`).join("");
  return `<div class="pre"><b>Prerrequisitos:</b>${items}</div>`;
}
const yearsEl=document.getElementById("years");
function yearDone(Y){return COURSES.filter(c=>Y.t.includes(c.t)).every(c=>state[c.id]==="ok");}
function toggleYear(Y){const ids=COURSES.filter(c=>Y.t.includes(c.t)).map(c=>c.id);const d=yearDone(Y);ids.forEach(id=>d?delete state[id]:state[id]="ok");save();render();}

function preShort(c){
  if(c.p&&c.p.upTo)return "Requiere: todo hasta "+byId[c.p.upTo].n;
  const pre=c.p||[];if(!pre.length)return "Sin requisitos";
  return "Requiere: "+pre.map(id=>byId[id].n).join(", ");
}
function render(){
  yearsEl.innerHTML="";
  YEARS.forEach((Y,yi)=>{
    Y.t.forEach((t,ti)=>{
      const col=document.createElement("div");
      col.className="lvl"+(ti===0&&yi>0?" ystart":"");
      const yb=ti===Y.t.length-1?`<button class="yrbtn${yearDone(Y)?' on':''}" data-y="${Y.y}">${yearDone(Y)?'↺ Quitar año':'✓ Aprobar año'}</button>`:"";
      let h=`<div class="lvl-h"><div class="lvl-eyebrow">Año ${Y.y}</div><div class="lvl-num">Nivel ${t}</div>${yb}</div><div class="lvl-tiles">`;
      COURSES.filter(c=>c.t===t).forEach(c=>{
        const s=statusOf(c);
        const area=ADOT[c.a]||"var(--muted)";
        const lab=s==="ok"?"✓ Aprobado":s==="no"?"✗ Reprobado":s==="lock"?"🔒 Bloqueado":"○ Pendiente";
        const aSt=s==="ok"?"aprobado":s==="no"?"reprobado":s==="lock"?("bloqueado. "+preShort(c)):"disponible";
        const badge=c.tag==="he"?'<span class="tbadge" aria-hidden="true">⭐</span>':c.tag==="fg"?'<span class="tbadge" aria-hidden="true">🌐</span>':c.tag==="sp"?'<span class="tbadge" aria-hidden="true">🔨</span>':c.tag==="opt"?'<span class="tbadge" aria-hidden="true">＋</span>':"";
        h+=`<div class="tile ${s}" data-id="${c.id}" role="button" tabindex="0" aria-label="${c.n}, ${aSt}"><span class="abar" style="background:${area}" aria-hidden="true"></span>${badge}<div class="tname">${c.n}</div><div class="tfoot"><span class="tstat">${lab}</span></div><div class="treq">${preShort(c)}</div></div>`;
      });
      h+=`</div>`;
      col.innerHTML=h;
      yearsEl.appendChild(col);
    });
  });
  yearsEl.querySelectorAll(".tile").forEach(el=>{const c=byId[+el.dataset.id];const act=()=>{if(statusOf(c)!=="lock")cycle(c);};el.onclick=act;el.onkeydown=(e)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();act();}};});
  yearsEl.querySelectorAll(".yrbtn").forEach(b=>{const Y=YEARS.find(y=>y.y==+b.dataset.y);b.onclick=(e)=>{e.stopPropagation();toggleYear(Y);};});
  const total=COURSES.length, ap=COURSES.filter(c=>state[c.id]==="ok").length, pct=Math.round(ap/total*100);
  setProgress(pct);
  var _p=document.getElementById("pct");if(_p)_p.textContent=pct+"%";
  var _s=document.getElementById("pcsub");if(_s)_s.textContent=ap+" de "+total+" ramos";
}

/* ===== Malla NO AJUSTADA (Plan 2017 · Res. 135/2017) — módulo aislado ===== */
const YEARS_NA=[{y:1,t:[1,2,3]},{y:2,t:[4,5,6]},{y:3,t:[7,8,9]},{y:4,t:[10,11,12]},{y:5,t:[13,14]}];
const byId_NA=Object.fromEntries(COURSES_NA.map(c=>[c.id,c]));
/* Créditos SCT-Chile (CR_AJUSTADA y CR_NOAJUST): en datos/tech.js */
function creditsOf(id){ return (curMalla==="noajustada"?CR_NOAJUST[id]:CR_AJUSTADA[id])||0; }
const KEY_NA="malla_noajustada_v1";
let stateNA={};try{const s=localStorage.getItem(KEY_NA);if(s)stateNA=JSON.parse(s);}catch(e){}
function saveNA(){try{localStorage.setItem(KEY_NA,JSON.stringify(stateNA));}catch(e){}}
function isUnlockedNA(c){return (c.p||[]).every(id=>stateNA[id]==="ok");}
function statusOfNA(c){const s=stateNA[c.id];if(s==="ok")return"ok";if(s==="no")return"no";return isUnlockedNA(c)?"open":"lock";}
function cycleNA(c){const s=statusOfNA(c);if(s==="lock")return;if(s==="open")stateNA[c.id]="ok";else if(s==="ok")stateNA[c.id]="no";else delete stateNA[c.id];saveNA();renderNA();}
function preShortNA(c){const pre=c.p||[];if(!pre.length)return "Sin requisitos";return "Requiere: "+pre.map(id=>byId_NA[id].n).join(", ");}
function yearDoneNA(Y){return COURSES_NA.filter(c=>Y.t.includes(c.t)).every(c=>stateNA[c.id]==="ok");}
function toggleYearNA(Y){const ids=COURSES_NA.filter(c=>Y.t.includes(c.t)).map(c=>c.id);const d=yearDoneNA(Y);ids.forEach(id=>d?delete stateNA[id]:stateNA[id]="ok");saveNA();renderNA();}
function renderNA(){
  yearsEl.innerHTML="";
  YEARS_NA.forEach((Y,yi)=>{
    Y.t.forEach((t,ti)=>{
      const col=document.createElement("div");
      col.className="lvl"+(ti===0&&yi>0?" ystart":"");
      const yb=ti===Y.t.length-1?`<button class="yrbtn${yearDoneNA(Y)?' on':''}" data-y="${Y.y}">${yearDoneNA(Y)?'↺ Quitar año':'✓ Aprobar año'}</button>`:"";
      let h=`<div class="lvl-h"><div class="lvl-eyebrow">Año ${Y.y}</div><div class="lvl-num">Nivel ${t}</div>${yb}</div><div class="lvl-tiles">`;
      COURSES_NA.filter(c=>c.t===t).forEach(c=>{
        const s=statusOfNA(c);
        const area=ADOT[c.a]||"var(--muted)";
        const lab=s==="ok"?"✓ Aprobado":s==="no"?"✗ Reprobado":s==="lock"?"🔒 Bloqueado":"○ Pendiente";
        const aSt=s==="ok"?"aprobado":s==="no"?"reprobado":s==="lock"?("bloqueado. "+preShortNA(c)):"disponible";
        const badge=c.tag==="he"?'<span class="tbadge" aria-hidden="true">⭐</span>':c.tag==="fg"?'<span class="tbadge" aria-hidden="true">🌐</span>':c.tag==="sp"?'<span class="tbadge" aria-hidden="true">🔨</span>':c.tag==="opt"?'<span class="tbadge" aria-hidden="true">＋</span>':"";
        h+=`<div class="tile ${s}" data-id="${c.id}" role="button" tabindex="0" aria-label="${c.n}, ${aSt}"><span class="abar" style="background:${area}" aria-hidden="true"></span>${badge}<div class="tname">${c.n}</div><div class="tfoot"><span class="tstat">${lab}</span></div><div class="treq">${preShortNA(c)}</div></div>`;
      });
      h+=`</div>`;
      col.innerHTML=h;
      yearsEl.appendChild(col);
    });
  });
  yearsEl.querySelectorAll(".tile").forEach(el=>{const c=byId_NA[+el.dataset.id];const act=()=>{if(statusOfNA(c)!=="lock")cycleNA(c);};el.onclick=act;el.onkeydown=(e)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();act();}};});
  yearsEl.querySelectorAll(".yrbtn").forEach(b=>{const Y=YEARS_NA.find(y=>y.y==+b.dataset.y);b.onclick=(e)=>{e.stopPropagation();toggleYearNA(Y);};});
  const total=COURSES_NA.length, ap=COURSES_NA.filter(c=>stateNA[c.id]==="ok").length, pct=Math.round(ap/total*100);
  setProgress(pct);
  var _p=document.getElementById("pct");if(_p)_p.textContent=pct+"%";
  var _s=document.getElementById("pcsub");if(_s)_s.textContent=ap+" de "+total+" ramos";
}
let curMalla=(function(){try{return localStorage.getItem("malla_sel_v1")||"ajustada";}catch(e){return "ajustada";}})();
function showMalla(sel){
  curMalla=(sel==="noajustada")?"noajustada":"ajustada";
  try{localStorage.setItem("malla_sel_v1",curMalla);}catch(e){}
  const tgl=document.getElementById("mallaToggle");
  if(tgl){
    tgl.textContent=curMalla==="noajustada"?"← Volver a la malla vigente (2023)":"Ver malla no ajustada (2017)";
    tgl.classList.toggle("na",curMalla==="noajustada");
  }
  const note=document.getElementById("mallaNote");
  if(note){
    if(curMalla==="noajustada"){note.style.display="";note.innerHTML="<b>Malla no ajustada · Plan 2017 (Res. 135/2017).</b> Solo para estudiantes de ese plan. Los <b>prerrequisitos son exactos</b>; la ubicación por trimestre es <b>referencial</b>.";}
    else{note.style.display="none";note.innerHTML="";}
  }
  if(curMalla==="noajustada")renderNA();else render();
}

document.getElementById("reset").onclick=()=>{if(confirm("¿Reiniciar todo tu progreso?")){if(curMalla==="noajustada"){stateNA={};saveNA();renderNA();}else{state={};save();render();}}};

const SECS=["mural","malla","calc","estudio","hor","plan","pru","info"];
function go(tab){if(tab==="solic")tab="info";/* el formulario del Centro está en Info (v2.8.2: se quitó la sección vieja, oculta) */
  var _hl=(tab==="plan"||tab==="pru")?"hor":(tab==="calc")?"malla":tab;/* v2.11 · cinco pestañas: «Mi semana» reúne Horario, Planificador y Fechas; «Mi carrera», Avance y Calculadora; Iuris Lab (estudio) tiene la suya */
  if(typeof logInteraccion==="function")logInteraccion(tab==="plan"?"planificador":tab,"ver seccion");
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===_hl));SECS.forEach(s=>document.getElementById(s).style.display=s===tab?"":"none");if(tab==="plan")planPropose();if(tab==="hor")renderHorView(horMode);else if(typeof renderMiniHor==="function")renderMiniHor();if(tab==="pru")renderPru(pruMode);if(tab==="calc"&&window.__renderCalc)window.__renderCalc();if(tab==="mural")renderMural();
  if(tab==="info"){var _is=document.getElementById("infoSolic");if(_is)_is.style.display=(!window.__jornada||window.__jornada==="tech")?"":"none";}
  window.scrollTo(0,0);var _at=document.querySelector(".tab.active");if(_at&&typeof _at.scrollIntoView==="function"){try{_at.scrollIntoView({inline:"center",block:"nearest"});}catch(e){}}}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>go(b.dataset.tab));
/* selector «Fechas / Simulador» dentro de Pruebas y notas */
document.querySelectorAll("[data-ir]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.ir)));
/* La rueda del mouse desplaza la barra de pestañas horizontalmente (computadores) */
(function(){var tb=document.querySelector(".tabbar");if(!tb)return;tb.addEventListener("wheel",function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){tb.scrollLeft+=e.deltaY;e.preventDefault();}},{passive:false});})();
/* Escape de texto externo o del usuario antes de inyectarlo en HTML (anti-XSS) */
/* v2.8.1 · ventanas accesibles (Accesibilidad, Términos y Privacidad, Dona): al abrir, el foco entra a la ventana;
   Tab no sale de ella; Esc la cierra; al cerrar, el foco vuelve al botón que la abrió */
var uappDialogo=(function(){
  var abiertos=[];
  var SEL='a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function visible(el,tope){ for(var e=el;e&&e!==tope;e=e.parentNode){ if(e.hidden||(e.style&&e.style.display==="none")) return false; } return true; }
  function enfocables(caja){ return [].slice.call(caja.querySelectorAll(SEL)).filter(function(e){ return visible(e,caja); }); }
  function abierto(ov){ return !!ov&&document.body.contains(ov)&&ov.style.display!=="none"; }
  function abrir(ov,caja,cerrar,foco){
    abiertos=abiertos.filter(function(d){ return d.ov!==ov&&abierto(d.ov); });
    abiertos.push({ov:ov,caja:caja||ov,cerrar:cerrar,previo:document.activeElement});
    setTimeout(function(){ if(!abierto(ov)) return; var f=foco||enfocables(caja||ov)[0]; if(f) try{ f.focus(); }catch(e){} },30);
  }
  function cerrado(ov){
    var d=null; abiertos=abiertos.filter(function(x){ if(x.ov===ov){ d=x; return false; } return true; });
    if(d&&d.previo&&d.previo!==document.body&&document.body.contains(d.previo)) try{ d.previo.focus(); }catch(e){}
  }
  document.addEventListener("keydown",function(e){
    abiertos=abiertos.filter(function(x){ return abierto(x.ov); });
    var d=abiertos[abiertos.length-1]; if(!d) return;
    if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); d.cerrar(); return; }
    if(e.key!=="Tab") return;
    var f=enfocables(d.caja); if(!f.length){ e.preventDefault(); return; }
    var a=f[0], z=f[f.length-1], act=document.activeElement;
    if(!d.caja.contains(act)){ e.preventDefault(); (e.shiftKey?z:a).focus(); }
    else if(e.shiftKey&&act===a){ e.preventDefault(); z.focus(); }
    else if(!e.shiftKey&&act===z){ e.preventDefault(); a.focus(); }
  },true);
  return {abrir:abrir,cerrado:cerrado};
})();
function escHtml(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
