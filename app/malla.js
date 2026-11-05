/* Horarios Otoño 2026 · 2º trimestre (por nivel y sección) */
const DIAS={L:"Lunes",M:"Martes",X:"Miércoles",J:"Jueves",V:"Viernes",S:"Sábado"};

/* ================= Documentos imprimibles (PDF vía diálogo del sistema) =================
   Genera un documento limpio en un iframe oculto y abre el diálogo de impresión:
   ahí el estudiante elige "Guardar como PDF" o imprime directo. Sin dependencias. */
function _e(s){return escHtml(s);}   /* v2.8.1: también comillas, porque se usa dentro de atributos */
function _jLabel(){var j=null;try{j=localStorage.getItem("jornada3_v1");}catch(e){}
  return j==="diurno"?"Jornada Diurna":j==="vregular"?"Jornada Vespertina Regular":"Jornada Vespertina TECH";}
function _fGen(){try{return new Date().toLocaleString("es-CL",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});}catch(e){return new Date().toISOString().slice(0,16).replace("T"," ");}}
function _minutos(t){var p=String(t).split(":");return (+p[0])*60+(+p[1]);}
/* Día de la semana (abreviado) para una fecha MM-DD del año académico en curso */
function _diaAb(mmdd){try{var p=String(mmdd).split("-");var d=new Date(new Date().getFullYear(),(+p[0])-1,+p[1]);
  return ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][d.getDay()];}catch(e){return "";}}
/* Abrevia nombres de ramos para los cuadritos de la malla */
function _abrev(n){
  var chica={de:1,del:1,la:1,las:1,los:1,y:1,e:1,en:1,a:1,al:1,el:1,para:1,su:1,sus:1,un:1,una:1};
  var w=String(n).replace(/\(.*?\)/g,"").trim().split(/\s+/).filter(function(x){return !chica[x.toLowerCase()];});
  if(!w.length)return String(n).slice(0,14);
  var rom=/^[IVX]+$/.test(w[w.length-1])?w.pop():null;
  if(!w.length)return rom||"";
  if(w.length===1){var u=w[0];return (u.length>13?u.slice(0,12)+".":u)+(rom?" "+rom:"");}
  /* Primera palabra a 4 letras + punto; se conserva completa la más distintiva del resto */
  var ab=(w[0].length>5?w[0].slice(0,4)+".":w[0]);
  var resto=w.slice(1), sig=resto.reduce(function(a,b){return b.length>a.length?b:a;},resto[0]);
  var out=ab+" "+sig;
  var tope=16-(rom?rom.length+1:0);
  if(out.length>tope)out=ab+" "+sig.slice(0,Math.max(3,tope-ab.length-2))+".";
  return out+(rom?" "+rom:"");
}
function imprimirDoc(titulo,sub,cuerpo,piePersonal){
  var css='@page{size:letter;margin:9mm 10mm}'+
  '*{box-sizing:border-box}body{font-family:Georgia,\'Times New Roman\',serif;color:#2b2724;margin:0;font-size:10.2px;line-height:1.32;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
  '.top{border-bottom:2px solid #8b0c0c;padding-bottom:4px;margin-bottom:7px}'+
  '.brand{font-size:15px;font-weight:bold;color:#8b0c0c}.brand span{color:#c79a3e}'+
  '.tt{font-size:13px;font-weight:bold;margin-top:1px}.sub{color:#6b6660;font-size:9.4px;margin-top:1px}'+
  'h2{font-size:10.8px;color:#8b0c0c;border-bottom:1px solid #c79a3e;padding-bottom:2px;margin:8px 0 4px}'+
  'table{width:100%;border-collapse:collapse;margin:4px 0}th,td{border:1px solid #d8d2c6;padding:2.5px 5px;text-align:left;vertical-align:top;line-height:1.25}'+
  'th{background:#f4efe6;font-size:8.6px;text-transform:uppercase;letter-spacing:.3px;padding:3px 5px}'+
  '.tag{font-weight:bold}.tag.si{color:#1f7a48}.tag.alerta{color:#a33}'+
  '.res{display:flex;gap:12px;margin:3px 0;flex-wrap:wrap}.res b{font-size:13px}'+
  '.firma{margin-top:12px;display:flex;gap:24px}.firma div{flex:1;border-top:1px solid #2b2724;padding-top:3px;font-size:9.4px;text-align:center}'+
  '.pie{margin-top:8px;border-top:1px solid #d8d2c6;padding-top:4px;font-size:8.2px;color:#6b6660;line-height:1.3}'+
  '.nota{background:#faf7f1;border-left:3px solid #c79a3e;padding:4px 8px;margin:5px 0;font-size:8.9px;line-height:1.3}'+'.sello{border-radius:5px;padding:5px 9px;margin:4px 0 2px;font-size:9.8px;font-weight:bold}'+'.sello.ok{background:#e7f3ea;border:1px solid #1f7a48;color:#14532d}'+'.sello.alerta{background:#fbe6e2;border:1px solid #a33;color:#7a1f14}'+'.sello.sol{background:#eef2fa;border:1px solid #1d4ed8;color:#12306e}'+'.tag.sol{font-weight:bold;color:#1d4ed8}'+'.obs{margin:2px 0 0;padding-left:13px;font-size:8.8px}'+'.obs li{margin:1px 0}'+
  /* --- malla en cuadritos --- */
  '.mg{display:grid;gap:3px;margin:6px 0}'+
  '.mg{gap:2px}.mg .nh{font-size:6.8px;font-weight:bold;color:#8b0c0c;text-align:center;text-transform:uppercase;letter-spacing:.3px;padding:2px 0;border-bottom:2px solid #c79a3e}'+
  '.cs{border:1px solid #cfc9bd;border-radius:2px;padding:1.5px 2px;font-size:5.4px;line-height:1.15;min-height:17px;background:#f6f3ec;color:#5d584f;text-align:center;display:flex;align-items:center;justify-content:center;overflow-wrap:break-word;overflow:hidden}'+
  '.cs.ok{background:#def0e3;border-color:#1f7a48;color:#14532d;font-weight:bold}'+
  '.cs.no{background:#fbe0dc;border-color:#a33;color:#7a1f14;font-weight:bold}'+
  '.leg{display:flex;gap:12px;font-size:8.4px;color:#6b6660;margin:2px 0 1px}'+
  '.leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px;border:1px solid #999}'+
  /* --- horario en grilla semanal --- */
  '.gh th{text-align:center}.gh td{padding:0;vertical-align:top}'+
  '.sesion{margin:3px;border-radius:5px;padding:4px 5px;background:#fbf6ea;border:1px solid #e3d3a4;font-size:9.6px;line-height:1.3}'+
  '.sesion b{display:block;font-size:10px}.sesion .hr{color:#8b0c0c;font-weight:bold}.sesion .sl{color:#6b6660;font-size:9px}'+
  '.sesion .nrc{display:block;font-size:9px;font-weight:bold;color:#8a6d1f}'+
  /* --- pruebas en tarjetas --- */
  '.pgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}'+
  '.pcardd{border:1px solid #d8d2c6;border-radius:7px;overflow:hidden;break-inside:avoid}'+
  '.pcardd .ph{background:#8b0c0c;color:#fff;padding:5px 8px;font-weight:bold;font-size:11px}'+
  '.pcardd .ph small{color:#e8caa0;font-weight:normal;font-size:9px}'+
  '.pcardd .pb{padding:6px 8px}'+
  '.evrow{display:flex;justify-content:space-between;border-bottom:1px dashed #e3ddd2;padding:3px 0;font-size:10.6px}'+
  '.evrow:last-child{border-bottom:0}.evrow .fecha{font-weight:bold}.evrow .fecha small{color:#8b0c0c;font-weight:bold;margin-right:3px}'+
  '.pnote{font-size:8.8px;color:#6b6660;padding:2px 8px 6px}';
  var html='<!doctype html><html><head><meta charset="utf-8"><title>UApp - '+_e(titulo)+'</title><style>'+css+'</style></head><body><div id="hoja">'+
    '<div class="top"><div class="brand">U<span>App</span> · Derecho · UA Temuco</div>'+
    '<div class="tt">'+_e(titulo)+'</div><div class="sub">'+_e(sub)+' · Generado el '+_e(_fGen())+'</div></div>'+
    cuerpo+(piePersonal||'')+
    '<div class="pie">Documento <b>informativo</b> generado por el propio estudiante en UApp (miuapp.cl) a partir de la información que él registra en su dispositivo. '+
    ''+_normasJornada().pie+' No es un certificado ni reemplaza al registro académico oficial de la Universidad. Ante cualquier diferencia, prima la información de Registro Curricular.</div>'+
    '</div></body></html>';
  var interno='<div class="top"><div class="brand">U<span>App</span> · Derecho · UA Temuco</div>'+
    '<div class="tt">'+_e(titulo)+'</div><div class="sub">'+_e(sub)+' · Generado el '+_e(_fGen())+'</div></div>'+
    cuerpo+(piePersonal||'')+
    '<div class="pie">Documento <b>informativo</b> generado por el propio estudiante en UApp (miuapp.cl) a partir de la información que él registra en su dispositivo. '+
    'No es un certificado ni reemplaza al registro académico oficial de la Universidad. Ante cualquier diferencia, prima la información de Registro Curricular.</div>';
  try{ window.__lastPrint={titulo:titulo,html:html,css:css,body:interno}; }catch(e){}
  /* Primero se intenta descargar el PDF directamente; si no se puede,
     se recurre al cuadro de impresión del dispositivo. */
  descargarPDF(titulo,css,interno,html);
}

/* ── Descarga directa del PDF ──────────────────────────────────────────
   La librería se trae solo cuando alguien pide un documento, para no
   cargarla en cada visita. Si no llega (sin conexión, bloqueo), se usa
   el cuadro de impresión de siempre. */
var _pdfLib=null;
function cargaPDFLib(){
  if(window.html2pdf) return Promise.resolve(true);
  if(_pdfLib) return _pdfLib;
  _pdfLib=new Promise(function(res){
    try{
      var s=document.createElement("script");
      s.src="https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js";
      s.integrity="sha384-aBc0BOllaGWrQx51DYt978St/L7B+21jzNGc4N/jnGD0NxGwj8S/ftRgW0AkXIak";
      s.crossOrigin="anonymous"; s.referrerPolicy="no-referrer";
      s.onload=function(){ res(!!window.html2pdf); };
      s.onerror=function(){ res(false); };
      document.head.appendChild(s);
      setTimeout(function(){ res(!!window.html2pdf); },15000);
    }catch(e){ res(false); }
  });
  return _pdfLib;
}
function _nombreArchivo(t){
  return ("UApp - "+String(t)).replace(/[\/:*?"<>|]/g,"").replace(/\s+/g," ").trim()+".pdf";
}
function imprimirNativo(html,tip){
  var espera=0;
  try{
    if(tip && localStorage.getItem("pdf_tip_v1")!=="1"){
      localStorage.setItem("pdf_tip_v1","1");
      if(typeof showHorMsg==="function"){
        showHorMsg('📄 Se abrirá el cuadro de tu dispositivo: elige <b>“Guardar como PDF”</b> en <b>Destino</b> para descargar el documento.','info');
        espera=1600;
      }
    }
  }catch(e){}
  try{
    var fr=document.createElement("iframe");
    fr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.appendChild(fr);
    var d=fr.contentDocument||fr.contentWindow.document;
    d.open();d.write(html);d.close();
    var done=function(){ try{document.body.removeChild(fr);}catch(e){} };
    setTimeout(function(){
      try{ fr.contentWindow.focus(); fr.contentWindow.print(); }catch(e){}
      if(fr.contentWindow && "onafterprint" in fr.contentWindow){ fr.contentWindow.onafterprint=done; setTimeout(done,120000); }
      else setTimeout(done,120000);
    },150+espera);
  }catch(e){}
}
function descargarPDF(titulo,css,interno,htmlCompleto){
  var aviso=function(t,k){ try{ if(typeof showHorMsg==="function")showHorMsg(t,k||"info"); }catch(e){} };
  cargaPDFLib().then(function(ok){
    if(!ok){ imprimirNativo(htmlCompleto,true); return; }
    var fr=null, velo=null;
    var limpia=function(){ [fr,velo].forEach(function(x){ try{ if(x&&x.parentNode)x.parentNode.removeChild(x); }catch(e){} }); };
    try{
      /* El documento se arma en un marco con tamaño de carta. Al capturarlo,
         se le vuelven a inyectar sus estilos al clon (onclone). */
      fr=document.createElement("iframe");
      fr.setAttribute("aria-hidden","true");
      fr.style.cssText="position:fixed;left:0;top:0;width:816px;height:1056px;border:0;background:#fff;pointer-events:none;z-index:9998";
      document.body.appendChild(fr);
      var doc=fr.contentDocument||fr.contentWindow.document;
      doc.open(); doc.write(htmlCompleto); doc.close();

      velo=document.createElement("div");
      velo.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(20,16,14,.88);display:flex;align-items:center;justify-content:center;color:#fff;font:600 15px/1.6 'Nunito',system-ui,sans-serif;text-align:center;padding:24px";
      velo.innerHTML="<div>📄<br>Generando tu PDF…<br><span style='font-weight:400;font-size:13px;opacity:.85'>Se descargará en unos segundos</span></div>";
      document.body.appendChild(velo);

      setTimeout(function(){
        try{
          /* La altura se ajusta al contenido real para no dejar páginas en blanco */
          var hoja=doc.getElementById("hoja")||doc.body;
          var altoReal=Math.ceil(hoja.getBoundingClientRect().height)+8;
          fr.style.height=altoReal+"px";
          try{ doc.body.style.height=altoReal+"px"; doc.documentElement.style.height=altoReal+"px"; }catch(e){}
          window.html2pdf().set({
            margin:[10,10,12,10],
            filename:_nombreArchivo(titulo),
            image:{type:"jpeg",quality:0.97},
            html2canvas:{scale:2,useCORS:true,backgroundColor:"#ffffff",logging:false,
              height:altoReal,windowHeight:altoReal,
              onclone:function(cd){
                try{
                  var st=cd.createElement("style"); st.textContent=css;
                  (cd.head||cd.documentElement).appendChild(st);
                }catch(e){}
              }},
            jsPDF:{unit:"mm",format:"letter",orientation:"portrait"},
            pagebreak:{mode:["css","legacy"]}
          }).from(hoja).save().then(function(){
            limpia(); aviso("✅ PDF descargado. Búscalo en tus descargas.");
          },function(){ limpia(); imprimirNativo(htmlCompleto,true); });
        }catch(e){ limpia(); imprimirNativo(htmlCompleto,true); }
      },420);
    }catch(e){ limpia(); imprimirNativo(htmlCompleto,true); }
  },function(){ imprimirNativo(htmlCompleto,true); });
}
/* La malla activa depende de la jornada (trimestral o semestral) y del plan.
   Cada mundo registra aquí su "instantánea": lista de ramos, estado y prerrequisitos. */
function __snapTech(){return {reg:"tri",pref:"N",
  cur:(typeof curMalla!=="undefined"&&curMalla==="noajustada")?"na":"aj",
  aj:{C:COURSES,S:state,U:isUnlocked},
  na:{C:COURSES_NA,S:stateNA,U:isUnlockedNA},
  /* guarda ambas mallas pero redibuja solo la que el estudiante tiene abierta */
  guardar:function(){try{save();}catch(e){}try{saveNA();}catch(e){}try{ if(typeof curMalla!=="undefined"&&curMalla==="noajustada") renderNA(); else render(); }catch(e){}},
  plan:(typeof curMalla!=="undefined"&&curMalla==="noajustada")?"Plan No Ajustado (Res. 135/2017)":"Plan Ajustado (Res. 165/2022)"};}
window.__snapTech=__snapTech;
window.__mallaSnap=__snapTech;

function _snap(){try{return (window.__mallaSnap||__snapTech)();}catch(e){return __snapTech();}}
/* ===== Filtro "lo que puedo tomar" =====
   Cruza el avance declarado con la oferta: descarta aprobados, exige
   prerrequisitos y respeta el tope de niveles desde el ramo más atrasado. */
function _sidSes(se){ try{ return (se[6]!=null)?se[6]:(typeof OFER!=="undefined"?OFER[se[3]]:null); }catch(e){ return null; } }
/* Mundo (plan) contra el que se resuelven los ids de un bloque horario:
   en régimen semestral lo indica la clave (aj_/na_); en trimestral la
   oferta mapea siempre contra la malla vigente. */
function _planBloque(k){
  k=String(k||"");
  return (k.indexOf("na_")===0 || k.indexOf("pna")>=0) ? "na" : "aj";
}
/* Regla de la Carrera para la toma de carga:
   · Plan Ajustado (malla nueva)     → solo puede inscribir ramos de su propia malla.
   · Plan No Ajustado (malla antigua) → puede inscribir de su malla Y de la ajustada.
   Confirmado por Secretaría Académica tras la toma de carga del 2º semestre diurno. */
function _bloqueAdmitido(k){
  var P=_snap();
  if(P.cur==="na") return true;            /* el plan antiguo ve ambas ofertas */
  return _planBloque(k)==="aj";            /* el plan nuevo, solo la suya */
}
/* Mismo ramo en la otra malla (los ids difieren entre planes) */
function _nrmRamo(s){
  return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/\(.*?\)/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
}
function _equivEn(c,W){
  var k=_nrmRamo(c&&c.n), out=null;
  (W&&W.C||[]).forEach(function(x){ if(!out && _nrmRamo(x.n)===k) out=x; });
  return out;
}
function _mundoDe(key){ return _planBloque(key); }
/* ─────────────────────────────────────────────────────────────
   INTERPRETACIÓN DEL ART. 17 (Reglamento del Estudiante de Pregrado)
   La Dirección de Carrera fija una lectura restrictiva: el rango de
   niveles consecutivos existe para que el estudiante RECUPERE lo que
   arrastra, no para adelantar asignaturas de niveles que aún no le
   corresponden. En consecuencia, el techo no es solo "ancla + 3":
   además no puede superar su nivel de avance curricular.
   Para volver a la lectura amplia, poner SIN_ADELANTO en false.
   ───────────────────────────────────────────────────────────── */
var SIN_ADELANTO=true;
/* Nivel de avance: el más alto donde tiene alguna asignatura aprobada,
   más uno. Es el nivel que le corresponde cursar. */
function _nivelAvance(){
  var P=_snap(), A=P[P.cur], C=A.C||[], S=A.S||{}, maxT=1;
  C.forEach(function(c){ if(c.t>maxT)maxT=c.t; });
  /* Nivel que cursa. Se toma el nivel más alto en el que ya aprobó al menos la
     mitad de sus asignaturas, más uno. Es el criterio del art. 19 del Reglamento
     (el nivel donde concentra su carga) y funciona en los dos casos difíciles:
     no adelanta por tener un electivo suelto de un nivel superior, ni retrocede
     por arrastrar una asignatura antigua. */
  var ultimo=0;
  for(var t=1;t<=maxT;t++){
    var del=C.filter(function(c){return c.t===t;});
    if(!del.length)continue;
    var ap=del.filter(function(c){ return S[c.id]==="ok"; }).length;
    if(ap*2>=del.length)ultimo=t;
  }
  return Math.min(ultimo+1,maxT);
}
function _ancla(){
  var P=_snap(), A=P[P.cur], C=A.C||[], S=A.S||{};
  var marcados=0, pendMin=99;
  C.forEach(function(c){
    var s=S[c.id];
    if(s==="ok"||s==="no")marcados++;
    if(s!=="ok"&&c.t<pendMin)pendMin=c.t;
  });
  var tope=(P.reg==="tri")?4:3;
  if(!marcados) return {hasAvance:false,anchor:null,tope:tope,reg:P.reg,pref:P.pref,techo:null};
  var anchor=(pendMin===99?1:pendMin);
  var techoRegl=anchor+tope-1;                 /* art. 17: niveles consecutivos */
  var nivAv=_nivelAvance();
  /* con lectura restrictiva, nunca por sobre el nivel que le corresponde */
  var techo=SIN_ADELANTO?Math.min(techoRegl,Math.max(nivAv,anchor)):techoRegl;
  return {hasAvance:true,anchor:anchor,tope:tope,reg:P.reg,pref:P.pref,
          techo:techo,techoRegl:techoRegl,nivelAvance:nivAv,
          limitado:(techo<techoRegl)};
}
/* ¿El filtro es confiable? Solo si el plan activo del alumno coincide con
   el plan contra el que se resuelve la oferta. Si no, se muestra todo. */
/* Con los ids de ramo incluidos en la oferta, el avance se evalúa
   con confianza en ambos planes y en las dos jornadas. */
function _fitEstadoConfiable(){ return true; }
function _estadoRamo(key,sid){
  var P=_snap(), mb=_mundoDe(key), W=P[mb], A=P[P.cur];
  var c=null;(W.C||[]).forEach(function(x){if(x.id===sid)c=x;});
  if(!c) return null;
  /* Si el bloque pertenece a la otra malla, se evalúa con el ramo equivalente
     en la del alumno: así un ramo ya aprobado no reaparece por tener otro id. */
  var ce=c, Wa=W;
  if(mb!==P.cur){
    var eq=_equivEn(c,A);
    if(eq){ ce=eq; Wa=A; }
  }
  return {curso:ce, st:(Wa.S||{})[ce.id]||null,
          libre:(function(){try{return Wa.U(ce);}catch(e){return true;}})()};
}
/* Devuelve el motivo por el que NO se puede tomar, o null si sí se puede */
function _porQueNo(key,se,a){
  var sid=_sidSes(se);
  if(sid==null) return null;              /* sin id: ante la duda, se muestra */
  var E=_estadoRamo(key,sid);
  if(!E) return null;
  /* Circular N°05/2026 art. 6: las secciones alternas solo están disponibles
     para quienes reprobaron la asignatura o son convalidantes. */
  try{
    var etq=(typeof HOR!=="undefined"&&HOR[key])?HOR[key].l:"";
    if(/altern/i.test(etq)&&E.st!=="no") return "alterna";
  }catch(e){}
  /* art. 9: el Seminario de Tesis lo inscribe la Carrera */
  if(/Seminario de Tesis/i.test(E.curso&&E.curso.n||"")) return "carrera";
  if(E.st==="ok") return "aprobado";
  if(E.st!=="no" && !E.libre) return "prerrequisito";
  if(a.hasAvance && a.anchor!=null && E.curso.t > (a.techo!=null?a.techo:(a.anchor+a.tope-1))) return "tope";
  return null;
}

/* Ramos con oferta de horario este período, dentro del plan activo */
function _ofertados(){
  var P=_snap(), set={};
  try{
    Object.keys(HOR).forEach(function(k){
      if(!_bloqueAdmitido(k))return;
      HOR[k].s.forEach(function(se){ var sid=_sidSes(se); if(sid!=null)set[sid]=true; });
    });
  }catch(e){}
  return set;
}
/* Omisiones relevantes: lo que el reglamento manda priorizar y no está en la selección.
   repro = reprobados con oferta que no está reinscribiendo (prioridad máxima)
   atras = ramos pendientes del nivel más atrasado, con requisitos cumplidos y oferta */
function _observaciones(det){
  var P=_snap(), A=P[P.cur], C=A.C||[], S=A.S||{}, a=_ancla();
  var of=_ofertados(), dentro={};
  (det||[]).forEach(function(r){ dentro[r.id]=true; });
  var repro=[], atras=[];
  C.forEach(function(c){
    var st=S[c.id];
    if(st==="ok"||dentro[c.id]||!of[c.id])return;
    if(st==="no"){ repro.push(c); return; }
    var libre=true; try{ libre=A.U(c); }catch(e){}
    if(libre && a.hasAvance && a.anchor!=null && c.t===a.anchor) atras.push(c);
  });
  return {repro:repro, atras:atras, total:repro.length+atras.length, ancla:a};
}

function _cursoDe(id,key){
  var P=_snap(), na=String(key||"").indexOf("na_")===0;
  var lista=(na?P.na:P.aj).C||[];
  var c=null;lista.forEach(function(x){if(x.id===id)c=x;});
  if(!c){((na?P.aj:P.na).C||[]).forEach(function(x){if(x.id===id)c=x;});}
  return c;
}
function _prerreqOK(id,key){
  var P=_snap(), na=String(key||"").indexOf("na_")===0;
  var c=_cursoDe(id,key); if(!c)return null;
  try{ return (na?P.na:P.aj).U(c); }catch(e){ return null; }
}
/* ¿La malla tiene prerrequisitos registrados para esta asignatura?
   Los electivos de formación general legítimamente no los tienen; en los
   demás, una lista vacía significa dato faltante y no debe leerse como
   "cumple", porque induciría a error a quien revisa la solicitud. */
function _prerreqRegistrado(id,key){
  var c=_cursoDe(id,key); if(!c)return true;
  if(c.tag==="fg")return true;                       /* formación general */
  if(c.p&&c.p.upTo)return true;
  if(Array.isArray(c.p)&&c.p.length)return true;
  return c.t<=2;                                     /* niveles 1 y 2: sin requisitos previos */
}
function _inscritosDetalle(){
  var ids=Object.keys(insc).map(Number), out=[];
  ids.forEach(function(id){
    var key=insc[id], ses=sessionsOf(id,key), c=_cursoDe(id,key);
    var nrcs=[],mods={};
    ses.forEach(function(se){
      if(se[7]&&nrcs.indexOf(se[7])<0)nrcs.push(se[7]);
      if(se[8])mods[se[8]]=1;
    });
    var E=_estadoRamo(key,id);
    out.push({id:id,key:key,nombre:c?c.n:(ses[0]?ses[0][3]:("Ramo "+id)),nivel:c?c.t:null,
              cred:(typeof creditsForSel==="function"?creditsForSel(id,key):0),
              ses:ses,prerreq:_prerreqOK(id,key),
              estado:E?E.st:null,
              preReg:_prerreqRegistrado(id,key),
              nrc:nrcs,mods:Object.keys(mods),
              seccion:(typeof HOR!=="undefined"&&HOR[key]?HOR[key].l:"")});
  });
  out.sort(function(a,b){return (a.nivel||99)-(b.nivel||99)||a.id-b.id;});
  return out;
}
/* Cuadrícula de la malla: columnas = niveles, cuadritos teñidos por estado */
function _mallaGrid(){
  var P=_snap(), A=P[P.cur], C=A.C, S=A.S;
  var porNivel={},maxT=0,ap=0,rep=0,pen=0;
  C.forEach(function(c){maxT=Math.max(maxT,c.t);(porNivel[c.t]=porNivel[c.t]||[]).push(c);
    var st=S[c.id]; if(st==="ok")ap++; else if(st==="no")rep++; else pen++;});
  var nivs=[];for(var t=1;t<=maxT;t++)if(porNivel[t])nivs.push(t);
  /* Una sola fila de niveles a lo ancho de la página */
  var g='<div class="mg" style="grid-template-columns:repeat('+nivs.length+',minmax(0,1fr))">';
  nivs.forEach(function(t){g+='<div class="nh">'+P.pref+t+'</div>';});
  var maxF=0;nivs.forEach(function(t){maxF=Math.max(maxF,porNivel[t].length);});
  for(var f=0;f<maxF;f++){
    nivs.forEach(function(t){
      var c=porNivel[t][f];
      if(!c){g+='<div></div>';return;}
      var st=S[c.id]==="ok"?"ok":S[c.id]==="no"?"no":"";
      g+='<div class="cs '+st+'" title="'+_e(c.n)+'">'+_e(_abrev(c.n))+'</div>';
    });
  }
  g+='</div>';
  return {html:g,ap:ap,rep:rep,pen:pen,plan:P.plan,reg:P.reg,pref:P.pref,niveles:nivs.length};
}
function docHorario(){
  var det=_inscritosDetalle();
  if(!det.length){ imprimirDoc("Mi horario semanal",_jLabel(),
    '<div class="nota">Aún no has seleccionado ramos. Ve a <b>Horarios</b>, toca las secciones que vas a cursar y vuelve a generar este documento.</div>'); return; }
  var conClase=det.filter(function(r){return !sinClases(r.ses);});
  var autonomos=det.filter(function(r){return sinClases(r.ses);});
  var dias=["L","M","X","J","V","S"].filter(function(d){
    return conClase.some(function(r){return r.ses.some(function(se){return se[0]===d;});});
  });
  var head="<tr>"+dias.map(function(d){return "<th>"+_e(DIAS[d]||d)+"</th>";}).join("")+"</tr>";
  var fila="<tr>"+dias.map(function(d){
    var del=[];
    conClase.forEach(function(r){r.ses.forEach(function(se){if(se[0]===d)del.push({se:se,n:r.nombre});});});
    del.sort(function(a,b){return _minutos(a.se[1])-_minutos(b.se[1]);});
    var td=del.map(function(x){
      var etq=(x.se[7]?"NRC "+x.se[7]:"")+(x.se[8]?(x.se[7]?" · ":"")+x.se[8]:"");
      return '<div class="sesion"><span class="hr">'+_e(x.se[1])+"–"+_e(x.se[2])+'</span><b>'+_e(x.n)+'</b>'+
             (etq?'<span class="nrc">'+_e(etq)+'</span>':"")+
             '<span class="sl">'+_e(x.se[4]||"—")+' · '+_e(x.se[5]||"—")+'</span></div>';
    }).join("");
    return '<td style="width:'+(100/dias.length)+'%">'+td+"</td>";
  }).join("")+"</tr>";
  var sct=0,horas=0;det.forEach(function(r){sct+=(r.cred||0);r.ses.forEach(function(se){horas+=(_minutos(se[2])-_minutos(se[1]))/60;});});
  var cuerpo='<div class="res"><div><b>'+det.length+'</b> ramos</div><div><b>'+sct+'</b> SCT</div><div><b>'+(Math.round(horas*10)/10)+'</b> h semanales</div></div>'+
    (dias.length?'<table class="gh">'+head+fila+"</table>":"")+
    (autonomos.length?'<div class="nota"><b>Sin horario de clases</b> (se inscriben igual y suman créditos): '+
       autonomos.map(function(r){return _e(r.nombre)+(r.nrc&&r.nrc.length?" · NRC "+_e(r.nrc.join("/")):"");}).join(" · ")+'</div>':"");
  imprimirDoc("Mi horario semanal",_jLabel(),cuerpo);
  if(typeof logInteraccion==="function")logInteraccion("horarios","descargar horario");
}
function docPruebas(){
  if(!pruebasVisibles()){
    imprimirDoc("Calendario de evaluaciones",_jLabel(),
      '<div class="nota">El calendario de evaluaciones aún no ha sido publicado por la Carrera. Cuando se publique, este documento incluirá las fechas de cada ramo.</div>');
    return;
  }
  var ids=Object.keys(insc).map(Number);
  var lista=EVALS.slice(), mios=false;
  if(ids.length){
    var f=lista.filter(function(e){
      if(PRU_REG==="sem")return ids.some(function(id){var p=String(insc[id]||"").indexOf("na_")===0?"na":"aj";return (e[p]||[]).indexOf(id)>=0;});
      return _pruIdIns(e,ids)!=null;
    });
    if(f.length){lista=f;mios=true;}
  }
  lista.sort(function(a,b){return a.niv-b.niv||String(a.asig).localeCompare(String(b.asig));});
  function fchip(lbl,mmdd){return '<div class="evrow"><span>'+_e(lbl)+'</span><span class="fecha">'+_e(fmtOne(mmdd))+"</span></div>";}
  /* En TECH, si el ramo está inscrito conocemos la sección (n2s1 → S1) y mostramos SU fecha */
  function miSec(id){var k=String(insc[id]||"");var m=k.match(/s(\d)/);return m?+m[1]:null;}
  function tarjeta(e){
    var filas="";
    if(PRU_REG==="sem"){
      ["e1","e2","e3"].forEach(function(k,i){(e[k]||[]).forEach(function(d){filas+=fchip("Evaluación "+(i+1),d);});});
      if(e.noExam)filas+='<div class="evrow"><span>Examen</span><span>No rinde</span></div>';
    }else{
      var _ii=_pruIdIns(e,ids), sec=(_ii!=null)?miSec(_ii):null;
      var p1=(e.p1||[]).filter(function(p){return sec==null||p[1]===sec;});
      var p2=(e.p2||[]).filter(function(p){return sec==null||p[1]===sec;});
      if(!p1.length)p1=e.p1||[]; if(!p2.length)p2=e.p2||[];
      p1.forEach(function(p){filas+=fchip("Prueba 1"+(sec==null&&e.p1.length>1?" · S"+p[1]:""),p[0]);});
      p2.forEach(function(p){filas+=fchip("Prueba 2"+(sec==null&&e.p2.length>1?" · S"+p[1]:""),p[0]);});
      if(e.fin==="?")filas+='<div class="evrow"><span>Examen final</span><span class="fecha">Por confirmar</span></div>';
      else if(e.fin)filas+=fchip("Examen final",e.fin);
      else if(!e.solo)filas+='<div class="evrow"><span>Examen final</span><span class="fecha">No aplica</span></div>';
      if(e.act)filas+='<div class="evrow"><span>Acumulativa</span><span class="fecha">'+_e(e.act)+"</span></div>";
    }
    return '<div class="pcardd"><div class="ph">'+_e(e.asig)+' <small>Nivel '+_e(e.niv)+(e.plan==="na"?" · Plan No Ajustado":"")+'</small></div>'+
      '<div class="pb">'+filas+"</div>"+(e.note?'<div class="pnote">'+_e(e.note)+"</div>":"")+"</div>";
  }
  var cuerpo;
  if(lista.length<=8){
    cuerpo=(mios?'<div class="nota">Mostrando <b>solo tus ramos inscritos</b> en Horarios ('+lista.length+'). El calendario completo está en la app.</div>':"")+
      '<div class="pgrid">'+lista.map(tarjeta).join("")+"</div>";
  }else{
    var filas="";
    lista.forEach(function(e){
      var fech=[];
      if(PRU_REG==="sem"){["e1","e2","e3"].forEach(function(k,i){(e[k]||[]).forEach(function(d){fech.push("Ev."+(i+1)+": "+_diaAb(d)+" "+d);});});if(e.noExam)fech.push("Sin examen");}
      else{
        (e.p1||[]).forEach(function(p){fech.push((p[1]!=null?"S"+p[1]+" ":"")+"1ª prueba: "+fmtOne(p[0]));});
        (e.p2||[]).forEach(function(p){fech.push((p[1]!=null?"S"+p[1]+" ":"")+"2ª prueba: "+fmtOne(p[0]));});
        if(e.fin==="?")fech.push("Examen: por confirmar"); else if(e.fin)fech.push("Examen: "+fmtOne(e.fin)); else if(!e.solo)fech.push("Examen: no aplica");
        if(e.act)fech.push("Acum.: "+e.act);
      }
      filas+="<tr><td>"+_e(e.asig)+(e.plan==="na"?' (No Ajustado)':"")+"</td><td>"+_e(e.niv)+(e.alt?" · alt.":"")+"</td><td>"+_e(fech.join(" · "))+(e.note?'<br><span style="font-size:9.5px;color:#6b6660">'+_e(e.note)+"</span>":"")+"</td></tr>";
    });
    cuerpo='<table><tr><th>Asignatura</th><th>Nivel</th><th>Fechas</th></tr>'+filas+"</table>";
  }
  imprimirDoc("Calendario de evaluaciones",_jLabel(),cuerpo);
  if(typeof logInteraccion==="function")logInteraccion("pruebas","descargar calendario");
}
