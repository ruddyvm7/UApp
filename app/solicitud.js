/* ═══════════════════════════════════════════════════════════════
   TEXTOS EXACTOS DE LAS OPCIONES DEL FORMULARIO
   Microsoft Forms solo marca una casilla si el texto coincide
   carácter por carácter. Las opciones cargadas por la Carrera traen
   espacios duros (\u00a0), espacios dobles y espacios finales, así que
   NO se pueden reconstruir: hay que copiarlas literalmente.
   Se indexan por NRC. Los NRC que falten aquí no se marcan solos y
   la app los deja anotados en el campo de peticiones.
   PARA COMPLETARLO: en el formulario, "Obtener URL previamente
   rellenada", marcar TODAS las opciones, y de esa dirección extraer
   los textos.
   ═══════════════════════════════════════════════════════════════ */
/* Equivalencias: el formulario usa un NRC distinto al del horario en dos casos.
   Confirmado contra las opciones publicadas por la Carrera. */
var NRC_EQUIV={ "11392":"11451", "11445":"11444" };
var OPC_FORM={
 "11412":"1° AÑO 11412\u00a0FUNDAMENTOS FILOSÓFICOS DEL DERECHO\u00a0JORGE  REINOSO MENDEZ",
 "11414":"1° AÑO 11414 FUNDAMENTOS FILOSÓFICOS DEL DERECHO\u00a0JORGE REINOSO MENDEZ",
 "11416":"1° AÑO 11416\u00a0 FUNDAMENTOS FILOSÓFICOS DEL DERECHO\u00a0JORGE REINOSO ELGUEDA",
 "11426":"1° AÑO\u00a011426\u00a0TEORÍA CONSTITUCIONAL SERGIO ARÉVALO WADDINGTON ",
 "11388":"2° AÑO 11388 ELECTIVO DE DESARROLLO PERSONAL\u00a0",
 "11408":"1° AÑO\u00a011408 ARGUMENTACIÓN JURÍDICA Y DEBATE\u00a0CRISTIAN LARRAGUIBEL ARAVENA ",
 "11409":"1° AÑO\u00a011409 ARGUMENTACIÓN JURÍDICA Y DEBATE\u00a0JORGE ROA RIOSECO ",
 "11410":"1° AÑO\u00a011410 ARGUMENTACIÓN JURÍDICA Y DEBATE\u00a0JORGE ROA RIOSECO ",
 "11411":"1° AÑO\u00a011411 ARGUMENTACIÓN JURÍDICA Y DEBATE\u00a0JORGE ROA RIOSECO ",
 "11418":"1° AÑO\u00a011418 INTRODUCCIÓN A LA ECONOMÍA\u00a0CRISTIAN BRITO VALDEBENITO ",
 "11420":"1° AÑO 11420\u00a0INTRODUCCIÓN A LA ECONOMÍA\u00a0CRISTIAN BRITO VALDEBENITO ",
 "11422":"1° AÑO\u00a011422 INTRODUCCIÓN A LA ECONOMÍA\u00a0CRISTIAN BRITO VALDEBENITO ",
 "11424":"1° AÑO\u00a011424\u00a0TEORÍA CONSTITUCIONAL SAHADY ESPINOZA SOTO ",
 "11428":"2° AÑO 11428 BIENES\u00a0MARCELO NECULMÁN MUÑOZ ",
 "11430":"2° AÑO 11430 BIENES\u00a0JUAN CASTRO SAAVEDRA ",
 "11432":"2° AÑO 11432 DERECHO INTERNACIONAL PÚBLICO\u00a0LIZ VALLEJOS ROA",
 "11433":"2° AÑO 11433 DERECHO INTERNACIONAL PÚBLICO\u00a0LIZ VALLEJOS ROA",
 "11434":"2° AÑO 11434 DERECHOS Y GARANTÍAS CONSTITUCIONALES\u00a0SAHADY ESPINOZA SOTO ",
 "11436":"2° AÑO 11436 DERECHOS Y GARANTÍAS CONSTITUCIONALES\u00a0SAHADY ESPINOZA SOTO ",
 "11438":"2° AÑO 11438 TALLER DE INTEGRACIÓN I",
 "11439":"2° AÑO 11439 TALLER DE INTEGRACIÓN I",
 "11440":"3° AÑO\u00a0 11440 DERECHO COLECTIVO DEL TRABAJO Y SEG SOCIAL GUTIÉRREZ SEPÚLVEDA GENOVEVA",
 "11442":"3° AÑO\u00a011442  DERECHO COLECTIVO DEL TRABAJO Y SEG SOCIAL FERNANDO SÁEZ PAREDES",
 "11446":"3° AÑO\t11446 DERECHO MERCANTIL JEAN PAUL THIERS THIERS",
 "11448":"3° AÑO\u00a011448  PROCEDIMIENTOS DE EJECUCIÓN Y CAUTELA ANDRÉS CELEDÓN BAEZA",
 "11450":"3° AÑO\u00a011450 PROCEDIMIENTOS DE EJECUCIÓN Y CAUTELA REINALDO OSORIO ULLOA",
 "11451":"3° AÑO 11451 ELECTIVO DE ÉTICA ",
 "11452":"3° AÑO  11452 ELECTIVO DE RESPONSABILIDAD SOCIAL",
 "11454":"4° AÑO 11454 DERECHO ADMINISTRATIVO II CONTRERAS EDDINGER ROBERTO",
 "11456":"4° AÑO\u00a011456\u00a0DERECHO SUCESORIO\u00a0HELLEN PACHECO CORNEJO",
 "11458":"4° AÑO\u00a011458\t\u00a0DERECHO TRIBUTARIO I\u00a0CARLOS MATURANA LANZA",
 "11460":"4° AÑO 11460 OPTATIVO DE ESPECIALIDAD I\u00a0 MARCELO NECULMAN MUÑOZ ",
 "11461":"4° AÑO 11461 PROCEDIMIENTOS ESPECIALES ORALES\u00a0ORLANDO ALARCÓN ITURRIAGA",
 "11463":"4° AÑO 11463 TALLER DE INTEGRACIÓN II\u00a0SERGIO CARRERA ARANEDA\u00a0MARCIA MOLINA PEZOA",
 "11464":"4° AÑO 11464 TALLER DE LITIGACIÓN\u00a0\u00a0ORLANDO ALARCÓN ITURRIAGA",
 "11467":"5° AÑO 11467 DERECHO TRIBUTARIO II\u00a0\u00a0ROXANA OBREQUE ESPINOZA",
 "11469":"5° AÑO\u00a011469 OPTATIVO DE ESPECIALIDAD II\u00a0ANDRÉS CELEDÓN BAEZA\t",
 "11475":"5° AÑO\u00a011475 TALLER DE LITIGACIÓN AVANZADA\u00a0FRANCISCO LJUBETIC ROMERO EVELYN   CONTRERAS SIERRA-KLAUS",
 "12220":"2° AÑO 12220 TEORÍA DEL PROCESO FELIPE NUÑEZ MENDEZ",
 "12412":"5° AÑO 12412 TALLER DE INTEGRACIÓN III CARLOS DURAN FERNANDEZ\u00a0 JUAN CASTRO SAAVEDRA",
 "11444":"3° AÑO 11444\u00a0 DERECHO ECONÓMICO\u00a0FELIPE MATURANA ORTIZ ",
 "14444":"3° AÑO 14444\u00a0 DERECHO ECONÓMICO\u00a0FELIPE MATURANA ORTIZ "
};


/* ═════════ Solicitud de toma de carga manual ═════════ */
function _anioDe(t){ return Math.ceil(t/((_snap().reg==="tri")?3:2)); }
/* Texto idéntico al de la opción cargada en el formulario:
   "2° AÑO 11428 BIENES NECULMÁN MUÑOZ MARCELO" (un NRC por sección) */
/* Devuelve el texto literal de la opción, buscándolo por NRC.
   Si el NRC no está en el diccionario, devuelve null y la app lo
   anota en el campo de peticiones para que se marque a mano. */
function _opcionForm(r){
  var lista=(r.nrc||[]).slice().sort();
  for(var i=0;i<lista.length;i++){
    var n=lista[i];
    if(OPC_FORM[n])return OPC_FORM[n];
    if(NRC_EQUIV[n]&&OPC_FORM[NRC_EQUIV[n]])return OPC_FORM[NRC_EQUIV[n]];
  }
  return null;
}
/* Descripción legible para los ramos que no pudieron marcarse solos */
function _descRamo(r){
  var nrc=(r.nrc&&r.nrc.length)?r.nrc.slice().sort()[0]:"sin NRC";
  return _anioDe(r.nivel||1)+"° AÑO "+nrc+" "+String(r.nombre).toUpperCase();
}
/* Resumen que viaja al formulario: es la columna que la Carrera revisa en su Excel */
/* Resumen que viaja al formulario. Va en la dirección web, así que debe ser
   BREVE: Microsoft Forms rechaza direcciones muy largas. Lleva solo lo que el
   coordinador necesita ver sin abrir nada; el detalle completo está en el PDF. */
/* Acorta una lista larga: los primeros n y cuántos quedan fuera */
function _lim(arr,n){
  if(!arr||!arr.length)return "";
  if(arr.length<=n)return arr.join(", ");
  return arr.slice(0,n).join(", ")+" y "+(arr.length-n)+" mas";
}
/* Resumen que viaja al campo "Otras peticiones" del formulario.
   El coordinador lo lee en una celda de Excel, así que va en UNA línea y lo
   más corto posible. El detalle completo está en el respaldo PDF. */
function _textoVerificacion(){
  try{ docRespaldo._silencioso=true; docRespaldo(); }catch(e){}
  docRespaldo._silencioso=false;
  var S=window.__lastRespaldo||{};
  var det=S.det||_inscritosDetalle();
  var V=S.V||{choques:[],solic:[],faltaPr:0,yaAprob:[],sct:0,nNiv:0,tope:4,excedeSCT:false,excedeNiv:false};
  var obs=S.obs||{repro:[],atras:[],total:0};

  /* Solo lo que no calza, en abreviado */
  var mal=[];
  if(!V.hayAvance)                                   mal.push("sin avance declarado");
  if(V.faltaPr)                                      mal.push("prerrequisitos");
  if(V.fueraRango&&V.fueraRango.length)              mal.push("nivel");
  else if(V.excedeNiv)                               mal.push("niveles");
  if(V.excedeSCT)                                    mal.push("creditos");
  if(V.yaAprob.length)                               mal.push("ya aprobadas");
  if(obs.repro.length)                               mal.push("reprobadas sin reinscribir");
  if(V.choques.length)                               mal.push("tope no autorizable");
  if(V.sinRegistrar&&V.sinRegistrar.length)          mal.push("prerreq. no registrados");

  var est=mal.length ? ("REVISAR: "+mal.join(", "))
        : (V.solic.length ? "OK, con coincidencia horaria dentro del 50% (art.7)"
                          : "OK, sin observaciones");
  var T=_tercerasGuardadas().filter(function(x){ return det.some(function(r){return r.id===x;}); });
  /* v2.8.1 · «Autodeclarado»: UApp revisa con lo que el estudiante marcó en su malla, no con su ficha oficial */
  return "Autodeclarado en UApp - "+est+
         " | "+det.length+" ramos, "+V.sct+" SCT"+
         (T.length?" | 3a oportunidad declarada":"")+
         " | Respaldo PDF adjunto";
}
function _urlSolicitud(){
  var C=SOLICITUD.campos, det=_inscritosDetalle(), p=[], porAnio={}, aMano=[];
  det.forEach(function(r){
    var etq=(typeof HOR!=="undefined"&&HOR[r.key])?HOR[r.key].l:"";
    var k=/altern/i.test(etq)?"alternas":("anio"+_anioDe(r.nivel||1));
    var txt=_opcionForm(r);
    if(txt) (porAnio[k]=porAnio[k]||[]).push(txt);
    else aMano.push(_descRamo(r));
  });
  var sinCampo=aMano.slice(), M=SOLICITUD.multiple||{};
  Object.keys(porAnio).forEach(function(k){
    if(!C[k]){ sinCampo=sinCampo.concat(porAnio[k]); return; }
    if(M[k]===false){
      /* pregunta de respuesta única: va un solo texto y el resto se avisa aparte */
      p.push(encodeURIComponent(C[k])+"="+encodeURIComponent(JSON.stringify(porAnio[k][0])));
      if(porAnio[k].length>1) sinCampo=sinCampo.concat(porAnio[k].slice(1));
    }else{
      p.push(encodeURIComponent(C[k])+"="+encodeURIComponent(JSON.stringify(JSON.stringify(porAnio[k]))));
    }
  });
  var rut=_rutGuardado();
  if(rut&&C.cedula) p.push(encodeURIComponent(C.cedula)+"="+encodeURIComponent(rut));
  var txt=_textoVerificacion();
  if(sinCampo.length) txt="OJO - MARCAR A MANO ESTOS RAMOS EN EL FORMULARIO:\n"+
      sinCampo.map(function(x){return "- "+x;}).join("\n")+"\n\n"+txt;
  var destino=C.verificacion||C.peticiones;
  var sep=SOLICITUD.url.indexOf("?")>=0?"&":"?";
  var arma=function(resumen){
    var q=p.slice();
    if(destino&&resumen) q.push(encodeURIComponent(destino)+"="+encodeURIComponent(resumen));
    return SOLICITUD.url+(q.length?sep+q.join("&"):"");
  };
  var u=arma(txt);
  /* Microsoft Forms rechaza direcciones muy largas. Las casillas marcadas son
     lo esencial, así que si el conjunto se pasa, el resumen se reduce a su
     veredicto: el detalle completo viaja igual en el respaldo PDF. */
  if(u.length>1900){
    var breve=txt.split("\n")[0]+"\nDetalle completo en el respaldo PDF adjunto. miuapp.cl";
    u=arma(breve);
    if(u.length>1900) u=arma("");     /* solo las casillas */
    try{ window.__solicRecortada=true; window.__solicLarga=(u.length>1900); }catch(e){}
  }else{ try{ window.__solicRecortada=false; }catch(e){} }
  return u;
}
/* Circular N°05/2026 art. 8: no se autorizan coincidencias en asignaturas que
   el estudiante rinde por TERCERA oportunidad. La app no puede saberlo por sí
   sola —solo conoce aprobado/reprobado—, así que el estudiante lo declara y
   queda registrado en el respaldo. */
function _tercerasGuardadas(){
  try{ var v=JSON.parse(localStorage.getItem("tercera_v1")||"[]"); return Array.isArray(v)?v:[]; }catch(e){ return []; }
}
function _guardaTerceras(arr){
  try{ localStorage.setItem("tercera_v1",JSON.stringify(arr||[])); }catch(e){}
}
function esTercera(id){ return _tercerasGuardadas().indexOf(+id)>=0; }
/* v2.8.3 · el RUT se recuerda solo mientras la app está abierta (sessionStorage): ya no queda guardado en el teléfono.
   La copia que dejaban las versiones anteriores se borra al abrir la app */
function _rutGuardado(){ try{ return sessionStorage.getItem("rut_v1")||""; }catch(e){ return ""; } }
function _guardaRut(v){ try{ v=String(v||"").replace(/[^0-9kK]/g,""); if(v)sessionStorage.setItem("rut_v1",v); else sessionStorage.removeItem("rut_v1"); }catch(e){} }
try{ localStorage.removeItem("rut_v1"); }catch(e){}
function solicitudVigente(){
  if(!SOLICITUD.activo)return false;
  try{
    /* fecha del teléfono (hora de Chile), no la de Greenwich: con toISOString el último día se cerraba a las 21:00 */
    var d=new Date(), hoy=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);
    if(SOLICITUD.desde&&hoy<SOLICITUD.desde)return false;
    if(SOLICITUD.hasta&&hoy>SOLICITUD.hasta)return false;
  }catch(e){}
  return true;
}
