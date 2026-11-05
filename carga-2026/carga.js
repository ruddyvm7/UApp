/* UApp · Apoyo a la Toma de Carga (antes dentro de index.html de esta carpeta; desde la v2.9 en su archivo, para la
   política de contenidos sin código en línea). Usa la malla y los horarios de ../datos/tech.js. */
var MAPA={"FGCT01000": 4, "DERTA0001": 1, "DERTA0005": 3, "DERTA0003": 2, "DERTA0002": 6, "FGCT02000": 8, "DERTB0001": 5, "DERTB0003": 7, "DERTB0004": 11, "DERTB0002": 9, "DERTA0004": 10, "DERTB0005": 12, "DERTC0001": 13, "DERTC0005": 16, "DERTC0004": 15, "DERTC0002": 14, "DERTD0005": 19, "DERTD0002": 17, "DERTC0003": 18, "FGDT05000": 20, "DERTD0006": 24, "DERTD0003": 22, "DERTD0004": 23, "DERTD0001": 21, "DERTE0002": 26, "DERTE0001": 25, "DERTE0004": 27, "DERTF0005": 30, "DERTE0003": 29, "FGDT07000": 31, "DERTF0001": 28, "DERTF0004": 34, "DERTF0003": 33, "DERTF0002": 32, "FGCT06000": 35, "DERTG0006": 39, "DERTG0003": 38, "DERTG0002": 37, "DERTG0001": 36, "DERTH0003": 41, "DERTG0004": 42, "DERTG0005": 43, "DERTH0001": 40, "DERTH0004": 45, "DERTH0002": 44, "DERTH0007": 48, "DERTH0005": 46, "DERTH0006": 47, "DERTI0001": 50, "DERTI0004": 52, "DERTI0003": 49, "DERTI0002": 51, "DERTI0006": 53, "DERTI0005": 55, "DERTJ0001": 54};
var HOR=HOR_TECH;
var _e=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};

/* ── Lector del Reporte de Avance Curricular ──────────────────────────────
   Tolera los tres modos en que llega el texto: copiado del PDF con columnas,
   copiado del PDF sin formato, y copiado de la tabla del sistema. En vez de
   depender del orden, ubica cada dato por su posición y los asocia por
   cercanía; cuando el código de la oportunidad coincide con el de una
   asignatura, se usa esa coincidencia por ser más segura. */
function leerReporte(txt){
  var out={id:null,nombre:null,programa:null,ramos:[]};
  var m=txt.match(/ID\s*:?\s*(\d{7,10})/);       if(m)out.id=m[1];
  m=txt.match(/Nombre\s*:?\s*([^\n\t]+)/);       if(m)out.nombre=m[1].trim();
  if(!out.nombre){   /* copiado desde la tabla del sistema: el nombre va bajo ALUMNO */
    m=txt.match(/ALUMNO[\s\S]{0,120}?[\n\t]\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s]{8,60}?)\s*[\n\t]/);
    if(m)out.nombre=m[1].trim();
  }
  m=txt.match(/Programa\s*:?\s*([^\n\t]+)/);     if(m)out.programa=m[1].trim();

  /* se aplana conservando las posiciones relativas */
  var T=txt.replace(/[\r\n\t]+/g," ").replace(/\s{2,}/g," ");

  /* 1 · asignaturas: código + nombre + el nivel que las precede */
  var asigs=[], reA=/([A-Z]{2,6}\d{4,5})-/g, ma;
  while((ma=reA.exec(T))!==null){
    var antes=T.slice(Math.max(0,ma.index-90),ma.index);
    var mn=antes.match(/(?:^|\s)(\d{2,3})\s(?:[^\d]{0,80})?$/);
    /* el nombre se toma de los caracteres siguientes y se corta en el primer
       elemento reconocible; de todos modos, el nombre bueno viene de la malla */
    var cola=T.slice(ma.index+ma[0].length,ma.index+ma[0].length+80);
    var nom=cola.split(/\s+(?:P:\d|Universidad|REPORTE|Nivel\s|\d{2,3}\s+[A-Z]{2,6}\d|[A-Z]{2,6}\d{4,5}-)/)[0];
    nom=nom.replace(/\s*(?:P:\d{6}|Nrc:\S+|Nota:\S+)\s*/g," ").replace(/\s+\d{2,3}\s*$/,"").trim();
    asigs.push({pos:ma.index,cod:ma[1],nombre:nom.replace(/\s+/g," ").slice(0,60),
                nivel:mn?Math.min(Math.round(parseInt(mn[1],10)/10),14):null,notas:[]});
  }
  /* si el nivel no quedó, se hereda del anterior */
  for(var i=0;i<asigs.length;i++) if(asigs[i].nivel==null&&i>0) asigs[i].nivel=asigs[i-1].nivel;

  /* 2 · oportunidades: código interno + nota */
  var ops=[], reO=/P:\d{6}\s+Nrc:\d+-\s*([A-Z0-9]{5,12})\s+Nota:\s*(\d+[,.]\d)/g, mo;
  while((mo=reO.exec(T))!==null) ops.push({pos:mo.index,cod:mo[1],nota:parseFloat(mo[2].replace(",","."))});
  /* algunas copias pierden el código: se recogen igual por su nota */
  var reN=/Nota:\s*(\d+[,.]\d)/g, mnn;
  while((mnn=reN.exec(T))!==null){
    if(!ops.some(function(o){ return Math.abs(o.pos-mnn.index)<60; }))
      ops.push({pos:mnn.index,cod:null,nota:parseFloat(mnn[1].replace(",","."))});
  }

  /* 3 · asociar cada oportunidad con su asignatura */
  var porCod={}; asigs.forEach(function(a){ porCod[a.cod]=a; });
  /* primero las que calzan por código, que es lo seguro */
  var sueltas=[];
  ops.forEach(function(o){
    if(o.cod&&porCod[o.cod]){ porCod[o.cod].notas.push(o.nota); porCod[o.cod]._porCod=true; }
    else sueltas.push(o);
  });
  /* el resto —electivos, cuyo código interno no coincide— por cercanía,
     descartando las que ya recibieron su nota por código */
  sueltas.forEach(function(o){
    var mejor=null,d=1e9;
    asigs.forEach(function(a){
      if(a._porCod)return;
      var dist=Math.abs(a.pos-o.pos);
      if(dist<d){ d=dist; mejor=a; }
    });
    if(mejor&&d<220) mejor.notas.push(o.nota);
  });

  /* 4 · consolidar códigos repetidos y calcular el estado */
  var por={};
  asigs.forEach(function(a){
    if(!por[a.cod]) por[a.cod]=a;
    else { a.notas.forEach(function(n){ if(por[a.cod].notas.indexOf(n)<0)por[a.cod].notas.push(n); });
           if(por[a.cod].nivel==null)por[a.cod].nivel=a.nivel; }
  });
  out.ramos=Object.keys(por).map(function(k){
    var r=por[k];
    r.intentos=r.notas.length;
    r.reprobaciones=r.notas.filter(function(n){return n<4.0;}).length;
    r.estado=!r.notas.length?"pendiente":(r.notas.some(function(n){return n>=4.0;})?"aprobado":"reprobado");
    r.nota=r.notas.length?r.notas[r.notas.length-1]:null;
    r.proxima=(r.estado==="aprobado")?null:(r.notas.length+1);
    return r;
  });
  return out;
}

/* ── 2) Cruzar con la malla ── */
function armar(rep){
  var S={}, porId={};
  COURSES.forEach(function(c){ porId[c.id]=c; });
  rep.ramos.forEach(function(r){
    var id=MAPA[r.cod];
    if(id==null)return;
    S[id]={estado:r.estado,nota:r.nota,intentos:r.intentos,reprobaciones:r.reprobaciones,proxima:r.proxima,cod:r.cod};
  });
  return {S:S,porId:porId};
}
function nivelesInfo(S){
  var pend=99,maxT=1;
  COURSES.forEach(function(c){
    var e=S[c.id];
    if(!e||e.estado!=="aprobado"){ if(c.t<pend)pend=c.t; }
    if(c.t>maxT)maxT=c.t;
  });
  var ancla=(pend===99)?1:pend;
  /* Nivel que cursa. Se toma el nivel más alto en el que ya aprobó al menos la
     mitad de sus asignaturas, más uno. Es el criterio del art. 19 del Reglamento
     (el nivel donde concentra su carga) y funciona en los dos casos difíciles:
     no adelanta por tener un electivo suelto de un nivel superior, ni retrocede
     por arrastrar una asignatura antigua. */
  var ultimoCompleto=0;
  for(var t=1;t<=maxT;t++){
    var del=COURSES.filter(function(c){return c.t===t;});
    if(!del.length)continue;
    var ap=del.filter(function(c){ return S[c.id]&&S[c.id].estado==="aprobado"; }).length;
    if(ap*2>=del.length)ultimoCompleto=t;
  }
  var avance=Math.min(ultimoCompleto+1,maxT);
  var techoRegl=ancla+3;
  var techo=Math.min(techoRegl,Math.max(avance,ancla));
  return {ancla:ancla,avance:avance,techo:techo,techoRegl:techoRegl};
}
function prereqOK(c,S){
  if(!c.p)return true;
  /* v2.8.2 · la misma regla de la app (prerrequisitosDe, en datos/tech.js). Antes se comparaba el nivel con el
     número del ramo de referencia (35 o 53), así que el Seminario, la Clínica y el Taller de Integración III
     nunca aparecían como inscribibles */
  if(c.p.upTo!=null){
    return prerrequisitosDe(c,COURSES).every(function(id){return S[id]&&S[id].estado==="aprobado";});
  }
  if(!c.p.length)return true;
  return c.p.every(function(id){ return S[id]&&S[id].estado==="aprobado"; });
}
/* Los bloques del Plan No Ajustado corresponden a la malla antigua (Res. 135/2017).
   Como el reporte se cruza contra la malla ajustada, solo se ofrecen los bloques
   de ese plan: mostrar los del otro confundiría al revisar. */
function esNoAjustado(etq){ return /No Ajustado|Solo Seminario/i.test(etq||""); }
function ofertaDelPeriodo(){
  var o={};
  Object.keys(HOR).forEach(function(k){
    if(esNoAjustado(HOR[k].l))return;
    (HOR[k].s||[]).forEach(function(se){
      if(se[6]==null)return;
      (o[se[6]]=o[se[6]]||[]).push({key:k,etq:HOR[k].l,nrc:se[7],ses:se});
    });
  });
  return o;
}

/* ── 3) Pintar ── */
function render(rep){
  var A=armar(rep), S=A.S, NI=nivelesInfo(S), OF=ofertaDelPeriodo();
  var ap=0,no=0,pe=0,ter=0;
  COURSES.forEach(function(c){
    var e=S[c.id];
    if(!e||e.estado==="pendiente")pe++;
    else if(e.estado==="aprobado")ap++;
    else { no++; if(e.reprobaciones>=2)ter++; }
  });
  var h='';
  /* v2.8.2 · lista de definiciones (dl): los lectores de pantalla leen cada dato con su título */
  h+='<dl class="ficha">'+
    '<div><dt>Estudiante</dt><dd>'+_e(rep.nombre||"—")+'<small>'+_e(rep.id||"")+'</small></dd></div>'+
    '<div><dt>Programa</dt><dd style="font-size:13px">'+_e(rep.programa||"—")+'</dd></div>'+
    '<div><dt>Aprobadas</dt><dd>'+ap+'</dd></div>'+
    '<div><dt>Reprobadas</dt><dd>'+no+(ter?'<small>'+ter+' va por 3ª vez</small>':'')+'</dd></div>'+
    '<div><dt>Pendientes</dt><dd>'+pe+'</dd></div>'+
    '<div><dt>Nivel que cursa</dt><dd>'+NI.avance+'<small>más bajo pendiente: '+NI.ancla+'</small></dd></div>'+
    '</dl>';

  h+='<h2>Avance curricular</h2>';
  var maxT=0; COURSES.forEach(function(c){ if(c.t>maxT)maxT=c.t; });
  h+='<div class="malla">';
  for(var t=1;t<=maxT;t++){
    h+='<div class="col"><h3>N'+t+'</h3>';
    COURSES.filter(function(c){return c.t===t;}).forEach(function(c){
      var e=S[c.id], cls="", ex="";
      if(e&&e.estado==="aprobado")cls="ok";
      else if(e&&e.estado==="reprobado"){ cls="no"; if(e.reprobaciones>=2){cls+=" tercera"; ex=" · 3ª";} }
      h+='<div class="cel '+cls+'"><b>'+_e(c.n.length>26?c.n.slice(0,25)+"…":c.n)+'</b>'+
         (e&&e.nota!=null?'<span class="n">'+e.nota.toFixed(1)+(e.intentos>1?" · "+e.intentos+" int.":"")+ex+'</span>':'')+'</div>';
    });
    h+='</div>';
  }
  h+='</div><div class="leg">'+
    '<span><i class="ok"></i>Aprobada</span><span><i class="no"></i>Reprobada</span>'+
    '<span><i class="no tercera"></i>Va por tercera oportunidad</span><span><i></i>Pendiente</span></div>';

  /* Ramos que puede inscribir */
  h+='<h2>Asignaturas que puede inscribir este período</h2>';
  h+='<div class="nota">Rango permitido: <b>'+(NI.ancla===NI.techo?("nivel "+NI.ancla):("niveles "+NI.ancla+" a "+NI.techo))+'</b>. '+
     'Se cuenta desde el nivel más bajo con asignaturas pendientes (art. 17). El rango sirve para recuperar lo pendiente, no para adelantar niveles superiores al que cursa.</div>';
  var filas="",n=0;
  COURSES.slice().sort(function(a,b){return a.t-b.t;}).forEach(function(c){
    var e=S[c.id]; if(e&&e.estado==="aprobado")return;
    var of=OF[c.id]; if(!of||!of.length)return;
    var dentro=(c.t>=NI.ancla&&c.t<=NI.techo);
    var pre=prereqOK(c,S);
    var esTer=(e&&e.reprobaciones>=2);
    var puede=dentro&&pre;
    if(!puede&&!dentro&&!pre)return;         /* ni siquiera vale mostrarlo */
    n++;
    var motivo=[];
    if(!dentro)motivo.push(c.t>NI.techo?"nivel superior al que cursa":"fuera del rango");
    if(!pre)motivo.push("prerrequisitos no cumplidos");
    var secs=[];
    of.forEach(function(o){ if(secs.indexOf(o.etq)<0)secs.push(o.etq); });
    var nrcs=[]; of.forEach(function(o){ if(o.nrc&&nrcs.indexOf(o.nrc)<0)nrcs.push(o.nrc); });
    filas+='<tr class="'+(puede?"si":"no")+'"><td><b>'+_e(c.n)+'</b>'+
      (e&&e.estado==="reprobado"?'<br><span class="pill p-no">reprobada'+(esTer?" · 3ª oportunidad":"")+'</span>':'')+'</td>'+
      '<td>'+c.t+'</td>'+
      '<td>'+(CR_AJUSTADA[c.id]||"—")+'</td>'+
      '<td style="font-size:11.5px">'+_e(secs.join(" · "))+'</td>'+
      '<td style="font-weight:600">'+_e(nrcs.join(" / ")||"—")+'</td>'+
      '<td>'+(puede
        ? '<span class="pill p-ok">Puede inscribir</span>'+(esTer?'<br><span class="pill p-am" style="margin-top:3px">sin coincidencias (art. 8)</span>':'')
        : '<span class="pill p-no">No</span><br><span style="font-size:11px;color:var(--gris)">'+_e(motivo.join(" · "))+'</span>')+'</td></tr>';
  });
  h+='<div class="tabla-caja" tabindex="0" role="region" aria-label="Asignaturas que puede inscribir"><table><thead><tr><th>Asignatura</th><th>Nivel</th><th>SCT</th><th>Secciones ofrecidas</th><th>NRC</th><th>¿Puede inscribirla?</th></tr></thead><tbody>'+
     (filas||'<tr><td colspan="6" style="color:var(--gris)">Sin asignaturas de la oferta dentro de su situación.</td></tr>')+'</tbody></table></div>';

  /* Reprobadas con oferta: obligatorias */
  var obl=COURSES.filter(function(c){
    var e=S[c.id]; return e&&e.estado==="reprobado"&&OF[c.id]&&OF[c.id].length;
  });
  if(obl.length){
    h+='<div class="nota"><b>Debe inscribir obligatoriamente</b> (Circular N°05/2026, art. 3): '+
       obl.map(function(c){return _e(c.n);}).join(", ")+'.</div>';
  }
  var t3=COURSES.filter(function(c){ var e=S[c.id]; return e&&e.reprobaciones>=2&&OF[c.id]&&OF[c.id].length; });
  if(t3.length){
    h+='<div class="nota" style="border-left-color:var(--rojo);background:#fdf3f2"><b>Tercera oportunidad</b> (art. 8): '+
       t3.map(function(c){return _e(c.n);}).join(", ")+'. <b>No se autorizan coincidencias de horario</b> en estas asignaturas.</div>';
  }
  document.getElementById("sello").innerHTML=' · Analizado el '+new Date().toLocaleDateString("es-CL")+'.';
  CTX={S:S,NI:NI,OF:OF}; SEL={};
  h+=pintaSimulador();
  return h;
}


/* ══════════════ SIMULADOR DE COMBINACIONES ══════════════
   El coordinador marca secciones y ve al instante si la combinación
   se sostiene: topes, créditos y las reglas de la Circular 05/2026. */
var BL=[["19:10","19:50"],["19:50","20:30"],["20:40","21:20"],["21:20","22:00"],["22:10","22:50"]];
var DIAS={L:"Lunes",M:"Martes",X:"Miércoles",J:"Jueves",V:"Viernes"};
var SEL={};          /* id de asignatura → clave del bloque elegido */
var CTX=null;        /* {S, NI, OF} del análisis vigente */

function _m(t){ var p=String(t).split(":"); return (+p[0])*60+(+p[1]); }
function sesionesDe(id,key){
  return (HOR[key]&&HOR[key].s||[]).filter(function(s){ return s[6]===id; });
}
function minSem(ses){
  var t=0;(ses||[]).forEach(function(s){ if(s[8]!=="Sin clases")t+=_m(s[2])-_m(s[1]); });
  return t||1;
}
/* Clasifica el cruce entre dos secciones según la Circular art. 7 */
function cruce(a,b){
  var min=0,dias={},t0=null,t1=null;
  a.forEach(function(s1){ b.forEach(function(s2){
    if(s1[8]==="Sin clases"||s2[8]==="Sin clases")return;
    if(s1[0]!==s2[0])return;
    var x=Math.max(_m(s1[1]),_m(s2[1])), y=Math.min(_m(s1[2]),_m(s2[2]));
    if(y>x){ min+=y-x; dias[s1[0]]=1; if(t0===null||x<t0)t0=x; if(t1===null||y>t1)t1=y; }
  });});
  if(!min)return null;
  var pa=min/minSem(a)*100, pb=min/minSem(b)*100;
  var f=function(v){ return Math.floor(v/60)+":"+("0"+(v%60)).slice(-2); };
  return {min:min,pctA:pa,pctB:pb,dias:Object.keys(dias).map(function(d){return DIAS[d];}).join(", "),
          t0:f(t0),t1:f(t1),tipo:(pa<=50&&pb<=50)?"solicitable":"excede"};
}

function pintaSimulador(){
  if(!CTX)return "";
  var S=CTX.S, NI=CTX.NI, OF=CTX.OF;
  /* asignaturas ofrecidas que el estudiante todavía debe cursar */
  var cands=COURSES.filter(function(c){
    var e=S[c.id]; if(e&&e.estado==="aprobado")return false;
    return OF[c.id]&&OF[c.id].length;
  }).sort(function(a,b){ return a.t-b.t; });

  var puede=cands.filter(function(c){ return c.t>=NI.ancla&&c.t<=NI.techo&&prereqOK(c,S); });
  var otras=cands.filter(function(c){ return puede.indexOf(c)<0; });

  var h='<h2>Probar combinaciones</h2>'+
    '<p class="lead" style="margin:0 0 12px">Marca las secciones que el estudiante quiere inscribir. '+
    'El horario y las verificaciones se actualizan a medida que eliges.</p>';

  var linea=function(c){
    var e=S[c.id], ter=(e&&e.reprobaciones>=2);
    var dentro=(c.t>=NI.ancla&&c.t<=NI.techo), pre=prereqOK(c,S);
    var bloqs={}; OF[c.id].forEach(function(o){ (bloqs[o.key]=bloqs[o.key]||{etq:o.etq,nrc:[]}); if(o.nrc&&bloqs[o.key].nrc.indexOf(o.nrc)<0)bloqs[o.key].nrc.push(o.nrc); });
    var h2='<div class="selr'+(dentro&&pre?'':' selr-off')+'"><div class="selr-n">'+_e(c.n)+
       '<span class="selr-m">nivel '+c.t+' · '+(CR_AJUSTADA[c.id]||0)+' SCT'+
       (e&&e.estado==="reprobado"?' · <b style="color:var(--rojo)">reprobada'+(ter?', 3ª oportunidad':'')+'</b>':'')+
       (dentro&&pre?'':' · <b style="color:var(--rojo)">'+(!dentro?"fuera de su nivel":"sin prerrequisitos")+'</b>')+
       '</span></div><div class="selb">';
    Object.keys(bloqs).forEach(function(k){
      var on=(SEL[c.id]===k);
      h2+='<button type="button" class="secb'+(on?" on":"")+'" data-id="'+c.id+'" data-key="'+k+'">'+
         _e(bloqs[k].etq.replace(/^\d+\S*\s*(año|er año)?\s*/,"").replace(/\(Nivel \d+\)\s*·\s*/,""))+
         (bloqs[k].nrc.length?'<span class="secn">'+bloqs[k].nrc.join("/")+'</span>':'')+'</button>';
    });
    return h2+'</div></div>';
  };
  h+='<div class="sel">'+puede.map(linea).join("")+'</div>';
  if(!puede.length) h+='<div class="nota">No hay asignaturas de la oferta dentro de su rango de niveles.</div>';
  if(otras.length){
    h+='<details class="otras"><summary>Ver '+otras.length+' asignatura'+(otras.length===1?'':'s')+
       ' fuera de su rango o sin prerrequisitos</summary>'+
       '<div class="nota" style="margin:8px 0">Se muestran por si la Dirección de Carrera necesita evaluarlas, '+
       'pero no cumplen las directrices de la Circular N°05/2026.</div>'+
       '<div class="sel">'+otras.map(linea).join("")+'</div></details>';
  }

  /* ── grilla ── */
  var ids=Object.keys(SEL).map(Number);
  h+='<div id="simres">'+pintaGrilla(ids)+'</div>';
  return h;
}

function pintaGrilla(ids){
  if(!ids.length) return '<div class="nota" style="margin-top:14px">Marca al menos una sección para ver el horario.</div>';
  var S=CTX.S, NI=CTX.NI;
  var porId={}; COURSES.forEach(function(c){ porId[c.id]=c; });
  var DD=["L","M","X","J","V"];

  /* Se coloca cada tramo en los bloques que ocupa. Cuando una celda queda con
     más de una asignatura, es un tope y se muestran las dos. */
  var g={}; DD.forEach(function(d){ g[d]=BL.map(function(){ return []; }); });
  var sinHorario=[];
  ids.forEach(function(id){
    var ses=sesionesDe(id,SEL[id]);
    if(!ses.length||ses.every(function(s){return s[8]==="Sin clases";})){ sinHorario.push(porId[id]); return; }
    ses.forEach(function(s){
      if(s[8]==="Sin clases")return;
      var col=g[s[0]]; if(!col)return;
      BL.forEach(function(b,bi){
        if(_m(b[0])>=_m(s[2])||_m(b[1])<=_m(s[1]))return;
        col[bi].push({id:id,n:(porId[id]?porId[id].n:String(id)),
                      sala:s[4],prof:s[5],nrc:s[7],mod:s[8],ini:s[1],fin:s[2]});
      });
    });
  });

  /* fusión vertical: una asignatura sola que sigue en el bloque siguiente */
  var span={}, salta={};
  DD.forEach(function(d){
    for(var i=0;i<BL.length;i++){
      var c=g[d][i];
      if(c.length!==1||salta[d+i])continue;
      var n=1;
      while(i+n<BL.length && g[d][i+n].length===1 && g[d][i+n][0].id===c[0].id &&
            g[d][i+n][0].ini===c[0].ini){ salta[d+(i+n)]=true; n++; }
      if(n>1)span[d+i]=n;
    }
  });

  var h='<div class="tabla-caja" tabindex="0" role="region" aria-label="Horario de la combinación"><table class="hortbl"><thead><tr><th class="hh"></th>';
  DD.forEach(function(d){ h+='<th>'+DIAS[d]+'</th>'; });
  h+='</tr></thead><tbody>';
  BL.forEach(function(b,bi){
    h+='<tr><th class="hh">'+b[0]+'<br><span>'+b[1]+'</span></th>';
    DD.forEach(function(d){
      if(salta[d+bi])return;
      var c=g[d][bi];
      if(!c.length){ h+='<td class="vac"></td>'; return; }
      var sp=span[d+bi]||1;
      var cls=c.length>1?"cho":"ocu";
      h+='<td class="'+cls+'"'+(sp>1?' rowspan="'+sp+'"':'')+'>';
      c.forEach(function(x){
        h+='<div class="cel2">'+
           '<span class="cr">'+_e(x.n)+'</span>'+
           (x.nrc?'<span class="cn">NRC '+_e(x.nrc)+(x.mod?' · '+_e(x.mod):'')+'</span>':(x.mod?'<span class="cn">'+_e(x.mod)+'</span>':''))+
           (x.prof&&x.prof!=="—"?'<span class="cp">'+_e(x.prof)+'</span>':'')+
           '</div>';
      });
      if(c.length>1)h+='<div class="chow">⚠ Coincidencia</div>';
      h+='</td>';
    });
    h+='</tr>';
  });
  h+='</tbody></table></div>';
  if(sinHorario.length) h+='<div class="nota" style="margin-top:8px"><b>Sin horario de clases</b> (se inscriben igual y suman créditos): '+
     sinHorario.map(function(c){return _e(c.n);}).join(", ")+'.</div>';

  /* ── verificaciones ── */
  var sct=0, nivs={}, fuera=[], sinPre=[], terceras=[];
  ids.forEach(function(id){
    var c=porId[id]; if(!c)return;
    sct+=CR_AJUSTADA[id]||0; nivs[c.t]=1;
    if(c.t<NI.ancla||c.t>NI.techo)fuera.push(c);
    if(!prereqOK(c,S))sinPre.push(c);
    var e=S[id]; if(e&&e.reprobaciones>=2)terceras.push(c);
  });
  var topes=[],malos=[];
  for(var i=0;i<ids.length;i++)for(var j=i+1;j<ids.length;j++){
    var cr=cruce(sesionesDe(ids[i],SEL[ids[i]]),sesionesDe(ids[j],SEL[ids[j]]));
    if(!cr)continue;
    cr.a=porId[ids[i]]?porId[ids[i]].n:ids[i]; cr.b=porId[ids[j]]?porId[ids[j]].n:ids[j];
    cr.hayTercera=terceras.some(function(c){return c.id===ids[i]||c.id===ids[j];});
    if(cr.tipo==="solicitable"&&!cr.hayTercera)topes.push(cr); else malos.push(cr);
  }
  var nNiv=Object.keys(nivs).length;
  function fila(t,ok,d){ return '<tr><td>'+t+'</td><td>'+(ok?'<span class="pill p-ok">'+d+'</span>':'<span class="pill p-no">'+d+'</span>')+'</td></tr>'; }
  h+='<h3 class="h3s">Verificación de la combinación</h3><div class="tabla-caja" tabindex="0" role="region" aria-label="Verificación de la combinación"><table class="verif">';
  h+=fila('Créditos del período <span class="ref">art. 10 — máximo 30 SCT</span>', sct<=30, sct+' SCT');
  h+=fila('Niveles solicitados: '+Object.keys(nivs).sort(function(a,b){return a-b;}).join(", ")+
          ' <span class="ref">permitido: '+(NI.ancla===NI.techo?("nivel "+NI.ancla):("niveles "+NI.ancla+" a "+NI.techo))+'</span>',
          !fuera.length&&nNiv<=4, fuera.length?(fuera.length+' fuera de rango'):'dentro del rango');
  h+=fila('Prerrequisitos <span class="ref">art. 4</span>', !sinPre.length, sinPre.length?(sinPre.length+' sin cumplir'):'todos cumplen');
  h+=fila('Coincidencias no autorizables', !malos.length, malos.length?(malos.length):'ninguna');
  h+=fila('Coincidencias autorizables <span class="ref">art. 7 — máximo una, hasta 50%</span>',
          topes.length<=1, topes.length===0?'ninguna':(topes.length===1?'1 por autorizar':topes.length+' (excede el máximo)'));
  h+='</table></div>';
  if(topes.length) h+='<div class="nota"><b>Coincidencia'+(topes.length>1?'s':'')+' que requiere'+(topes.length>1?'n':'')+' autorización:</b><ul style="margin:5px 0 0;padding-left:18px">'+
     topes.map(function(t){ return '<li>'+_e(t.a)+' ↔ '+_e(t.b)+' — '+t.dias+' '+t.t0+'–'+t.t1+', <b>'+t.min+' min</b>, '+
       Math.round(Math.max(t.pctA,t.pctB))+'% de la asignatura</li>'; }).join("")+'</ul></div>';
  if(malos.length) h+='<div class="nota" style="border-left-color:var(--rojo);background:#fdf3f2"><b>No autorizable:</b><ul style="margin:5px 0 0;padding-left:18px">'+
     malos.map(function(t){ return '<li>'+_e(t.a)+' ↔ '+_e(t.b)+' — '+t.dias+' '+t.t0+'–'+t.t1+', '+t.min+' min, '+
       Math.round(Math.max(t.pctA,t.pctB))+'%'+(t.hayTercera?' · <b>tercera oportunidad, art. 8</b>':(t.tipo==="excede"?' · <b>supera el 50%</b>':''))+'</li>'; }).join("")+'</ul></div>';
  return h;
}

function bindSim(){
  document.querySelectorAll(".secb").forEach(function(b){
    b.onclick=function(){
      var id=+b.dataset.id, k=b.dataset.key;
      if(SEL[id]===k) delete SEL[id]; else SEL[id]=k;
      document.querySelectorAll('.secb[data-id="'+id+'"]').forEach(function(x){
        x.classList.toggle("on", SEL[id]===x.dataset.key);
      });
      document.getElementById("simres").innerHTML=pintaGrilla(Object.keys(SEL).map(Number));
    };
  });
}

document.getElementById("go").onclick=function(){
  var t=document.getElementById("txt").value;
  var sal=document.getElementById("salida");
  if(!t.trim()){ sal.innerHTML='<div class="err">Pega primero el reporte.</div>'; sal.classList.remove("oculto"); return; }
  try{
    var rep=leerReporte(t);
    if(!rep.ramos.length){
      sal.innerHTML='<div class="err"><b>No pude leer el reporte.</b> Revisa que hayas copiado todo el texto del PDF, '+
        'incluida la cabecera con el ID y el nombre.</div>';
      sal.classList.remove("oculto"); return;
    }
    var recon=rep.ramos.filter(function(r){return MAPA[r.cod]!=null;}).length;
    var aviso=(recon<rep.ramos.length)
      ? '<div class="nota"><b>'+(rep.ramos.length-recon)+' asignatura(s) del reporte no están en la malla cargada</b> y no se consideraron. '+
        'Puede tratarse de un plan distinto al ajustado.</div>' : '';
    sal.innerHTML=aviso+render(rep);
    sal.classList.remove("oculto");
    bindSim();
    try{ sal.scrollIntoView({behavior:"smooth",block:"start"}); }catch(e){}
  }catch(e){
    sal.innerHTML='<div class="err">Ocurrió un problema al leer el reporte: '+_e(e.message)+'</div>';
    sal.classList.remove("oculto");
  }
};
/* v2.8.2 · «Limpiar» borra también el resultado (no solo lo oculta): en un computador compartido no queda
   nada del estudiante en la página */
document.getElementById("limpiar").onclick=function(){
  document.getElementById("txt").value="";
  var sal=document.getElementById("salida"); sal.innerHTML=""; sal.classList.add("oculto");
  document.getElementById("sello").innerHTML="";
  CTX=null; SEL={};
};
