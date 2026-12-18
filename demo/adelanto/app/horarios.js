/* ═══ Normas por jornada ═══
   TECH (3er trimestre): Circular N°05/2026 del Consejo de Carrera.
   Jornadas semestrales: Reglamento General del Estudiante; sin coincidencias de horario.
   Cada documento y aviso cita la circular de la jornada del estudiante. */
function _esTech(){
  var j=null;
  try{ if(typeof curJornada!=="undefined") j=curJornada; }catch(e){}
  j=j||window.__jornada||null;
  return !j||j==="tech";
}
function _normasJornada(){
  if(_esTech()) return {
    a2:"Circular N°05/2026, art. 2 — deben inscribirse en primer término las asignaturas pendientes del nivel más bajo.", a3:"Circular N°05/2026, art. 3 — las asignaturas reprobadas que se oferten deben inscribirse obligatoriamente.", a4:"Circular N°05/2026, art. 4 — solo se aceptan solicitudes que cumplan íntegramente los prerrequisitos", a7:"Circular N°05/2026, art. 7 — se autoriza excepcionalmente una coincidencia, presencial o sincrónica, con límite del 50% de las horas semanales de ambas asignaturas.", a10:"Circular N°05/2026, art. 10 — máximo 30 SCT, sujeto a autorización",
    a8:"Circular N°05/2026, art. 8 — sin coincidencias",
    pie:"Verificaciones conforme a la <b>Circular N°05/2026</b> del Consejo de Carrera.",
    sct:"sobre el máximo de 30 del período (Circular N°05/2026, art. 10)",
    tope:"La <b>Circular N°05/2026</b> permite solicitar una coincidencia de hasta el 50%",
    circCorta:"La Circular N°05/2026", circRef:"Circular N°05/2026, art. 10",
    circLabel:"Circular N°05/2026", circDoc:"circ05"
  };
  /* Jornadas semestrales: el Reglamento General del Estudiante (art. 17 letras a y b,
     art. 19). En estas jornadas no se autorizan coincidencias de horario. */
  return {
    a2:"Reglamento General del Estudiante de Pregrado, art. 17 letra b — deben inscribirse las asignaturas pendientes del nivel más bajo que se dicten en el período.",
    a3:"Reglamento General del Estudiante de Pregrado, art. 19 — las asignaturas reprobadas deben cursarse en el período siguiente en que se dicten.",
    a4:"Reglamento General del Estudiante de Pregrado, art. 17 letra a — deben cumplirse los prerrequisitos del plan de estudios",
    a7:"En tu jornada no se autorizan coincidencias de horario.",
    a10:"Referencia de 30 SCT por período, sujeta a autorización de la Dirección de Carrera",
    a8:"sin coincidencias",
    pie:"Verificaciones conforme al <b>Reglamento General del Estudiante de Pregrado</b>.",
    sct:"sobre la referencia de 30 SCT del período",
    tope:"En tu jornada no se autorizan coincidencias de horario",
    circCorta:"La normativa de tu jornada", circRef:"referencia de la Carrera",
    circLabel:"", circDoc:""
  };
}
function docRespaldo(){
  var _NRM=_normasJornada();
  var mg=_mallaGrid();
  var det=_inscritosDetalle();
  var obs=_observaciones(det);

  /* ── Todas las verificaciones se calculan antes de escribir nada ── */
  var V={choques:[],solic:[],faltaPr:0,yaAprob:[],nNiv:0,tope:(mg.reg==="tri")?4:3,sct:0,excedeSCT:false,excedeNiv:false};
  if(det.length){
    for(var i=0;i<det.length;i++)for(var j=i+1;j<det.length;j++){
      if(sinClases(det[i].ses)||sinClases(det[j].ses))continue;
      var cr=cruceEntre(det[i].ses,det[j].ses);
      if(!cr)continue;
      var etq=_e(det[i].nombre)+" ↔ "+_e(det[j].nombre);
      var dd=cr.dias.map(function(x){return DIAS[x]||x;}).join(", ");
      if(cr.tipo==="solicitable"){
        V.solic.push({txt:etq,min:cr.min,dias:dd,t0:cr.t0,t1:cr.t1,
                      pct:Math.round(Math.max(cr.pctA,cr.pctB))});
      }else{
        V.choques.push(etq+" ("+dd+" "+cr.t0+"–"+cr.t1+" · "+cr.min+" min"+(cr.tipo==="presencial"?" presencial":" online, "+Math.round(Math.max(cr.pctA,cr.pctB))+"%")+")");
      }
    }
    V.faltaPr=det.filter(function(r){return r.prerreq===false;}).length;
    V.yaAprob=det.filter(function(r){return r.estado==="ok";});
    det.forEach(function(r){V.sct+=(r.cred||0);});
    var nivs={};det.forEach(function(r){if(r.nivel!=null)nivs[r.nivel]=1;});
    V.nNiv=Object.keys(nivs).length;
    /* Lectura restrictiva del art. 17: ningún ramo por sobre el nivel que cursa */
    try{
      var _a=_ancla();
      V.hayAvance=!!_a.hasAvance;
      V.limitado=!!_a.limitado;
      /* Sin avance declarado el nivel más bajo pendiente es, necesariamente, el 1:
         la verificación de niveles se hace igual, y el sello advierte que el
         avance no fue declarado. Así una selección de nivel 9 no puede pasar
         por "dentro del tope" solo porque el estudiante no marcó nada. */
      V.anclaN=_a.hasAvance?_a.anchor:1;
      V.techo=_a.hasAvance?_a.techo:(SIN_ADELANTO?1:V.tope);
      V.nivelesSel=Object.keys(nivs).map(Number).sort(function(a,b){return a-b;});
      V.fueraRango=det.filter(function(r){ return r.nivel!=null && (r.nivel>V.techo||r.nivel<V.anclaN); });
      V.adelantados=det.filter(function(r){ return r.nivel!=null && r.nivel>V.techo; });
      V.sinRegistrar=det.filter(function(r){ return r.preReg===false; });
    }catch(e){ V.adelantados=[]; V.fueraRango=[]; V.sinRegistrar=[]; V.hayAvance=false; V.nivelesSel=[]; }
    V.excedeSCT=V.sct>30;
    V.excedeNiv=(V.nNiv>V.tope)||(V.fueraRango&&V.fueraRango.length>0);
  }
  /* Conteo total de observaciones: omisiones + verificaciones fallidas */
  var nObs=obs.total+(V.choques.length?1:0)+(V.faltaPr?1:0)+(V.yaAprob.length?1:0)+(V.excedeSCT?1:0)+(V.excedeNiv?1:0)+((V.sinRegistrar&&V.sinRegistrar.length)?1:0);

  var sello;
  if(!det.length){
    sello='<div class="sello alerta">⚠ DOCUMENTO INCOMPLETO — el estudiante no ha seleccionado los ramos que solicita inscribir.</div>';
  }else if(!V.hayAvance){
    sello='<div class="sello alerta">⚠ SIN AVANCE DECLARADO — el estudiante no registró en la aplicación qué asignaturas tiene aprobadas o reprobadas. '+
      '<b>Las verificaciones de esta solicitud no son concluyentes</b> y deben contrastarse íntegramente con el registro académico.</div>';
    nObs=Math.max(nObs,1);
  }else if(nObs===0&&V.solic.length){
    sello='<div class="sello sol">📝 REQUIERE AUTORIZACIÓN — la selección cumple todas las directrices, pero incluye '+V.solic.length+' tope'+(V.solic.length===1?"":"s")+
      ' de horario que la normativa permite solicitar. Detalle en la sección 3.</div>';
  }else if(nObs===0){
    sello='<div class="sello ok">✓ SIN OBSERVACIONES — la selección cumple todas las verificaciones de la aplicación y no omite ramos prioritarios con oferta.</div>';
  }else{
    sello='<div class="sello alerta">⚠ '+nObs+(nObs===1?' OBSERVACIÓN':' OBSERVACIONES')+' — la solicitud no cumple todas las directrices de toma de carga. Revisar la sección 3 antes de autorizar.</div>';
  }

  var cuerpo=sello+'<h2>1 · Situación curricular declarada</h2>'+
    '<div class="res"><div><b>'+mg.ap+'</b> aprobadas</div><div><b>'+mg.rep+'</b> reprobadas</div><div><b>'+mg.pen+'</b> pendientes</div><div>Malla: <b>'+mg.plan+'</b></div></div>'+
    '<div class="leg"><span><i style="background:#def0e3;border-color:#1f7a48"></i>Aprobada</span><span><i style="background:#fbe0dc;border-color:#a33"></i>Reprobada</span><span><i style="background:#f6f3ec"></i>Pendiente</span></div>'+
    mg.html+
    '<div class="nota">Avance <b>declarado por el estudiante</b> en la app. '+(mg.pref==="S"?"S = semestre":"N = nivel trimestral")+' · nombres abreviados por espacio; el detalle completo está en UApp.</div>';
  cuerpo+='<h2>2 · Ramos que solicita inscribir</h2>';
  if(!det.length){
    cuerpo+='<div class="nota">El estudiante aún no seleccionó secciones en <b>Horario</b>. Este documento debe generarse con la combinación elegida.</div>';
  }else{
    var filas="";det.forEach(function(r){
      var pr=(r.estado==="ok")?'<span class="tag alerta">✗ ya aprobado</span>'
             :(r.prerreq===null)?"—"
             :(!r.preReg)?'<span style="color:#6b6660">— sin registrar</span>'
             :(r.prerreq?'<span class="tag si">✓ cumple</span>':'<span class="tag alerta">✗ revisar</span>');
      var esAuto=sinClases(r.ses);
      var hor=esAuto?'<i style="color:#6b6660">Sin horario de clases · actividad autónoma</i>'
              :_e(r.ses.map(function(se){return (DIAS[se[0]]||se[0]).slice(0,3)+" "+se[1]+"–"+se[2];}).join(" · ")||"—");
      var nrcTxt=(r.nrc&&r.nrc.length)?r.nrc.join(" / "):'<span style="color:#a33">por asignar</span>';
      var modTxt=(r.mods&&r.mods.length)?' <span style="font-size:9px;color:#6b6660">'+_e(r.mods.join("+"))+"</span>":"";
      var anio=(r.nivel!=null)?Math.ceil(r.nivel/(mg.reg==="tri"?3:2)):null;
      filas+="<tr><td><b>"+nrcTxt+"</b>"+modTxt+"</td><td>"+_e(r.nombre)+"</td><td>"+_e(r.nivel==null?"—":r.nivel)+(anio?'<br><span style="font-size:9px;color:#6b6660">'+anio+"º año</span>":"")+"</td><td>"+_e(r.cred||"—")+"</td><td>"+hor+"</td><td>"+pr+"</td></tr>";
    });
    cuerpo+='<table><tr><th style="width:64px">NRC</th><th>Asignatura</th><th>Nivel</th><th>SCT</th><th>Horario</th><th>Prerrequisitos</th></tr>'+filas+"</table>"+
      '<div class="nota">El <b>NRC</b> es el código con el que se inscribe cada sección en el sistema de la Universidad. Cuando un ramo tiene dos, corresponden a sus componentes presencial y online: se inscriben ambos.</div>';

    var regla=(mg.reg==="tri")?"Res. de Rectoría 009/2024, art. 17 (régimen trimestral)":"Reglamento General del Estudiante, art. 17 (régimen semestral)";
    cuerpo+='<h2>3 · Verificaciones de la aplicación</h2><table>'+
      '<tr><td>Coincidencias de horario no autorizables</td><td>'+(V.choques.length?'<span class="tag alerta">✗ '+V.choques.join(" · ")+'</span>':'<span class="tag si">✓ Ninguna</span>')+"</td></tr>"+
      (V.solic.length?'<tr><td><b>Coincidencia horaria que requiere autorización</b><br><span style="font-size:9.6px;color:#6b6660">'+_NRM.a7+'</span></td><td>'+
        '<span class="tag sol">📝 '+V.solic.length+' por autorizar</span><ul class="obs">'+
        V.solic.map(function(s){return "<li>"+s.txt+"<br><span style='color:#6b6660'>"+s.dias+" "+s.t0+"–"+s.t1+" · "+s.min+" min · "+s.pct+"% de la asignatura · dentro del 50% permitido</span></li>";}).join("")+
        "</ul></td></tr>":"")+
      (!V.hayAvance?'<tr><td><b>Avance curricular declarado</b><br><span style="font-size:9.6px;color:#6b6660">Sin él, la aplicación no puede comprobar prerrequisitos, niveles ni asignaturas reprobadas pendientes.</span></td><td><span class="tag alerta">✗ No fue declarado</span></td></tr>':"")+
      '<tr><td>Prerrequisitos según el avance declarado<br><span style="font-size:9.6px;color:#6b6660">'+_NRM.a4+'</span></td><td>'+(V.faltaPr?'<span class="tag alerta">✗ '+V.faltaPr+' ramo(s) por revisar</span>':(V.hayAvance?'<span class="tag si">✓ Todos cumplen</span>':'<span style="color:#6b6660">— no verificable sin avance declarado</span>'))+"</td></tr>"+
      ((V.sinRegistrar&&V.sinRegistrar.length)?'<tr><td><b>Asignaturas sin prerrequisitos registrados en la aplicación</b><br><span style="font-size:9.6px;color:#6b6660">La verificación automática no alcanza a estas: deben revisarse contra el plan de estudios.</span></td><td>'+
        '<span class="tag alerta">✗ '+V.sinRegistrar.length+'</span><ul class="obs">'+V.sinRegistrar.map(function(r){return "<li>"+_e(r.nombre)+" (nivel "+r.nivel+")</li>";}).join("")+"</ul></td></tr>":"")+
      '<tr><td><b>Ramos solicitados que ya figuran aprobados en el avance declarado</b><br><span style="font-size:9.6px;color:#6b6660">Inconsistencia entre lo declarado y lo solicitado: revisar con el registro académico.</span></td><td>'+
        (V.yaAprob.length?'<span class="tag alerta">✗ '+V.yaAprob.length+'</span><ul class="obs">'+V.yaAprob.map(function(r){return "<li>"+_e(r.nombre)+"</li>";}).join("")+"</ul>":'<span class="tag si">✓ Ninguno</span>')+"</td></tr>"+
      '<tr><td><b>Niveles solicitados</b>: '+(V.nivelesSel&&V.nivelesSel.length?V.nivelesSel.join(", "):"—")+
        ' &nbsp;·&nbsp; <b>permitido</b>: '+(V.anclaN===V.techo?("nivel "+V.anclaN):("niveles "+V.anclaN+" a "+V.techo))+
        '<br><span style="font-size:9.6px;color:#6b6660">'+_e(regla)+
        '. Se cuenta desde el nivel más bajo con asignaturas pendientes'+(V.hayAvance?"":" (sin avance declarado se toma el nivel 1)")+
        '. El rango está previsto para recuperar asignaturas pendientes, no para adelantar niveles superiores al que se cursa.</span></td><td>'+
        (V.fueraRango&&V.fueraRango.length
          ? '<span class="tag alerta">✗ '+V.fueraRango.length+' fuera del rango permitido</span><ul class="obs">'+
            V.fueraRango.map(function(r){return "<li>"+_e(r.nombre)+" — nivel "+r.nivel+"</li>";}).join("")+"</ul>"
          : (V.nNiv>V.tope?'<span class="tag alerta">✗ Excede el máximo de '+V.tope+' niveles</span>':'<span class="tag si">✓ Dentro del rango</span>'))+"</td></tr>"+
      '<tr><td>Créditos seleccionados<br><span style="font-size:9.6px;color:#6b6660">'+_NRM.a10+'</span></td><td><b>'+V.sct+' SCT</b>'+(V.excedeSCT?' <span class="tag alerta">— sobre el máximo de 30 SCT</span>':' <span class="tag si">✓ dentro del máximo</span>')+"</td></tr>"+
      '<tr><td><b>Ramos reprobados con oferta que no está reinscribiendo</b><br><span style="font-size:9.6px;color:#6b6660">'+_NRM.a3+'</span></td><td>'+
        (obs.repro.length
          ? '<span class="tag alerta">✗ '+obs.repro.length+' omitido'+(obs.repro.length===1?"":"s")+'</span><ul class="obs">'+obs.repro.map(function(c){return "<li>"+_e(c.n)+" ("+(mg.pref==="S"?"semestre ":"nivel ")+c.t+")</li>";}).join("")+"</ul>"
          : '<span class="tag si">✓ Ninguno</span>')+"</td></tr>"+
      '<tr><td><b>Ramos pendientes del '+(mg.pref==="S"?"semestre":"nivel")+' más atrasado que no incluye</b><br><span style="font-size:9.6px;color:#6b6660">'+_NRM.a2+'</span></td><td>'+
        (obs.atras.length
          ? '<span class="tag alerta">✗ '+obs.atras.length+' sin inscribir</span><ul class="obs">'+obs.atras.map(function(c){return "<li>"+_e(c.n)+"</li>";}).join("")+"</ul>"
          : '<span class="tag si">✓ Ninguno</span>')+"</td></tr></table>"+
      (function(){ var T=_tercerasGuardadas().filter(function(x){return det.some(function(r){return r.id===x;});});
         return T.length?'<div class="nota" style="border-left-color:#a33"><b>Tercera oportunidad declarada</b> ('+_NRM.a8+'): '+
           T.map(function(id){var r=det.filter(function(x){return x.id===id;})[0];return r?_e(r.nombre):"";}).filter(Boolean).join(", ")+'</div>':""; })()+
      (V.solic.length&&!nObs?'<div class="nota"><b>Lectura:</b> la selección respeta todas las directrices de toma de carga. El único punto pendiente es la autorización del tope de horario indicado, que la normativa contempla expresamente para el ciclo correspondiente. Corresponde a la Dirección de Carrera resolverlo.</div>':"")+
      (nObs?'<div class="nota"><b>Lectura de las observaciones:</b> la aplicación no impide presentar esta solicitud, pero deja constancia de lo que no calza con las directrices de toma de carga. Corresponde a la Dirección de Carrera resolver si autoriza la excepción.</div>':"");
  }
  try{ window.__lastRespaldo={det:det,V:V,obs:obs,nObs:nObs,mg:mg}; }catch(e){}
  var firma='<div class="firma"><div>Nombre del estudiante</div><div>RUT</div><div>Firma</div></div>';
  if(docRespaldo._silencioso)return;          /* solo se querían los cálculos */
  imprimirDoc("Respaldo de planificación de carga académica",_jLabel(),cuerpo,firma);
  if(typeof logInteraccion==="function")logInteraccion("planificador","descargar respaldo");
}
const BL_TECH=[["19:10","19:50"],["19:50","20:30"],["20:40","21:20"],["21:20","22:00"],["22:10","22:50"]];






const horList=document.getElementById("horList");
function buildTable(data,key,sel){
  const _m=t=>{const p=String(t).split(":");return (+p[0])*60+(+p[1]);};
  const idx=t=>BL.findIndex(b=>_m(b[0])===_m(t));
  /* fin de sesión: último bloque cuyo INICIO es < fin de la sesión (comparando por minutos) */
  const endIdx=t=>{let e=-1;BL.forEach((b,i)=>{if(_m(b[0])<_m(t))e=i;});return e;};
  let maxRow=0;
  const grid={};Object.keys(DIAS).forEach(d=>grid[d]=Array(BL.length).fill(null));
  data.forEach(([d,ini,fin,ramo,sala,profe,sid,nrc,mod])=>{if(mod==="Sin clases")return;const a=idx(ini);let b=endIdx(fin);if(a<0)return;if(b<a)b=a;maxRow=Math.max(maxRow,b);grid[d][a]={ramo,sala,profe,sid,nrc,mod,span:b-a+1};for(let k=a+1;k<=b;k++)grid[d][k]={cont:true};});
  /* recorte visual: primera y última fila con algún contenido (evita mostrar mañanas/tardes vacías) */
  let firstRow=0, lastRow=maxRow, found=false;
  for(let i=0;i<=maxRow;i++){const any=Object.keys(DIAS).some(d=>grid[d][i]);if(any){if(!found){firstRow=i;found=true;}lastRow=i;}}
  if(!found){firstRow=0;lastRow=-1;}
  /* Reparto de ancho: los días sin sesiones quedan angostos y los que sí tienen
     clases se reparten el espacio sobrante en partes iguales. */
  const _dias=Object.keys(DIAS);
  const _usado={}; _dias.forEach(d=>{_usado[d]=grid[d].some(c=>c);});
  const _nU=_dias.filter(d=>_usado[d]).length||_dias.length;
  const _nV=_dias.length-_nU;
  const _wV=5, _wU=(91-_wV*_nV)/_nU;
  let h='<div class="hwrap"><table class="hortbl"><colgroup><col style="width:9%">'+
        _dias.map(d=>'<col style="width:'+((_usado[d]||_nU===_dias.length)?_wU:_wV).toFixed(2)+'%">').join("")+
        '</colgroup><thead><tr><th class="th-h">Hora</th>';
  /* un día sin sesiones queda angosto: su encabezado va abreviado («Vie», «Sáb») para no montarse sobre el vecino */
  Object.entries(DIAS).forEach(([k,n])=>{const ang=!_usado[k]&&_nU!==_dias.length;h+=ang?`<th class="th-ang"><abbr title="${n}">${n.slice(0,3)}</abbr></th>`:`<th>${n}</th>`;});
  h+='</tr></thead><tbody>';
  for(let i=firstRow;i<=lastRow;i++){
    h+=`<tr><td class="th-h tm2">${BL[i][0]}<br>${BL[i][1]}</td>`;
    Object.keys(DIAS).forEach(d=>{const c=grid[d][i];if(c&&c.cont)return;if(c){const id=sel?((c.sid!=null)?c.sid:OFER[c.ramo]):undefined;const selc=sel&&id!=null;const on=selc&&insc[id]===key;h+=`<td rowspan="${c.span}" class="cell${selc?' selc':''}${on?' selon':''}"${selc?` data-id="${id}" data-key="${key}" tabindex="0" role="button" aria-pressed="${on?'true':'false'}" aria-label="${escHtml([c.ramo,c.nrc?('NRC '+c.nrc+(c.mod?' · '+c.mod:'')):(c.mod||''),(c.sala&&c.sala!=='—')?c.sala:'',(c.profe&&c.profe!=='—')?c.profe:''].filter(Boolean).join('. '))}. ${DIAS[d]} de ${BL[i][0]} a ${BL[i+c.span-1][1]}. ${on?'Seleccionado':'Tocar para seleccionar'}"`:''}>${on?'<span class="selck">✓</span> ':''}<span class="cr">${c.ramo}</span>${c.nrc?` <span class="cn">NRC ${c.nrc}${c.mod?" · "+c.mod:""}</span>`:(c.mod?` <span class="cn">${c.mod}</span>`:"")}${c.sala&&c.sala!=="—"?` <span class="cs">${c.sala}</span>`:""}${c.profe&&c.profe!=="—"?` <span class="cp">${c.profe}</span>`:""}</td>`;}else h+="<td></td>";});
    h+="</tr>";
  }
  return h+"</tbody></table></div>";
}
/* --- Contador informativo de carga inscrita (ramos + SCT), sin bloquear --- */
function nivelsOfInsc(){
  var mn=99,mx=0,any=false;
  Object.keys(insc).forEach(function(id){
    /* Diurno usa claves como "aj_n5_sec1"; TECH, como "n12s1", "n9pna" o "n5alt" */
    var k=insc[id];var m=/_n(\d+)_/.exec(k||"")||/^n(\d+)/.exec(k||"");
    if(m){var n=+m[1];if(n<mn)mn=n;if(n>mx)mx=n;any=true;}
  });
  return any?{min:mn,max:mx}:{min:0,max:0};
}
function creditsForSel(id,key){
  var na=(key&&key.indexOf("na_")===0);
  var m=na?CR_NOAJUST:CR_AJUSTADA;
  return (m&&m[id])||0;
}
function renderHorTally(){
  var box=document.getElementById("horTally");if(!box)return;
  var ids=Object.keys(insc).map(Number);
  if(!ids.length){box.style.display="none";return;}
  var n=ids.length, sct=0, faltan=0;
  ids.forEach(function(id){var c=creditsForSel(id,insc[id]);if(c>0)sct+=c;else faltan++;});
  var over=sct>30;
  var txt='<div class="htrow"><div class="htleft"><span class="htn">'+n+' '+(n===1?'ramo':'ramos')+'</span> · <span class="htc'+(over?' over':'')+'">'+sct+' SCT</span>';
  if(faltan>0)txt+=' <span class="htf">(+'+faltan+' sin crédito informado)</span>';
  txt+='</div><button type="button" id="horClear" class="htclear">🗑 Vaciar selección</button></div>';
  if(over)txt+='<div class="htover">El período permite inscribir hasta <b>30 SCT</b> ('+_normasJornada().circRef+'). Vas <b>'+(sct-30)+'</b> por sobre ese máximo.</div>';
  box.innerHTML=txt;box.style.display="block";
  var cb=document.getElementById("horClear");
  if(cb)cb.onclick=function(){
    if(!Object.keys(insc).length)return;
    insc={};saveInsc();
    if(typeof showHorMsg==='function')showHorMsg("🧹 Selección vaciada. Puedes empezar de nuevo.","info");
    refrescaHor();renderHorTally();
  };
}
let horMode="fit";
/* --- Detección de coincidencia horaria entre ramos piqueados (bloqueo total) --- */
function _pmH(t){const p=String(t).split(":");return (+p[0])*60+(+p[1]);}
function sessionsOf(id,key){const blk=HOR[key];if(!blk)return [];return blk.s.filter(se=>{const sid=(se[6]!=null)?se[6]:OFER[se[3]];return sid===id;});}
function overlaps(a,b){
  if(a&&a[8]==="Sin clases")return false;
  if(b&&b[8]==="Sin clases")return false;return a[0]===b[0] && _pmH(a[1])<_pmH(b[2]) && _pmH(b[1])<_pmH(a[2]);}
/* devuelve el primer ramo ya inscrito que choca con (id,key), o null */
/* Los electivos de formación general aparecen en el horario solo para recordar
   que hay que inscribirlos: son actividades autónomas, sin clase en sala.
   Por eso no ocupan el bloque y no pueden chocar con otro ramo. */
function sinClases(ses){ return Array.isArray(ses)&&ses.length>0&&ses.every(function(s){ return s[8]==="Sin clases"; }); }
/* Minutos semanales de una selección (para el criterio del 50%) */
function _minSem(ses){
  var t=0;(ses||[]).forEach(function(s){ if(s[8]!=="Sin clases")t+=_pmH(s[2])-_pmH(s[1]); });
  return t||1;
}
/* Clasifica el cruce entre dos ramos según las directrices de la Carrera:
   · presencial (lun–mié)  → no autorizable fuera de 5º año  → bloquea
   · online y ≤50% semanal de ambos → tope solicitable       → permite con aviso
   · online pero >50%      → deja una asignatura tapada      → bloquea */
function cruceEntre(mine,other){
  var pres=0,onl=0,dias={},t0=null,t1=null;
  for(var i=0;i<mine.length;i++)for(var j=0;j<other.length;j++){
    var s1=mine[i],s2=other[j];
    if(s1[8]==="Sin clases"||s2[8]==="Sin clases")continue;
    if(s1[0]!==s2[0])continue;
    var a=Math.max(_pmH(s1[1]),_pmH(s2[1])), b=Math.min(_pmH(s1[2]),_pmH(s2[2]));
    if(b>a){
      var esOnl=(s1[0]==="J"||s1[0]==="V");
      if(esOnl)onl+=b-a; else pres+=b-a;
      dias[s1[0]]=1;
      var f=function(m){return Math.floor(m/60)+":"+("0"+(m%60)).slice(-2);};
      if(t0===null||a<t0)t0=a; if(t1===null||b>t1)t1=b;
    }
  }
  if(pres+onl===0)return null;
  var pa=(pres+onl)/_minSem(mine)*100, pb=(pres+onl)/_minSem(other)*100;
  var f=function(m){return Math.floor(m/60)+":"+("0"+(m%60)).slice(-2);};
  var info={min:pres+onl,pres:pres,onl:onl,pctA:pa,pctB:pb,
            dias:Object.keys(dias),t0:f(t0),t1:f(t1)};
  /* Circular N°05/2026, art. 7: se autoriza excepcionalmente UNA coincidencia,
     presencial o sincrónica, con límite del 50% de las horas semanales de ambas. */
  info.tipo=(pa<=50&&pb<=50)?"solicitable":"excede";
  /* jornadas semestrales: no se autorizan coincidencias, de ningún tamaño */
  if(typeof _esTech==="function" && !_esTech()){ info.tipo="excede"; info.sinCoinc=true; }
  return info;
}
/* Topes ya presentes en la selección actual (Circular art. 7: máximo uno) */
function topesActuales(){
  var ids=Object.keys(insc).map(Number), out=[];
  for(var i=0;i<ids.length;i++)for(var j=i+1;j<ids.length;j++){
    var s1=sessionsOf(ids[i],insc[ids[i]]), s2=sessionsOf(ids[j],insc[ids[j]]);
    if(sinClases(s1)||sinClases(s2))continue;
    var c=cruceEntre(s1,s2);
    if(c&&c.tipo==="solicitable")out.push({a:(s1[0]&&s1[0][3])||"",b:(s2[0]&&s2[0][3])||"",min:c.min});
  }
  return out;
}
function clashOf(id,key){
  const mine=sessionsOf(id,key);
  if(sinClases(mine))return null;
  const ids=Object.keys(insc).map(Number);
  for(const oid of ids){
    if(oid===id)continue;
    const other=sessionsOf(oid,insc[oid]);
    if(sinClases(other))continue;
    var c=cruceEntre(mine,other);
    if(c){
      c.nm=(other[0]&&other[0][3])||"otro ramo";
      c.oid=oid;
      c.day=(c.dias.length?DIAS[c.dias[0]]:"");
      return c;
    }
  }
  return null;
}
function showHorMsg(txt,kind){
  let box=document.getElementById("horToast");
  if(!box){box=document.createElement("div");box.id="horToast";box.className="hortoast";box.setAttribute("role","alert");box.setAttribute("aria-live","assertive");document.body.appendChild(box);}
  box.className="hortoast "+(kind==="warn"?"tt-warn":"tt-info");
  box.innerHTML=txt;
  box.classList.remove("show");void box.offsetWidth;box.classList.add("show");
  clearTimeout(showHorMsg._t);showHorMsg._t=setTimeout(()=>{box.classList.remove("show");},4200);
}
function renderAllHor(filtro,encabezado){
  let h=(encabezado||""),ocultos=0;
  Object.keys(HOR).forEach(k=>{
    var ses=HOR[k].s;
    if(filtro){ ses=ses.filter(se=>filtro(k,se)); if(!ses.length){ocultos++;return;} }
    h+=`<div class="hgrp serif">${HOR[k].l}</div>`+buildTable(ses,k,true)+notaAutonomos(k,ses)+(HOR[k].note?`<div class="hnote">${HOR[k].note}</div>`:"");
  });
  if(filtro&&ocultos)h+=`<p class="u-nota u-ocultos">${ocultos===1?"Hay 1 bloque de horario más que no corresponde":"Hay "+ocultos+" bloques de horario más que no corresponden"} a tu situación. <button type="button" class="u-enlace" id="verTodosHor">Ver todos los horarios</button></p>`;
  horList.innerHTML=h;
  bindHorCells(horList);
  var _vt=document.getElementById("verTodosHor"); if(_vt)_vt.onclick=function(){ var b=document.getElementById("toAllHor"); if(b)b.click(); };
}
/* Ramos que se inscriben pero no tienen clase en sala: se listan aparte */
function notaAutonomos(k,ses){
  var vistos={},chips=[];
  (ses||[]).forEach(function(se){
    if(se[8]!=="Sin clases")return;
    var id=(se[6]!=null)?se[6]:(typeof OFER!=="undefined"?OFER[se[3]]:null);
    if(id==null||vistos[id])return; vistos[id]=1;
    var cr=(typeof creditsForSel==="function")?creditsForSel(id,k):0;
    var on=insc[id]===k;
    chips.push('<button type="button" class="autochip'+(on?" on":"")+'" data-id="'+id+'" data-key="'+k+'"'+
      ' aria-pressed="'+(on?"true":"false")+'">'+(on?'<span class="selck">✓</span> ':"")+escHtml(se[3])+
      (se[7]?' <span class="ac-nrc">NRC '+escHtml(se[7])+'</span>':"")+
      (cr?' <span class="ac-sct">'+cr+' SCT</span>':"")+'</button>');
  });
  if(!chips.length)return "";
  return '<div class="autobox"><b>Sin horario de clases</b> <span class="autobox-t">Actividades autónomas: se inscriben igual y suman créditos. Tócalas para marcarlas.</span>'+
         '<div class="autochips">'+chips.join("")+'</div></div>';
}
function bindHorCells(root){
  root.querySelectorAll(".autochip").forEach(function(b){
    b.onclick=function(){
      var id=+b.dataset.id,key=b.dataset.key;
      if(insc[id]===key){delete insc[id];}else{insc[id]=key;}
      saveInsc(); refrescaHor(); renderHorTally();
      if(typeof logInteraccion==="function")logInteraccion("horarios","inscribir ramo");
    };
  });
  root.querySelectorAll("td.selc").forEach(td=>{
    td.onclick=()=>{
    const id=+td.dataset.id,key=td.dataset.key;
    if(insc[id]===key){delete insc[id];saveInsc();refrescaHor();renderHorTally();return;}
    const cl=clashOf(id,key);
    if(cl&&cl.tipo==="solicitable"&&(esTercera(id)||esTercera(cl.oid))){
      showHorMsg(`⛔ <b>Sin coincidencias en tercera oportunidad.</b> Declaraste que cursas por tercera vez una de estas asignaturas. La Circular N°05/2026 no autoriza topes en ese caso.`,"warn");return;}
    if(cl&&cl.tipo==="solicitable"&&topesActuales().length>=1){
      showHorMsg(`⛔ <b>Solo se autoriza una coincidencia.</b> Ya tienes un tope entre <b>${topesActuales()[0].a}</b> y <b>${topesActuales()[0].b}</b>. ${_normasJornada().circCorta} permite un máximo de una, entre dos asignaturas.`,"warn");return;}
    if(cl&&cl.tipo==="excede"){
      showHorMsg(cl.sinCoinc
      ? `⛔ <b>Choca con ${cl.nm}</b> (${cl.dias.map(function(x){return (typeof DIAS!=="undefined"&&DIAS[x])||x;}).join(", ")}, ${cl.t0}–${cl.t1}). En tu jornada no se autorizan coincidencias de horario: quita uno de los dos ramos.`
      : `⛔ <b>El tope con ${cl.nm} es demasiado grande</b> (${cl.min} min, ${Math.round(Math.max(cl.pctA,cl.pctB))}% de una de las asignaturas). Se autoriza hasta el 50%: debes quitar el otro ramo.`,"warn");return;}
    insc[id]=key;saveInsc();refrescaHor();renderHorTally();
    if(cl&&cl.tipo==="solicitable"){
      var modo=(cl.pres>0&&cl.onl>0)?"parte presencial":(cl.pres>0?"presencial":"online");
      showHorMsg(`📝 <b>Tope de ${cl.min} min con ${cl.nm}</b> (${cl.day} ${cl.t0}–${cl.t1}, ${modo} · ${Math.round(Math.max(cl.pctA,cl.pctB))}% de la asignatura).<br>${_normasJornada().tope}: genera el respaldo en PDF desde el Planificador y preséntalo con tu solicitud.`,"info");}
    if(typeof logInteraccion==="function")logInteraccion("horarios","inscribir ramo");
    /* avisos flotantes informativos (no bloquean): exceso de créditos y exceso de niveles */
    var tot=0;Object.keys(insc).forEach(function(x){tot+=creditsForSel(+x,insc[x]);});
    var nivs=nivelsOfInsc();
    /* mismo cálculo que Horarios y el Planificador: régimen de la jornada y,
       si corresponde, la lectura restrictiva de la Carrera (no adelantar niveles) */
    var A=(typeof _ancla==="function")?_ancla():{hasAvance:false};
    var SCTMSG=`📊 Llevas <b>${tot} SCT</b>, ${_normasJornada().sct}. Puedes seguir explorando, pero inscribir sobre 30 requiere autorización.`;
    if(A.hasAvance && A.anchor!=null && A.techo!=null){
      if(nivs.max > A.techo){
        showHorMsg(`📚 Estás sobre el <b>tope de niveles</b>. Tu ramo más atrasado sin aprobar está en <b>nivel ${A.anchor}</b>, así que puedes inscribir hasta <b>nivel ${A.techo}</b>`+
          (A.limitado?` (la Carrera no autoriza adelantar niveles superiores al que cursas)`:` (${A.tope} niveles consecutivos)`)+
          `. Marcaste un ramo de <b>nivel ${nivs.max}</b>.`,"warn");
      }else if(tot>30){ showHorMsg(SCTMSG,"warn"); }
    }else{
      /* sin avance marcado: comparación aproximada entre lo marcado + advertencia */
      var TOPE=(A&&A.tope)||(_esTech()?4:3);
      if(nivs.max-nivs.min>TOPE-1){
        showHorMsg(`📚 Estás combinando ramos que abarcan <b>más de ${TOPE} niveles</b> (nivel ${nivs.min} y nivel ${nivs.max}). ⚠️ No tienes registrado tu avance en <b>Avance Curricular</b>, así que este cálculo es aproximado y podría no reflejar tu tope real.`,"warn");
      }else if(tot>30){ showHorMsg(SCTMSG,"warn"); }
    }
    };
    td.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();td.onclick();}};
  });
}
/* v2.15 · enlace «Todos los horarios» dentro de un texto: abre la misma ventana que el botón de arriba */
function enlaceTodosHor(){ return '<button type="button" class="u-enlace" data-abre="todos-hor">Todos los horarios</button>'; }
function atarEnlacesTodosHor(raiz){
  (raiz||document).querySelectorAll('.u-enlace[data-abre="todos-hor"]').forEach(function(b){
    b.onclick=function(){ var t=document.getElementById("toAllHor"); if(t)t.click(); };
  });
}
function renderMineHor(){
  const ids=Object.keys(insc).map(Number);
  if(!ids.length){
    horList.innerHTML='<div class="u-vacio"><b>Aún no marcas ramos.</b><span>Toca los que inscribiste en '+enlaceTodosHor()+' y aquí verás solo tu horario.</span></div>';
    atarEnlacesTodosHor(horList); return;
  }
  let ses=[];ids.forEach(id=>{const blk=HOR[insc[id]];if(!blk)return;blk.s.forEach(se=>{const sid=(se[6]!=null)?se[6]:OFER[se[3]];if(sid===id)ses.push(se);});});
  horList.innerHTML=`<div class="hgrp serif">Mi horario</div>`+buildTable(ses,null,false);
}
/* Vista principal: solo la oferta que el estudiante está en condiciones de tomar */
function renderFitHor(){
  if(window.__inscArchivada){
    window.__inscArchivada=false;
    try{ if(typeof showHorMsg==="function")showHorMsg("🗓️ Empezó un nuevo período: tu selección anterior se archivó. En <b>Avance Curricular</b> cuéntanos cómo te fue para actualizar tu avance.","info"); }catch(e){}
  }
  var P=_snap(), a=_ancla(), conf=_fitEstadoConfiable();
  var soloPlan=function(k){ return _bloqueAdmitido(k); };
  var etqPlan=(P.cur==="na")?"Plan No Ajustado":"Plan Ajustado";
  var notaPlan=(P.cur==="na")?' Como estás en el <b>Plan No Ajustado</b>, también puedes inscribir ramos ofrecidos para el Plan Ajustado.':'';
  var cab, filtro;

  if(!conf){
    cab='<p class="u-nota fitnote">Oferta del <b>'+etqPlan+'</b>, la malla que tienes activa. '+
        'Para afinarla por tu avance, revisa tu progreso en <b>Avance Curricular</b>.</p>';
    filtro=function(k){ return soloPlan(k); };
  }else if(!a.hasAvance){
    /* v2.15 · pide una acción: es un aviso (borde de color), con su enlace */
    cab='<div class="u-aviso">Para mostrarte <b>solo lo que puedes tomar</b>, primero marca tu avance en <b>Avance Curricular</b>: toca los ramos que ya aprobaste. '+
        'Por ahora ves toda la oferta del <b>'+etqPlan+'</b>.'+notaPlan+
        ' <button type="button" class="u-enlace" id="toMalla">Ir a Avance Curricular</button></div>';
    filtro=function(k){ return soloPlan(k); };
  }else{
    var hasta=(a.techo!=null?a.techo:(a.anchor+a.tope-1)), N=(a.pref==="S"?"semestre":"nivel");
    var rango=(a.anchor===hasta)?('el <b>'+N+' '+a.anchor+'</b>'):('desde el <b>'+N+' '+a.anchor+'</b> hasta el <b>'+N+' '+hasta+'</b>');
    var rangoCorto=(a.anchor===hasta)?('<b>'+N+' '+a.anchor+'</b>'):('<b>'+(N==="semestre"?"semestres":"niveles")+' '+a.anchor+' a '+hasta+'</b>');
    cab='<details class="u-mas fitnote"><summary>Oferta según tu avance: <b>'+etqPlan+'</b> · '+rangoCorto+'</summary><p>'+
        'Ves la oferta del '+etqPlan+' que puedes tomar: '+rango+'. '+
        'Se ocultan los ramos aprobados y los que aún no tienen prerrequisitos cumplidos; los reprobados sí aparecen.'+
        (a.limitado?' No se ofrecen asignaturas de niveles superiores al que cursas: el rango del art. 17 está previsto para recuperar lo pendiente, no para adelantar.':'')+
        notaPlan+'</p></details>';
    filtro=function(k,se){ return soloPlan(k) && _porQueNo(k,se,a)===null; };
  }

  renderAllHor(filtro,cab);
  var bm=document.getElementById("toMalla"); if(bm)bm.onclick=function(){go("malla");};
  if(!horList.querySelector("td.selc")){
    /* Distinguimos por qué quedó vacío: sin oferta de tu plan, o sin ramos que calcen con tu avance */
    var hayAlgo=false, hayOtroPlan=false;
    Object.keys(HOR).forEach(function(k){
      if(!HOR[k].s.length)return;
      if(_bloqueAdmitido(k))hayAlgo=true; else hayOtroPlan=true;
    });
    /* v2.15 · estado vacío: lo que no hay, en una frase; qué hacer, en pequeño y con el enlace a la oferta completa */
    var msg = !hayAlgo && hayOtroPlan
      ? '<b>Toda la oferta de este período corresponde al '+(P.cur==="na"?"Plan Ajustado":"Plan No Ajustado")+', distinto al que tienes seleccionado.</b>'+
        '<span>Si ese es tu plan, cámbialo en <b>Avance Curricular</b> con el botón de malla. También puedes ver la oferta completa en '+enlaceTodosHor()+'.</span>'
      : '<b>No quedan ramos disponibles con tu avance actual.</b>'+
        '<span>Revisa la oferta completa en '+enlaceTodosHor()+' o consulta en la Dirección de Carrera.</span>';
    horList.innerHTML=cab+'<div class="u-vacio">'+msg+'</div>';
    var bm2=document.getElementById("toMalla"); if(bm2)bm2.onclick=function(){go("malla");};
    atarEnlacesTodosHor(horList);
  }
  renderHorTally();
  renderMiniHor();
}
/* Casillas para declarar qué asignaturas se cursan por tercera vez */
function _bloqueTerceras(det){
  var rep=(det||[]).filter(function(r){ return r.estado==="no"; });
  if(!rep.length)return "";
  var T=_tercerasGuardadas();
  return '<div class="sb-3a"><b>¿Alguna de estas la cursas por tercera vez?</b>'+
    '<span>La Circular N°05/2026 no autoriza coincidencias de horario en asignaturas de tercera oportunidad.</span>'+
    rep.map(function(r){
      return '<label class="sb-ck"><input type="checkbox" class="ck3" data-id="'+r.id+'"'+(T.indexOf(r.id)>=0?' checked':'')+'> '+escHtml(r.nombre)+'</label>';
    }).join("")+'</div>';
}
function pintaSolicitud(){
  var box=document.getElementById("solicBox"); if(!box)return;
  /* el formulario y la ventana son de TECH: las otras jornadas no lo ven */
  if(!_esTech()||!solicitudVigente()||!Object.keys(insc).length){ box.style.display="none"; box.innerHTML=""; return; }
  var det=_inscritosDetalle();
  box.style.display="";
  box.innerHTML='<div class="solicbox">'+
    '<div class="sb-t">📤 ¿No pudiste inscribir estos ramos en el sistema?</div>'+
    '<p class="sb-p">Si alguno no te aparece disponible o tiene un tope de horario, puedes pedirlo por <b>toma de carga manual</b>. '+
    'UApp llena el formulario de la Carrera con tu selección y el resultado de las verificaciones.</p>'+
    '<ol class="sb-l"><li><b>Descarga tu respaldo</b> con el botón <b>PDF</b> de más arriba.</li>'+
    '<li><b>Envía la solicitud</b>: el formulario se abre con tus '+det.length+' ramo(s) ya marcados.</li>'+
    '<li><b>Adjunta el PDF</b> en el formulario y envía.</li></ol>'+
    _bloqueTerceras(det)+
    '<label class="sb-rut" for="inpRut">Tu RUT <span>(sin puntos ni guión; se recuerda solo mientras la app está abierta y sale de ella únicamente dentro del formulario de la Carrera, al enviar)</span></label>'+
    '<input id="inpRut" class="sb-in" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="Ej.: 111111111" value="'+escHtml(_rutGuardado())+'">'+
    '<button type="button" class="mSwBtn sb-btn" id="btnSolic">📤 Enviar solicitud</button>'+
    '<div class="sb-n">Revisa que tu avance en <b>Avance Curricular</b> esté al día antes de enviar: el documento lo declara tal como lo marcaste.</div>'+
    '</div>';
  box.querySelectorAll(".ck3").forEach(function(c){
    c.onchange=function(){
      var T=_tercerasGuardadas(), id=+c.dataset.id, i=T.indexOf(id);
      if(c.checked){ if(i<0)T.push(id); } else if(i>=0)T.splice(i,1);
      _guardaTerceras(T);
      if(typeof refrescaHor==="function")refrescaHor();
      pintaSolicitud();
    };
  });
  var inp=document.getElementById("inpRut");
  if(inp)inp.oninput=function(){ inp.value=inp.value.replace(/[^0-9kK]/g,""); _guardaRut(inp.value); };
  var listo=!!(SOLICITUD.campos&&SOLICITUD.campos.anio1);
  if(!listo){
    var n=document.createElement("div"); n.className="sb-n";
    n.innerHTML="⚠️ El formulario de la Carrera todavía no está enlazado: se abrirá en blanco y tendrás que marcar tus ramos a mano. El resumen de verificación queda en el respaldo PDF.";
    box.querySelector(".solicbox").appendChild(n);
  }
  var b=document.getElementById("btnSolic");
  if(b)b.onclick=function(){
    try{
      if(inp)_guardaRut(inp.value);
      var u=_urlSolicitud();
      if(typeof logInteraccion==="function")logInteraccion("planificador","solicitar toma de carga");
      if(window.__solicLarga&&typeof showHorMsg==="function")
        showHorMsg("⚠️ <b>Tienes muchos ramos seleccionados</b>: es posible que el formulario se abra sin marcar. Revísalo y completa las casillas que falten.","warn");
      window.open(u,"_blank","noopener");
    }catch(e){ if(typeof showHorMsg==="function")showHorMsg("No se pudo abrir el formulario. Inténtalo de nuevo.","warn"); }
  };
}
function refrescaHor(){
  /* Si la ventana de oferta completa está abierta, se repinta para reflejar la marca */
  if(typeof allHorModal!=="undefined"&&allHorModal&&allHorModal.style.display==="flex")pintaAllHor();
  if(horMode==="mine"){renderMineHor();renderMiniHor();return;}
  if(horMode==="fit"){renderFitHor();return;}
  renderAllHor();renderMiniHor();
}
function renderHorView(mode){
  horMode=mode;
  document.querySelectorAll("#horSeg button").forEach(b=>b.classList.toggle("on",b.dataset.h===mode));
  const hint=document.getElementById("horHint");if(hint)hint.style.display=(mode==="mine")?"none":"";
  if(mode==="fit"){renderFitHor();}
  else{renderMineHor();var box=document.getElementById("horTally");if(box)box.style.display="none";renderMiniHor();}
}
document.querySelectorAll("#horSeg button").forEach(b=>b.onclick=()=>renderHorView(b.dataset.h));

/* ---------- Todos los horarios (oferta completa, en ventana) ---------- */
var allHorModal=document.getElementById("allHorModal");
function pintaAllHor(){
  var box=document.getElementById("allHorList"); if(!box)return;
  var h="";
  Object.keys(HOR).forEach(function(k){
    h+='<div class="hgrp serif">'+HOR[k].l+'</div>'+buildTable(HOR[k].s,k,true)+notaAutonomos(k,HOR[k].s)+(HOR[k].note?'<div class="hnote">'+HOR[k].note+'</div>':"");
  });
  box.innerHTML=h;
  bindHorCells(box);
}
function abrirAllHor(){
  if(!allHorModal)return;
  pintaAllHor();
  allHorModal.style.display="flex";
  var x=document.getElementById("allHorX"); if(x)x.focus();
  if(typeof logInteraccion==="function")logInteraccion("horarios","ver oferta completa");
}
function cerrarAllHor(){ if(allHorModal)allHorModal.style.display="none"; }
(function(){
  var b=document.getElementById("toAllHor"); if(b)b.onclick=abrirAllHor;
  var x=document.getElementById("allHorX"); if(x)x.onclick=cerrarAllHor;
  if(allHorModal)allHorModal.onclick=function(e){ if(e.target===allHorModal)cerrarAllHor(); };
})();

/* ---------- Miniatura del horario que se va armando ---------- */
var MINI_COL=["#8b0c0c","#1f6b3a","#1d4ed8","#c79a3e","#7c3aed","#0e7490","#b45309","#be185d"];
var miniOculta=false;
function _mmin(t){var p=String(t).split(":");return (+p[0])*60+(+p[1]);}
function _iniBL(t){for(var i=0;i<BL.length;i++)if(_mmin(BL[i][0])===_mmin(t))return i;return -1;}
function _finBL(t){var e=-1;for(var i=0;i<BL.length;i++)if(_mmin(BL[i][0])<_mmin(t))e=i;return e;}
function renderMiniHor(){
  var box=document.getElementById("miniHor"), pill=document.getElementById("miniPill");
  if(!box||!pill)return;
  var sec=document.getElementById("hor");
  var enHor=sec&&sec.style.display!=="none";
  var ids=Object.keys(insc).map(Number);
  if(!enHor||horMode!=="fit"||!ids.length){ box.classList.remove("on"); pill.classList.remove("on"); return; }
  if(miniOculta){ box.classList.remove("on"); pill.classList.add("on"); return; }
  pill.classList.remove("on");

  var dias=Object.keys(DIAS);
  var grid={}; dias.forEach(function(d){ grid[d]=Array(BL.length).fill(null); });
  var ci=0;
  ids.forEach(function(id){
    var blk=HOR[insc[id]]; if(!blk)return;
    var col=MINI_COL[(ci++)%MINI_COL.length];
    blk.s.forEach(function(se){
      var sid=_sidSes(se); if(sid!==id)return;
      var a=_iniBL(se[1]), b=_finBL(se[2]); if(a<0)return; if(b<a)b=a;
      for(var i=a;i<=b;i++){ if(grid[se[0]])grid[se[0]][i]=col; }
    });
  });
  var pri=-1,ult=-1;
  for(var i=0;i<BL.length;i++){ if(dias.some(function(d){return grid[d][i];})){ if(pri<0)pri=i; ult=i; } }
  if(pri<0){ box.classList.remove("on"); pill.classList.remove("on"); return; }

  var g='<div class="mgd" style="grid-template-columns:repeat('+dias.length+',1fr)">';
  dias.forEach(function(d){ g+='<div class="mgh">'+String(DIAS[d]).slice(0,1)+'</div>'; });
  for(var f=pri;f<=ult;f++){
    dias.forEach(function(d){
      var c=grid[d][f];
      g+='<div class="mgc"'+(c?' style="background:'+c+'"':"")+'></div>';
    });
  }
  g+='</div>';
  document.getElementById("miniGrid").innerHTML=g;
  document.getElementById("miniTit").textContent="Tu horario · "+ids.length;
  var tot=0; ids.forEach(function(x){ tot+=creditsForSel(+x,insc[x]); });
  document.getElementById("miniPie").textContent=tot+" SCT · ver completo";
  box.classList.add("on");
}
(function(){
  var x=document.getElementById("miniX");
  if(x)x.onclick=function(){ miniOculta=true; renderMiniHor(); };
  var p=document.getElementById("miniPill");
  if(p)p.onclick=function(){ miniOculta=false; renderMiniHor(); };
  var pie=document.getElementById("miniPie");
  if(pie)pie.onclick=function(){ renderHorView("mine"); };
})();

/* Planificador de carga */
const OFER_TECH={"Teoría de la Ley y las Personas":7,"Historia Institucional de Chile":5,"Historia y Evolución de las Instituciones":6,"Comunicación y Argumentación":8,"Teoría del Proceso":17,"Teoría de la Reacción Penal":19,"Derecho Constitucional Orgánico":18,"Aprendizaje Activo":20,"Fuentes de las Obligaciones":28,"Delitos en Particular II":30,"Derecho Individual del Trabajo":29,"Desarrollo Personal y Plan de Vida":31,"Contratación Mercantil":41,"Derecho Procesal Penal":43,"Derecho Sucesorio":40,"Derecho Administrativo I":42,"Derecho Sociedades":38,"Responsabilidad Social e Innovación":35,"Recursos":50,"Optativo de Especialidad I":48,"Reorganización y Liquidación Patrimonial":49,"Derecho Tributario I":46,"Taller de Integración III":54,"Seminario de Investigación Jurídica":51,"Redacción Forense":null,"Introducción al Derecho":3,"Historia del Derecho":1,"Derecho Político":2,"Procedimientos Civiles de Cognición":26};
/* ===== Rejilla y horario DIURNO (Primavera) — generado desde el Excel oficial ===== */
var BL_DIURNO=[["8:00", "8:40"], ["8:40", "9:20"], ["9:30", "10:10"], ["10:10", "10:50"], ["11:00", "11:40"], ["11:40", "12:20"], ["12:30", "13:10"], ["13:10", "13:50"], ["14:00", "14:40"], ["14:40", "15:20"], ["15:30", "16:10"], ["16:10", "16:50"], ["17:00", "17:40"], ["17:40", "18:20"], ["18:30", "19:10"], ["19:10", "19:50"]];

var HOR_DIURNO={
  "aj_n1_sec1_alt":{l:"1er año · Nivel 1 · Sección 1 · Alterna",plan:"aj",niv:1,alt:true,s:[["L", "8:00", "9:20", "Introducción al Derecho", "TEA SH-33", "PARADA SOTOMAYOR RICARDO", 3], ["L", "9:30", "10:50", "Historia del Derecho", "TEA SH-33", "KAUFHOLD CARRASCO RODOLFO", 1], ["L", "11:00", "12:20", "Derecho Político", "TEA SH-33", "SILVA PARRA GABRIELA", 2], ["L", "14:00", "15:20", "Introducción a la Economía", "TEA SH-33", "GARRIDO SUAZO MARCELO", 10], ["M", "8:00", "9:20", "Introducción a la Economía", "TEA SH-33", "GARRIDO SUAZO MARCELO", 10], ["M", "9:30", "12:20", "Historia y Ev. de las Instituciones Civiles", "TEA SH-33", "VERGARA MUÑOZ MARIA LUISA", 6], ["M", "12:30", "13:50", "Introducción al Derecho", "TEA SH-33", "PARADA SOTOMAYOR RICARDO", 3], ["X", "8:00", "9:20", "Introducción al Derecho", "TEA SH-33", "PARADA SOTOMAYOR RICARDO", 3], ["X", "11:00", "12:20", "Derecho Político", "TEA SH-33", "SILVA PARRA GABRIELA", 2], ["J", "9:30", "10:50", "Historia del Derecho", "TEA SH-33", "KAUFHOLD CARRASCO RODOLFO", 1]]},
  "aj_n2_sec1":{l:"1er año · Nivel 2 · Sección 1",plan:"aj",niv:2,alt:false,s:[["L", "8:00", "9:20", "Teoría de la Ley y las Personas", "TEA SH-41", "ARNOIUL SEGUEL MÓNICA", 7], ["L", "9:30", "10:50", "Teoría Constitucional", "TEA SH-41", "SILVA PARRA GABRIELA", 11], ["L", "11:00", "12:20", "Electivo de Comunicación II", "TEA SH-41", "—", 8], ["M", "8:00", "9:20", "Argumentación Jurídica y Debate", "TEA SH-41", "ALARCÓN ITURRIAGA ORLANDO", 12], ["M", "9:30", "10:50", "Historia Institucional de Chile", "TEA SH-41", "REINOSO ELGUEDA JORGE", 5], ["M", "11:00", "12:20", "Fundamentos Filosóficos del Derecho", "TEA SH-41", "REINOSO MÉNDEZ JORGE", 9], ["M", "12:30", "13:50", "Teoría de la Ley y las Personas", "TEA SH-41", "ARNOIUL SEGUEL MÓNICA", 7], ["X", "8:00", "9:20", "Teoría de la Ley y las Personas", "TEA SH-41", "ARNOIUL SEGUEL MÓNICA", 7], ["X", "9:30", "10:50", "Teoría Constitucional", "TEA SH-41", "SILVA PARRA GABRIELA", 11], ["X", "11:00", "12:20", "Historia Institucional de Chile", "TEA SH-41", "REINOSO ELGUEDA JORGE", 5], ["X", "12:30", "13:50", "Electivo de Comunicación II", "TEA SH-41", "—", 8], ["J", "8:00", "9:20", "Argumentación Jurídica y Debate", "TEA SH-41", "ALARCÓN ITURRIAGA ORLANDO", 12], ["J", "9:30", "10:50", "Teoría Constitucional", "TEA SH-41", "SILVA PARRA GABRIELA", 11], ["J", "11:00", "12:20", "Fundamentos Filosóficos del Derecho", "TEA SH-41", "REINOSO MÉNDEZ JORGE", 9]]},
  "aj_n2_sec2":{l:"1er año · Nivel 2 · Sección 2",plan:"aj",niv:2,alt:false,s:[["L", "8:00", "9:20", "Electivo de Comunicación II", "TEA SH-42", "—", 8], ["L", "9:30", "10:50", "Teoría de la Ley y las Personas", "TEA SH-42", "ARNOIUL SEGUEL MÓNICA", 7], ["L", "11:00", "12:20", "Teoría Constitucional", "TEA SH-42", "LAZO GUTIÉRREZ MAURICIO", 11], ["M", "8:00", "9:20", "Teoría Constitucional", "TEA SH-42", "LAZO GUTIÉRREZ MAURICIO", 11], ["M", "9:30", "10:50", "Teoría de la Ley y las Personas", "TEA SH-42", "ARNOIUL SEGUEL MÓNICA", 7], ["M", "11:00", "12:20", "Historia Institucional de Chile", "TEA SH-42", "REINOSO ELGUEDA JORGE", 5], ["M", "12:30", "13:50", "Argumentación Jurídica y Debate", "TEA SH-42", "ALARCÓN ITURRIAGA ORLANDO", 12], ["X", "8:00", "9:20", "Argumentación Jurídica y Debate", "TEA SH-42", "ALARCÓN ITURRIAGA ORLANDO", 12], ["X", "9:30", "10:50", "Fundamentos Filosóficos del Derecho", "TEA SH-42", "REINOSO MÉNDEZ JORGE", 9], ["X", "11:00", "12:20", "Teoría Constitucional", "TEA SH-42", "LAZO GUTIÉRREZ MAURICIO", 11], ["X", "12:30", "13:50", "Electivo de Comunicación II", "TEA SH-42", "—", 8], ["J", "8:00", "9:20", "Teoría de la Ley y las Personas", "TEA SH-42", "ARNOIUL SEGUEL MÓNICA", 7], ["J", "9:30", "10:50", "Fundamentos Filosóficos del Derecho", "TEA SH-42", "REINOSO MÉNDEZ JORGE", 9], ["J", "11:00", "12:20", "Historia Institucional de Chile", "TEA SH-42", "REINOSO ELGUEDA JORGE", 5]]},
  "aj_n2_sec3":{l:"1er año · Nivel 2 · Sección 3",plan:"aj",niv:2,alt:false,s:[["L", "12:30", "13:50", "Argumentación Jurídica y Debate", "TEA SH-41", "ALARCÓN ITURRIAGA ORLANDO", 12], ["L", "14:00", "15:20", "Electivo de Comunicación II", "TEA SH-41", "—", 8], ["L", "15:30", "16:50", "Teoría de la Ley y las Personas", "TEA SH-41", "ARNOIUL SEGUEL MÓNICA", 7], ["L", "17:00", "18:20", "Teoría Constitucional", "TEA SH-41", "ARÉVALO WADDINGTON SERGIO", 11], ["M", "12:30", "13:50", "Historia Institucional de Chile", "TEA SH-45", "REINOSO ELGUEDA JORGE", 5], ["M", "14:00", "15:20", "Teoría de la Ley y las Personas", "TEA SH-41", "ARNOIUL SEGUEL MÓNICA", 7], ["M", "15:30", "16:50", "Fundamentos Filosóficos del Derecho", "TEA SH-41", "REINOSO MÉNDEZ JORGE", 9], ["M", "17:00", "18:20", "Teoría Constitucional", "TEA SH-41", "ARÉVALO WADDINGTON SERGIO", 11], ["X", "12:30", "13:50", "Argumentación Jurídica y Debate", "TEA SH-45", "ALARCÓN ITURRIAGA ORLANDO", 12], ["X", "14:00", "15:20", "Fundamentos Filosóficos del Derecho", "TEA SH-41", "REINOSO MÉNDEZ JORGE", 9], ["X", "15:30", "16:50", "Electivo de Comunicación II", "TEA SH-41", "—", 8], ["X", "17:00", "18:20", "Teoría Constitucional", "TEA SH-41", "ARÉVALO WADDINGTON SERGIO", 11], ["J", "14:00", "15:20", "Teoría de la Ley y las Personas", "TEA SH-41", "ARNOIUL SEGUEL MÓNICA", 7], ["J", "15:30", "16:50", "Historia Institucional de Chile", "TEA SH-41", "REINOSO ELGUEDA JORGE", 5]]},
  "aj_n3_sec1_alt":{l:"2º año · Nivel 3 · Sección 1 · Alterna",plan:"aj",niv:3,alt:true,s:[["L", "8:00", "9:20", "Acto Jurídico", "TEA SH-45", "SEPÚLVEDA GÓMEZ RODRIGO", 13], ["X", "8:00", "9:20", "Acto Jurídico", "TEA SH-45", "SEPÚLVEDA GÓMEZ RODRIGO", 13], ["J", "8:00", "9:20", "Acto Jurídico", "TEA SH-45", "SEPÚLVEDA GÓMEZ RODRIGO", 13]]},
  "aj_n4_sec1":{l:"2º año · Nivel 4 · Sección 1",plan:"aj",niv:4,alt:false,s:[["L", "8:00", "10:50", "Taller de Integración I (Ev. Ciclo)", "TEA SH-43", "BRAVO ALARCÓN FERNANDO", 24], ["L", "11:00", "12:20", "Teoría de la Reacción Penal", "TEA SH-43", "GRANDON CASTRO JULIO CESAR", 19], ["L", "12:30", "13:50", "Teoría del Proceso", "TEA SH-34", "RODRÍGUEZ CAÑETE PAULA", 17], ["M", "10:10", "11:40", "Teoría de la Reacción Penal", "TEA SH-32", "GRANDON CASTRO JULIO CESAR", 19], ["M", "11:40", "13:50", "Bienes", "TEA SH-32", "MANOSALVA CARRASCO PAULINA", 21], ["X", "8:40", "10:50", "Bienes", "TEA SH-34", "MANOSALVA CARRASCO PAULINA", 21], ["X", "11:00", "12:20", "Derecho Internacional Público", "TEA SH-34", "VALLEJOS ROA LIZ", 23], ["X", "12:30", "13:50", "Teoría del Proceso", "TEA SH-34", "RODRÍGUEZ CAÑETE PAULA", 17], ["J", "9:30", "12:20", "Derechos y Garantías Constitucionales", "TEA SH-34", "VELOSO ANGULO JAIME", 22], ["J", "12:30", "13:50", "Teoría del Proceso", "TEA SH-34", "RODRIGUEZ CAÑETE PAULA", 17]]},
  "aj_n4_sec2":{l:"2º año · Nivel 4 · Sección 2",plan:"aj",niv:4,alt:false,s:[["L", "8:00", "9:20", "Derechos y Garantías Constitucionales", "TEA SH-44", "SILVA PARRA GABRIELA", 22], ["L", "9:30", "12:20", "Teoría de la Reacción Penal", "TEA SH-44", "FERNÁNDEZ RODRÍGUEZ CAMILA", 19], ["M", "8:00", "9:20", "Derechos y Garantías Constitucionales", "TEA SH-44", "SILVA PARRA GABRIELA", 22], ["M", "9:30", "11:40", "Bienes", "TEA SH-43", "MANOSALVA CARRASCO PAULINA", 21], ["M", "11:40", "13:50", "Teoría del Proceso", "TEA SH-43", "CAÑETE RODRÍGUEZ PAULA", 17], ["X", "8:00", "9:20", "Taller de Integración I (Ev. Ciclo)", "TEA SH-43", "BRAVO ALARCÓN FERNANDO", 24], ["X", "9:30", "10:50", "Derecho Internacional Público", "TEA SH-43", "VALLEJOS ROA LIZ", 23], ["X", "11:00", "13:10", "Bienes", "TEA SH-43", "MANOSALVA CARRASCO PAULINA", 21], ["J", "8:00", "9:20", "Taller de Integración I (Ev. Ciclo)", "TEA SH-43", "BRAVO ALARCÓN FERNANDO", 24], ["J", "9:30", "11:40", "Teoría del Proceso", "TEA SH-43", "CAÑETE RODRÍGUEZ PAULA", 17]]},
  "aj_n4_sec3":{l:"2º año · Nivel 4 · Sección 3",plan:"aj",niv:4,alt:false,s:[["L", "14:00", "15:20", "Bienes", "TEA SH-34", "SÁNCHEZ CARRASCO DANIEL", 21], ["L", "15:30", "16:50", "Derechos y Garantías Constitucionales", "TEA SH-34", "ARÉVALO WADDINGTON SERGIO", 22], ["L", "17:00", "19:10", "Teoría del Proceso", "TEA SH-34", "CONTRERAS LAGOS MANUEL", 17], ["M", "14:00", "15:20", "Bienes", "TEA SH-34", "SÁNCHEZ CARRASCO DANIEL", 21], ["M", "15:30", "16:50", "Taller de Integración I (Ev. Ciclo)", "TEA SH-34", "BRAVO ALARCÓN FERNANDO", 24], ["M", "17:00", "19:10", "Teoría del Proceso", "TEA SH-34", "CONTRERAS LAGOS MANUEL", 17], ["X", "14:00", "15:20", "Derecho Internacional Público", "TEA SH-34", "VALLEJOS ROA LIZ", 23], ["X", "15:30", "16:50", "Derechos y Garantías Constitucionales", "TEA SH-34", "ARÉVALO WADDINGTON SERGIO", 22], ["X", "17:00", "18:20", "Taller de Integración I (Ev. Ciclo)", "TEA SH-34", "BRAVO ALARCÓN FERNANDO", 24], ["X", "19:10", "19:50", "Teoría del Proceso", "—", "DURÁN FERNÁNDEZ CARLOS", 17], ["J", "14:40", "16:10", "Bienes", "TEA SH-34", "SÁNCHEZ CARRASCO DANIEL", 21], ["J", "16:10", "19:10", "Teoría de la Reacción Penal", "TEA SH-34", "LEIVA MARTÍNEZ HÉCTOR", 19]]},
  "aj_n4_sec4":{l:"2º año · Nivel 4 · Sección 4",plan:"aj",niv:4,alt:false,s:[["M", "10:10", "11:40", "Taller de Integración I (Ev. Ciclo)", "TEA SH-31", "RODRÍGUEZ CAÑETE PAULA", 24], ["X", "10:10", "11:40", "Taller de Integración I (Ev. Ciclo)", "TEA SH-31", "RODRÍGUEZ CAÑETE PAULA", 24], ["X", "19:10", "19:50", "Teoría del Proceso", "—", "DURÁN FERNÁNDEZ CARLOS", 17]]},
  "aj_n6_sec1":{l:"3er año · Nivel 6 · Sección 1",plan:"aj",niv:6,alt:false,s:[["L", "11:00", "12:20", "Electivo de Responsabilidad Social", "TEA SH-45", "—", 35], ["L", "14:00", "15:20", "Procedimientos de Ejecución y Cautela", "TEA SH-42", "OSORIO ULLOA REINALDO", 32], ["L", "15:30", "16:50", "Derecho Mercantil", "TEA SH-42", "KAUFHOLD CARRASCO RODOLFO", 33], ["L", "17:00", "18:20", "Fuentes de las Obligaciones", "TEA SH-42", "VENEGAS POBLETE RADY", 28], ["M", "14:00", "15:20", "Fuentes de las Obligaciones", "TEA SH-42", "VENEGAS POBLETE RADY", 28], ["M", "15:30", "16:50", "Procedimientos de Ejecución y Cautela", "TEA SH-42", "OSORIO ULLOA REINALDO", 32], ["M", "17:00", "19:10", "Delitos en Particular II", "TEA SH-42", "FERNÁNDEZ RODRÍGUEZ CAMILA", 30], ["X", "11:00", "12:20", "Electivo de Responsabilidad Social", "TEA SH-44", "—", 35], ["X", "14:00", "15:20", "Derecho Colectivo del Trabajo y Seg. Social", "TEA SH-42", "LARRAGUIBEL ARAVENA CRISTIAN", 34], ["X", "15:30", "16:50", "Procedimientos de Ejecución y Cautela", "TEA SH-42", "OSORIO ULLOA REINALDO", 32], ["X", "17:00", "18:20", "Fuentes de las Obligaciones", "TEA SH-42", "VENEGAS POBLETE RADY", 28], ["J", "14:00", "15:20", "Derecho Colectivo del Trabajo y Seg. Social", "TEA SH-42", "LARRAGUIBEL ARAVENA CRISTIAN", 34], ["J", "15:30", "16:50", "Derecho Mercantil", "TEA SH-42", "KAUFHOLD CARRASCO RODOLFO", 33], ["J", "17:00", "19:10", "Delitos en Particular II", "TEA SH-42", "FERNÁNDEZ RODRÍGUEZ CAMILA", 30]]},
  "aj_n6_sec2":{l:"3er año · Nivel 6 · Sección 2",plan:"aj",niv:6,alt:false,s:[["L", "13:10", "14:40", "Electivo de Responsabilidad Social", "TEA SH-44", "—", 35], ["L", "14:40", "16:10", "Fuentes de las Obligaciones", "TEA SH-44", "FUENTES QUIROZ CARLOS", 28], ["L", "16:10", "17:40", "Derecho Mercantil", "TEA SH-44", "MEZA OSSES GONZALO", 33], ["L", "17:40", "19:10", "Derecho Colectivo del Trabajo y Seg. Social", "TEA SH-44", "SÁEZ PAREDES FERNANDO", 34], ["M", "13:10", "14:40", "Procedimientos de Ejecución y Cautela", "TEA SH-44", "OSORIO ULLOA REINALDO", 32], ["M", "14:40", "16:10", "Fuentes de las Obligaciones", "TEA SH-44", "FUENTES QUIROZ CARLOS", 28], ["M", "17:00", "19:10", "Delitos en Particular II", "TEA SH-44", "TURRA LAGOS CLAUDIA", 30], ["X", "13:10", "14:40", "Electivo de Responsabilidad Social", "TEA SH-44", "—", 35], ["X", "14:40", "16:10", "Fuentes de las Obligaciones", "TEA SH-44", "FUENTES QUIROZ CARLOS", 28], ["X", "16:10", "17:40", "Derecho Mercantil", "TEA SH-44", "MEZA OSSES GONZALO", 33], ["X", "17:40", "19:10", "Derecho Colectivo del Trabajo y Seg. Social", "TEA SH-44", "SÁEZ PAREDES FERNANDO", 34], ["J", "14:00", "16:50", "Procedimientos de Ejecución y Cautela", "TEA SH-44", "OSORIO ULLOA REINALDO", 32], ["J", "17:00", "19:10", "Delitos en Particular II", "TEA SH-44", "TURRA LAGOS CLAUDIA", 30]]},
  "aj_n8_sec1":{l:"4º año · Nivel 8 · Sección 1",plan:"aj",niv:8,alt:false,s:[["L", "9:30", "12:20", "Taller de Integración II (Ev. Ciclo)", "TEA SH-31", "—", 47], ["L", "13:10", "16:10", "Optativo de Especialidad I", "TEA SH-45", "CELEDÓN BAEZA ANDRÉS", 48], ["L", "16:10", "17:40", "Derecho Sucesorio", "TEA SH-45", "CASTRO ESPINOZA NELSON", 40], ["L", "17:40", "19:10", "Derecho Administrativo II", "TEA SH-45", "HENRÍQUEZ BURGOS RAÚL", 45], ["M", "9:30", "12:20", "Taller de Integración II (Ev. Ciclo)", "TEA SH-45", "PACHECO CORNEJO HELLEN", 47], ["M", "15:30", "17:40", "Procedimientos Especiales Orales", "TEA SH-45", "VILLARROEL CRUZAT ROBINSON", 44], ["M", "17:40", "19:10", "Contratación Mercantil", "TEA SH-45", "MEZA OSSES GONZALO", 41], ["X", "14:00", "15:20", "Derecho Tributario I", "TEA SH-45", "MATURANA LANZA CARLOS", 46], ["X", "16:10", "17:40", "Derecho Sucesorio", "TEA SH-45", "CASTRO ESPINOZA NELSON", 40], ["X", "17:40", "19:10", "Derecho Administrativo II", "TEA SH-45", "HENRÍQUEZ BURGOS RAÚL", 45], ["J", "14:00", "15:20", "Derecho Tributario I", "TEA SH-45", "MATURANA LANZA CARLOS", 46], ["J", "15:30", "17:40", "Procedimientos Especiales Orales", "TEA SH-45", "VILLARROEL CRUZAT ROBINSON", 44], ["J", "17:40", "19:10", "Contratación Mercantil", "TEA SH-45", "MEZA OSSES GONZALO", 41]]},
  "na_n8_sec1":{l:"4º año · Nivel 8 · Sección 1 · No ajustada",plan:"na",niv:8,alt:false,s:[["L", "11:00", "12:20", "Electivo de Responsabilidad Social", "TEC SH-23", "—", 47], ["L", "14:00", "15:20", "Derecho Sucesorio", "TEA SH-31", "SAN JUAN TORRES MARCO", 42], ["L", "15:30", "17:40", "Procedimientos Especiales Orales (Ev. Ciclo)", "TEA SH-31", "ALARCÓN ITURRIAGA ORLANDO", 43], ["X", "11:00", "12:20", "Electivo de Responsabilidad Social", "TEA SH-45", "—", 47], ["X", "14:00", "15:20", "Derecho Sucesorio", "TEA SH-31", "SAN JUAN TORRES MARCO", 42], ["X", "15:30", "17:40", "Procedimientos Especiales Orales (Ev. Ciclo)", "TEA SH-43", "ALARCÓN ITURRIAGA ORLANDO", 43]]},
  "na_n9_sec1_alt":{l:"5º año · Nivel 9 · Sección 1 · Alterna · No ajustada",plan:"na",niv:9,alt:true,s:[["X", "17:40", "19:10", "Recursos", "TEA SH-43", "CONTRERAS LAGOS MANUEL", 48], ["J", "17:40", "19:10", "Recursos", "TEA SH-41", "CONTRERAS LAGOS MANUEL", 48]]},
  "na_n10_sec1_2":{l:"5º año · Nivel 10 · Sección 1 -2 · No ajustada",plan:"na",niv:10,alt:false,s:[["L", "14:00", "15:20", "Derecho Tributario II", "TEA SC-52", "MATURANA LANZA CARLOS", 57], ["L", "17:00", "18:20", "Optativo de Especialidad II", "TEA SC-52", "CELEDÓN BAEZA ANDRÉS", 54], ["M", "8:40", "10:10", "Taller de Litigación Avanzada (Ev. Ciclo)", "TEA SH-31", "FERNÁNDEZ RODRÍGUEZ CAMILA", 58], ["M", "14:00", "15:20", "Derecho Tributario II", "TEA SC-52", "MATURANA LANZA CARLOS", 57], ["M", "15:30", "16:50", "Reorganización y Liquidación Patrimonial", "TEA SC-52", "JAMARNE NIMER GABRIEL", 56], ["M", "17:00", "18:20", "Optativo de Especialidad I", "TEA SH-31", "NECULMAN MUÑOZ MARCELO", 53], ["X", "17:00", "18:20", "Reorganización y Liquidación Patrimonial", "TEA SH-33", "JAMARNE NIMER GABRIEL", 56], ["J", "9:30", "10:50", "Taller de Litigación Avanzada (Ev. Ciclo)", "TEA SH-31", "FERNÁNDEZ RODRÍGUEZ CAMILA", 58], ["J", "16:10", "17:40", "Optativo de Especialidad I", "TEA SH-33", "NECULMAN MUÑOZ MARCELO", 53], ["J", "17:40", "19:10", "Optativo de Especialidad II", "TEA SH-33", "CELEDÓN BAEZA ANDRÉS", 54]]}
};

var OFER_DIURNO={"Introducción al Derecho": 3, "Historia del Derecho": 1, "Derecho Político": 2, "Introducción a la Economía": 10, "Historia y Ev. de las Instituciones Civiles": 6, "Teoría de la Ley y las Personas": 7, "Teoría Constitucional": 11, "Electivo de Comunicación II": 8, "Argumentación Jurídica y Debate": 12, "Historia Institucional de Chile": 5, "Fundamentos Filosóficos del Derecho": 9, "Acto Jurídico": 13, "Taller de Integración I (Ev. Ciclo)": 24, "Teoría de la Reacción Penal": 19, "Teoría del Proceso": 17, "Bienes": 21, "Derecho Internacional Público": 23, "Derechos y Garantías Constitucionales": 22, "Electivo de Responsabilidad Social": 47, "Procedimientos de Ejecución y Cautela": 32, "Derecho Mercantil": 33, "Fuentes de las Obligaciones": 28, "Delitos en Particular II": 30, "Derecho Colectivo del Trabajo y Seg. Social": 34, "Taller de Integración II (Ev. Ciclo)": 47, "Optativo de Especialidad I": 53, "Derecho Sucesorio": 42, "Derecho Administrativo II": 45, "Procedimientos Especiales Orales": 44, "Contratación Mercantil": 41, "Derecho Tributario I": 46, "Procedimientos Especiales Orales (Ev. Ciclo)": 43, "Recursos": 48, "Derecho Tributario II": 57, "Optativo de Especialidad II": 54, "Taller de Litigación Avanzada (Ev. Ciclo)": 58, "Reorganización y Liquidación Patrimonial": 56};
/* ===== Rejilla y horario VESPERTINO REGULAR (Primavera 2026 · plan 201810) — generado desde el Excel oficial ===== */
var BL_VESP=[["8:00", "8:40"], ["8:40", "9:20"], ["9:30", "10:10"], ["10:10", "10:50"], ["11:00", "11:40"], ["11:40", "12:20"], ["12:30", "13:10"], ["13:10", "13:50"], ["14:00", "14:40"], ["14:40", "15:20"], ["15:30", "16:10"], ["16:10", "16:50"], ["17:00", "17:40"], ["17:40", "18:20"], ["18:30", "19:10"], ["19:10", "19:50"], ["19:50", "20:30"], ["20:40", "21:20"], ["21:20", "22:00"], ["22:10", "22:50"], ["22:50", "23:30"]];
var HOR_VESP={
  "na_n8_sec1":{l:"4\u00ba a\u00f1o \u00b7 Nivel 8 \u00b7 Secci\u00f3n 1 \u00b7 No ajustada",plan:"na",niv:8,alt:false,s:[["J", "19:10", "22:00", "Derecho Sucesorio", "TEE SH-37", "CASTRO ESPINOZA NELSON", 42]]},
  "na_n10_sec1":{l:"5\u00ba a\u00f1o \u00b7 Nivel 10 \u00b7 Secci\u00f3n 1 \u00b7 No ajustada",plan:"na",niv:10,alt:false,s:[["L", "19:10", "22:00", "Taller de Litigaci\u00f3n Avanzada (Ev. Ciclo)", "TEE SC-41", "RIVAS ARIAS VALESKA / FERN\u00c1NDEZ RODR\u00cdGUEZ CAMILA", 58], ["M", "19:10", "22:00", "Optativo de Especialidad II", "TEA SH-31", "HENR\u00cdQUEZ BURGOS RA\u00daL", 54], ["X", "19:10", "22:00", "Optativo de Especialidad I", "TEA SH-31", "NECULMAN MU\u00d1OZ MARCELO", 53], ["J", "19:10", "22:00", "Derecho Tributario II", "TEE SC-36", "LOYOLA MOLINA BORIS", 57], ["V", "19:10", "22:00", "Reorganizaci\u00f3n y Liquidaci\u00f3n Patrimonial", "TEE SC-36", "THIERS THIERS JEAN", 56]],note:"<b>Seminario de Tesis</b> no tiene bloque fijo en la rejilla: seg\u00fan el documento oficial se coordina <b>viernes o s\u00e1bado en sala virtual</b>."}
};
var OFER_VESP={"Derecho Sucesorio": 42, "Taller de Litigaci\u00f3n Avanzada (Ev. Ciclo)": 58, "Optativo de Especialidad II": 54, "Optativo de Especialidad I": 53, "Derecho Tributario II": 57, "Reorganizaci\u00f3n y Liquidaci\u00f3n Patrimonial": 56, "Seminario de Tesis": 55};
/* --- Punteros activos: el motor de horarios usa la rejilla/oferta de la jornada activa --- */
/* Período al que corresponde la oferta cargada de cada jornada.
   Cuando cambia (nuevo trimestre o semestre), la selección de secciones
   del período anterior deja de aplicar y se archiva sola. */
var PERIODO={ tech:"2026-T3", diurno:"2026-S2", vregular:"2026-S2" };
var BL=BL_TECH, HOR=HOR_TECH, OFER=OFER_TECH;
function setHorJornada(j){
  if(j==="diurno"){ BL=BL_DIURNO; HOR=HOR_DIURNO; OFER=OFER_DIURNO; }
  else if(j==="vregular"){ BL=BL_VESP; HOR=HOR_VESP; OFER=OFER_VESP; }
  else { BL=BL_TECH; HOR=HOR_TECH; OFER=OFER_TECH; }
  var jj=(j==="tech"||!j)?"tech":j;
  var base=(jj==="tech")?"insc_sec_v1":"insc_sec_"+jj+"_v1";
  INSC_KEY=base+"_"+PERIODO[jj];
  /* Selecciones de períodos anteriores: se archivan y se avisa una vez */
  try{
    var vieja=localStorage.getItem(base);
    if(vieja){
      var ant=JSON.parse(vieja||"{}");
      if(ant&&Object.keys(ant).length){
        localStorage.setItem(base+"_archivo",vieja);
        window.__inscArchivada=true;
      }
      localStorage.removeItem(base);
    }
    /* claves de otros períodos de esta misma jornada */
    for(var i=localStorage.length-1;i>=0;i--){
      var k=localStorage.key(i);
      if(k&&k.indexOf(base+"_")===0&&k!==INSC_KEY&&!/_archivo$/.test(k)){
        localStorage.setItem(base+"_archivo",localStorage.getItem(k)||"{}");
        localStorage.removeItem(k); window.__inscArchivada=true;
      }
    }
  }catch(e){}
  loadInsc();
  /* Y si algo guardado apunta a un bloque que ya no existe en la oferta, se descarta */
  try{
    var cambio=false;
    Object.keys(insc).forEach(function(id){ if(!HOR[insc[id]]){ delete insc[id]; cambio=true; } });
    if(cambio)saveInsc();
  }catch(e){}
  if(j==="diurno"){ EVALS=EVALS_SEM_VIE; PRU_REG="sem"; PRU_NOTE="Calendario oficial de evaluaciones · Primavera 2026. La jornada <b>Diurna</b> rinde los <b>viernes</b>. "+PRU_DIURNO_NOTE; }
  else if(j==="vregular"){ EVALS=EVALS_SEM_SAB; PRU_REG="sem"; PRU_NOTE="Calendario oficial de evaluaciones · Primavera 2026. La jornada <b>Vespertina</b> rinde los <b>sábados</b> (las evaluaciones de ciclo, SENA y entregas se rinden en la misma fecha en todas las jornadas). "+PRU_DIURNO_NOTE; }
  else { EVALS=EVALS_TECH; PRU_REG="tri"; PRU_NOTE=PRU_TECH_NOTE; }
  var pnt=document.getElementById("planNivTope");
  if(pnt)pnt.textContent=(j==="tech"||!j)?"4 niveles consecutivos":"3 niveles consecutivos";
}
/* ═══ Usar la propuesta del planificador ═══
   Reemplaza los ramos marcados en Horarios por los propuestos, con la misma
   secuencia que usa la app al marcar un ramo a mano. */
function _usarPropuesta(lista){
  lista=(lista||[]).filter(function(x){ return x && x.key && x.id!=null; });
  if(!lista.length) return;
  var antes=Object.keys(insc).length;
  if(antes && !confirm("Esto reemplaza tu selección actual ("+antes+(antes===1?" ramo":" ramos")+") por la propuesta. ¿Continuar?")) return;
  Object.keys(insc).forEach(function(k){ delete insc[k]; });
  lista.forEach(function(x){ insc[x.id]=x.key; });
  saveInsc();
  try{ refrescaHor(); }catch(e){}
  try{ renderHorTally(); }catch(e){}
  try{ if(typeof logInteraccion==="function") logInteraccion("planificador","usar propuesta"); }catch(e){}
  try{ showHorMsg("✅ Listo: marcamos en tu horario los "+lista.length+" ramos propuestos. Revísalos en «Mi horario».","info"); }catch(e){}
  try{ planPropose(); }catch(e){}
}
window.__usarPropuesta=_usarPropuesta;
function planProposeTECH(){
  const out=document.getElementById("planOut");if(!out)return;
  const maxDif=3, maxR=6;
  /* La oferta se lee de los ids que trae cada sesión y se evalúa contra la
     malla del alumno, igual que la vista "Disponibles para mí". */
  const P=_snap(), A=P[P.cur], C_=A.C||[], S_=A.S||{}, U_=A.U;
  const bId={}; C_.forEach(c=>{bId[c.id]=c;});
  const offById={};
  Object.keys(HOR).forEach(k=>{
    if(!_bloqueAdmitido(k))return;                       /* regla de planes de la Carrera */
    const alterno=/altern/i.test(HOR[k].l);              /* secciones alternas: solo repitentes */
    const g={}; HOR[k].s.forEach(se=>{(g[se[3]]=g[se[3]]||[]).push(se);});
    Object.keys(g).forEach(name=>{
      let id=(g[name][0][6]!=null)?g[name][0][6]:(typeof OFER!=="undefined"?OFER[name]:null);
      if(id==null)return;
      const idB=id;                                        /* id del ramo en la malla del bloque: es el que se inscribe */
      const mb=_planBloque(k);
      if(mb!==P.cur){                                    /* bloque de la otra malla: se traduce */
        let c0=null;(P[mb].C||[]).forEach(x=>{if(x.id===id)c0=x;});
        const eq=c0?_equivEn(c0,A):null;
        if(!eq)return;
        id=eq.id;
      }
      if(!bId[id])return;
      if(alterno&&S_[id]!=="no")return;   /* art. 6: alterna solo si la reprobó */
      (offById[id]=offById[id]||[]).push({label:HOR[k].l,sessions:g[name],key:k,idB:idB});
    });
  });
  const offIds=Object.keys(offById).map(Number);
  const pend=C_.filter(c=>S_[c.id]!=="ok");
  const anchor=pend.length?Math.min(...pend.map(c=>c.t)):1;
  const _pm=t=>{const p=String(t).split(":");return (+p[0])*60+(+p[1]);};
  const idxOf=t=>BL.findIndex(b=>_pm(b[0])===_pm(t)), endOf=t=>{let e=-1;BL.forEach((b,i)=>{if(_pm(b[0])<_pm(t))e=i;});return e;};
  const cellsOf=ss=>{const cs=[];ss.forEach(se=>{const a=idxOf(se[1]);let b=endOf(se[2]);if(a<0)return;if(b<a)b=a;for(let i=a;i<=b;i++)cs.push(se[0]+i);});return cs;};
  const _tch=(function(){ try{ var aa=_ancla(); return (aa.techo!=null)?aa.techo:(anchor+maxDif); }catch(e){ return anchor+maxDif; } })();
  let cand=offIds.map(id=>bId[id]).filter(c=>c&&c.id!==51&&S_[c.id]!=="ok"&&(function(){try{return U_(c);}catch(e){return true;}})()&&c.t<=_tch);
  cand.sort((a,b)=>{const ma=(S_[a.id]==="no"||a.t===anchor)?0:1,mb=(S_[b.id]==="no"||b.t===anchor)?0:1;return ma-mb||a.t-b.t||a.id-b.id;});
  const occ=new Set(),chosen=[],conf=[];
  for(const c of cand){if(chosen.length>=maxR)break;let placed=false;for(const o of offById[c.id]){const cs=cellsOf(o.sessions);if(cs.some(x=>occ.has(x)))continue;cs.forEach(x=>occ.add(x));chosen.push({c,o});placed=true;break;}if(!placed)conf.push(c);}

  /* Segunda pasada: los que quedaron fuera solo por horario pueden entrar igual si
     su tope es de los que la normativa permite solicitar (online y ≤50% de ambas).
     Se ofrecen aparte, porque exigen toma de carga manual. */
  const extra=[];
  if(chosen.length<maxR){
    for(const c of conf.slice()){
      if(chosen.length+extra.length>=maxR)break;
      let mejor=null;
      for(const o of (offById[c.id]||[])){
        var topes=[],ok=true;
        for(const el of chosen.concat(extra)){
          var cr=cruceEntre(o.sessions,el.o.sessions);
          if(!cr)continue;
          if(cr.tipo!=="solicitable"){ok=false;break;}
          topes.push({con:el.c.n,min:cr.min,dias:cr.dias.map(function(x){return DIAS[x]||x;}).join(", "),
                      t0:cr.t0,t1:cr.t1,pct:Math.round(Math.max(cr.pctA,cr.pctB))});
        }
        if(ok&&topes.length){ mejor={o:o,topes:topes}; break; }
      }
      if(mejor){
        extra.push({c:c,o:mejor.o,topes:mejor.topes});
        conf.splice(conf.indexOf(c),1);
      }
    }
  }
  const chosenIds=new Set(chosen.concat(extra).map(x=>x.c.id));
  const excl=[];
  offIds.map(id=>bId[id]).forEach(c=>{if(!c||c.id===51||S_[c.id]==="ok"||chosenIds.has(c.id))return;let r;if(!(function(){try{return U_(c);}catch(e){return true;}})())r="faltan prerrequisitos";else if(c.t-anchor>maxDif)r="supera el tope de niveles";else if(conf.includes(c))r="choca de horario con un ramo más antiguo";else r="quedó fuera por el máximo de ramos";excl.push({c,r});});
  excl.sort((a,b)=>a.c.t-b.c.t);
  const apCount=C_.filter(c=>S_[c.id]==="ok").length;
  let h="";
  const crSel=chosen.reduce((s,x)=>s+(creditsOf(x.c.id)||0),0);
  /* v2.15 · lo que pide una acción queda a la vista, arriba; lo que solo explica va plegado al final */
  if(apCount===0)h+=`<p class="u-aviso">Aún no marcas ramos aprobados. Hazlo en <b>Avance Curricular</b> para una propuesta real.</p>`;
  if(chosen.length){
    h+=`<div class="hgrp serif">Ramos propuestos (${chosen.length})${crSel?`<span class="u-dato">${crSel} SCT</span>`:''}</div>`;
    h+=`<div class="pusar"><button type="button" class="pusar-btn" id="usarProp">Usar esta propuesta en Mi horario</button><div class="pusar-t">Marca en Horario las ${chosen.length} secciones propuestas.${extra.length?" Las que requieren solicitud no se marcan.":""}</div></div>`;
    const pintaRamo=({c,o,topes})=>{
      const rep=S_[c.id]==="no"?' <span class="pflag">Repite · obligatorio</span>':(c.t===anchor?' <span class="pflag2">Nivel obligatorio</span>':'');
      const todas=offById[c.id]||[o];
      const pinta=(op,dest)=>{
        const horas=op.sessions.map(se=>`${DIAS[se[0]].slice(0,3)} ${se[1]}–${se[2]}`).join(" · ");
        const sala=op.sessions[0][4],profe=op.sessions[0][5];
        const nrcs=[...new Set(op.sessions.map(se=>se[7]).filter(Boolean))];
        return `<div class="${dest?'popt popt-on':'popt'}"><div class="pm">${op.label.split(" · ").slice(-1)[0]}${nrcs.length?' · <span class="pnrc">NRC '+nrcs.join(" / ")+'</span>':''}${dest?' <span class="pflag3">Propuesta</span>':''}</div><div class="pt">${horas}${sala&&sala!=="—"?" · "+sala:""}${profe&&profe!=="—"?" · "+profe:""}</div></div>`;
      };
      const otras=topes?[]:todas.filter(x=>x!==o);
      const av=topes?('<div class="pautor"><b>Requiere toma de carga manual.</b> '+
        topes.map(function(t){return "Tope de <b>"+t.min+" min</b> con <b>"+t.con+"</b> ("+t.dias+" "+t.t0+"–"+t.t1+" · "+t.pct+"% de la asignatura).";}).join(" ")+
        ' Está dentro de lo que la normativa permite solicitar. Genera el <b>respaldo en PDF</b> y preséntalo con tu solicitud.</div>'):"";
      h+=`<div class="pcard${topes?' pcard-sol':''}"><div class="pn">${c.n}${rep}</div><div class="pm">Nivel ${c.t}${otras.length?' · '+todas.length+' secciones: elige la que te acomode':''}</div>`+
         pinta(o,true)+otras.map(x=>pinta(x,false)).join("")+av+`</div>`;
    };
    chosen.forEach(pintaRamo);
    if(extra.length){
      h+=`<div class="hgrp serif" style="margin-top:12px">Además puedes solicitar (${extra.length})</div>`+
         `<div class="pdesc">Estos ramos abren un tope de horario que <b>la normativa permite autorizar</b>: ocurren en bloques online y no superan el 50% de las horas semanales. No se inscriben en Banner: se piden por <b>toma de carga manual</b>.</div>`;
      extra.forEach(pintaRamo);
    }
    if(offById[51]&&state[51]!=="ok")h+=`<p class="u-nota">El <b>Seminario de Investigación Jurídica</b> está en la oferta, pero lo inscribe la Carrera mediante formulario: no lo eliges tú.</p>`;
    h+=`<div class="hgrp serif">Horario propuesto</div>`+buildTable([].concat(...chosen.map(x=>x.o.sessions)));
  }else{
    /* v2.15 · «Marca tu avance» solo si no lo ha marcado (ese aviso ya va arriba); con avance, el motivo es la oferta */
    h+='<div class="u-vacio">'+(apCount===0
      ? '<b>No hay ramos para proponer con las reglas actuales.</b><span>Marca tu avance en <b>Avance Curricular</b>.</span>'
      : '<b>No hay ramos para proponer con tu avance y la oferta de este período.</b><span>Revisa «Todos los horarios» en Horario o consulta en la Dirección de Carrera.</span>')+'</div>';
    if(offById[51]&&state[51]!=="ok")h+=`<p class="u-nota">El <b>Seminario de Investigación Jurídica</b> está en la oferta, pero lo inscribe la Carrera mediante formulario: no lo eliges tú.</p>`;
  }
  /* v2.15 · lo que explica la propuesta va plegado: primero se ven los ramos y el horario */
  if(excl.length){h+=`<details class="u-plegable"><summary>No incluidos <span class="u-cuenta">${excl.length}</span></summary><ul class="u-lista">`;excl.forEach(({c,r})=>h+=`<li class="pexc"><b>${c.n}</b><span>Nivel ${c.t} · ${r}</span></li>`);h+=`</ul></details>`;}
  h+=`<details class="u-plegable"><summary>Cómo se arma esta propuesta</summary>`;
  h+=`<div class="presum">Tu nivel más bajo pendiente es <b>nivel ${anchor}</b>. En régimen trimestral el reglamento (Res. 009/2024, art. 17) permite cursar hasta <b>4 niveles consecutivos</b> desde ahí —hasta <b>nivel ${anchor+maxDif}</b>— inscribiendo primero lo reprobado del nivel más bajo. El máximo del período es <b>30 SCT</b>, sujeto a autorización (Circular N°05/2026, art. 10).${crSel?` Esta propuesta suma <b>${crSel} SCT</b>.`:''}</div>`;
  h+=`<div class="pinfo">Coincidencias (Circular N°05/2026, art. 7): se autoriza excepcionalmente <b>una</b>, presencial o sincrónica, hasta el 50% de las horas semanales de ambas asignaturas, y nunca en tercera oportunidad (art. 8). Cuando existe, el planificador la muestra aparte, en «Además puedes solicitar».</div>`;
  h+=`</details>`;
  out.innerHTML=h;
  var _ub=document.getElementById("usarProp");
  if(_ub) _ub.onclick=function(){ _usarPropuesta(chosen.map(function(x){ return {id:x.o.idB, key:x.o.key, n:x.c.n}; })); };
}
function planPropose(){ var r;
  try{ var _lc=document.getElementById("lnkCirc"), _N=_normasJornada();
       if(_lc){ _lc.style.display=_N.circLabel?"":"none"; _lc.textContent=_N.circLabel; _lc.onclick=function(e){e.preventDefault(); if(window.openDoc)window.openDoc(_N.circDoc);}; } }catch(e){} if(window.__planSem){ try{ if(window.__planSem()){ try{pintaSolicitud();}catch(e){} return; } }catch(e){ console.error("planSem:",e); } } planProposeTECH(); try{pintaSolicitud();}catch(e){} }
var _pb=document.getElementById("planBtn");if(_pb)_pb.onclick=planPropose;
/* Pruebas ejemplo */
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
