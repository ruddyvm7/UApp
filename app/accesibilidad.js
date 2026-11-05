/* ===== Accesibilidad ===== */
(function(){
  var KEYA="uapp_a11y_v1";
  var prefs={theme:"light",font:"1",motion:false,tts:false,cb:false,easy:false,hc:false};
  try{var s=JSON.parse(localStorage.getItem(KEYA));if(s)prefs=Object.assign(prefs,s);}catch(e){}
  if(["0.9","1","1.15","1.3"].indexOf(String(prefs.font))<0)prefs.font="1"; if(["light","dark","auto"].indexOf(prefs.theme)<0)prefs.theme="light";   /* v2.8.1: solo valores conocidos */
  var mq=window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme(){var dark=prefs.theme==="dark"||(prefs.theme==="auto"&&mq.matches);document.body.classList.toggle("dark",dark);try{document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",dark?"#171213":"#FBF5F5");});}catch(e){}}
  function applyFont(){document.body.style.zoom=prefs.font;document.body.classList.toggle("letra-grande",+prefs.font>=1.15);}   /* v2.8.1: con letra grande en teléfonos angostos, Estudiar pasa a una columna */
  function applyMotion(){document.body.classList.toggle("reduce-motion",!!prefs.motion);}
  function applyExtra(){
    document.body.classList.toggle("cb",!!prefs.cb);
    document.body.classList.toggle("easyread",!!prefs.easy);
    document.body.classList.toggle("hc",!!prefs.hc);
    var tf=document.getElementById('ttsFab');if(tf)tf.style.display=prefs.tts?'flex':'none';
    if(!prefs.tts)ttsHalt();
  }
  function save(){try{localStorage.setItem(KEYA,JSON.stringify(prefs));}catch(e){}}
  var TOGS=[['togMotion','motion'],['togTTS','tts'],['togCB','cb'],['togEasy','easy'],['togHC','hc']];
  function mark(){
    var t=document.querySelectorAll('#segTheme button');for(var i=0;i<t.length;i++){var ti=t[i].dataset.v===prefs.theme;t[i].classList.toggle('on',ti);t[i].setAttribute('aria-pressed',ti?'true':'false');}
    var f=document.querySelectorAll('#segFont button');for(var j=0;j<f.length;j++){var fj=f[j].dataset.v===String(prefs.font);f[j].classList.toggle('on',fj);f[j].setAttribute('aria-pressed',fj?'true':'false');}
    for(var m=0;m<TOGS.length;m++){var el=document.getElementById(TOGS[m][0]);if(el){el.classList.toggle('on',!!prefs[TOGS[m][1]]);el.setAttribute('aria-checked',prefs[TOGS[m][1]]?'true':'false');}}
  }
  /* --- Lector en voz alta (voz del dispositivo, en español) --- */
  var ttsOn=false;
  function ttsHalt(){try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}ttsOn=false;var tf=document.getElementById('ttsFab');if(tf){tf.classList.remove('speaking');tf.textContent='🔊';tf.setAttribute('aria-label','Escuchar esta sección');}}
  function seccionActiva(){var ids=(typeof SECS!=='undefined')?SECS:['mural','malla','calc','estudio','hor','plan','pru','info'];for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el&&el.style.display!=='none')return el;}return null;}
  function ttsGo(){
    if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){alert('Este dispositivo no permite la lectura en voz alta.');return;}
    if(ttsOn){ttsHalt();return;}
    var sec=seccionActiva();if(!sec)return;
    var txt=sec.textContent.replace(/\s+/g,' ').trim().slice(0,6000);if(!txt)return;
    var u=new SpeechSynthesisUtterance(txt);u.lang='es';u.rate=1;
    try{
      var vs=window.speechSynthesis.getVoices()||[];var pref=['es-CL','es-419','es-US','es-MX','es-ES'];var v=null;
      for(var p=0;p<pref.length&&!v;p++){for(var q=0;q<vs.length;q++){if(vs[q].lang&&String(vs[q].lang).indexOf(pref[p])===0){v=vs[q];break;}}}
      if(!v){for(var r=0;r<vs.length;r++){if(vs[r].lang&&String(vs[r].lang).slice(0,2)==='es'){v=vs[r];break;}}}
      if(v)u.voice=v;
    }catch(e){}
    u.onend=ttsHalt;u.onerror=ttsHalt;
    ttsOn=true;var tf=document.getElementById('ttsFab');if(tf){tf.classList.add('speaking');tf.textContent='⏹';tf.setAttribute('aria-label','Detener lectura');}
    try{window.speechSynthesis.cancel();window.speechSynthesis.speak(u);}catch(e){ttsHalt();}
  }
  applyTheme();applyFont();applyMotion();applyExtra();
  var fab=document.getElementById('a11yFab'),panel=document.getElementById('a11yPanel'),x=document.getElementById('a11yX');
  function cerrarPanel(){panel.style.display='none';uappDialogo.cerrado(panel);}
  if(fab&&panel)fab.onclick=function(){mark();panel.style.display='flex';uappDialogo.abrir(panel,panel.querySelector('.a11y-box'),cerrarPanel);};
  if(x&&panel)x.onclick=cerrarPanel;
  if(panel)panel.onclick=function(e){if(e.target===panel)cerrarPanel();};
  var tb=document.querySelectorAll('#segTheme button');for(var i=0;i<tb.length;i++)tb[i].onclick=function(){prefs.theme=this.dataset.v;applyTheme();mark();save();};
  var fb=document.querySelectorAll('#segFont button');for(var k=0;k<fb.length;k++)fb[k].onclick=function(){prefs.font=this.dataset.v;applyFont();mark();save();};
  for(var g=0;g<TOGS.length;g++)(function(id,key){var el=document.getElementById(id);if(el)el.onclick=function(){prefs[key]=!prefs[key];applyMotion();applyExtra();mark();save();};})(TOGS[g][0],TOGS[g][1]);
  var tfab=document.getElementById('ttsFab');if(tfab)tfab.onclick=ttsGo;
  document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('.tab'))ttsHalt();},true);
  /* Ventana del aviso completo */
  var arModal=document.getElementById('archModal'),arX=document.getElementById('archX');
  if(arX)arX.onclick=function(){ if(window.cerrarHistorial)window.cerrarHistorial(); else { arModal.style.display='none'; document.body.style.overflow=''; } };
  if(arModal)arModal.onclick=function(e){ if(e.target===arModal){ arModal.style.display='none'; try{document.body.style.overflow='';}catch(x){} } };

  var avModal=document.getElementById('avisoModal'),avX=document.getElementById('avisoX');
  function closeAviso(){if(avModal)avModal.style.display='none';try{document.body.style.overflow='';}catch(e){}}
  if(avX)avX.onclick=closeAviso;
  if(avModal)avModal.onclick=function(e){if(e.target===avModal)closeAviso();};

  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var ap=document.getElementById('allPruModal');if(ap&&ap.style.display==='flex'){ap.style.display='none';return;}var ah=document.getElementById('allHorModal');if(ah&&ah.style.display==='flex'){ah.style.display='none';return;}var ar=document.getElementById('archModal');if(ar&&ar.style.display==='flex'){ar.style.display='none';try{document.body.style.overflow='';}catch(x){}return;}var av=document.getElementById('avisoModal');if(av&&av.style.display==='flex'){av.style.display='none';try{document.body.style.overflow='';}catch(e){}return;}var ac=document.getElementById('allCalcModal');if(ac&&ac.style.display==='flex'){ac.style.display='none';return;}var dm=document.getElementById('docModal');if(dm&&dm.style.display==='flex'){dm.style.display='none';return;}if(panel&&panel.style.display==='flex'){panel.style.display='none';}}});
  if(mq.addEventListener)mq.addEventListener('change',function(){if(prefs.theme==='auto')applyTheme();});

  /* --- Ventanitas de documentos: Reglamento y Circular --- */
  var DOCS={
    reg:{title:"📖 Reglamento del Estudiante de Pregrado",body:
      '<p>Resumen de las reglas de inscripción y avance más relevantes (Res. 009/2024, art. 17 y 19). Es un extracto orientativo; el reglamento completo prevalece.</p>'+
      '<h4>Inscripción de asignaturas</h4>'+
      '<ul>'+
      '<li>Debes inscribir <b>primero</b> las asignaturas pendientes del <b>nivel más bajo</b>.</li>'+
      '<li>Las asignaturas <b>reprobadas</b> son de inscripción <b>obligatoria</b> en el período inmediatamente siguiente en que se dicten (art. 19), sin derecho a eliminación.</li>'+
      '<li>Puedes cursar asignaturas de hasta <b>3 niveles consecutivos</b> (régimen semestral) o <b>4 niveles</b> (trimestral), contados desde tu nivel más bajo pendiente.</li>'+
      '<li>Solo se aceptan inscripciones que cumplan <b>íntegramente los prerrequisitos</b>.</li>'+
      '</ul>'+
      '<h4>Avance curricular</h4>'+
      '<ul>'+
      '<li>Tu nivel de avance es el semestre donde tienes <b>más asignaturas inscritas</b> (si hay empate, el más avanzado).</li>'+
      '<li>El <b>Ius Postulandi</b> (habilitación para actuar judicialmente) exige tener el <b>3er año completo</b> inscrito.</li>'+
      '</ul>'+
      '<h4>Aprobación y asistencia</h4>'+
      '<ul>'+
      '<li>Nota mínima de aprobación: <b>4,0</b> (60% de logro).</li>'+
      '<li>Asistencia mínima: <b>70% en primer año</b>, <b>60% en cursos superiores</b>; 100% en componentes prácticos.</li>'+
      '<li>Puedes cursar una asignatura hasta <b>3 veces</b>; te eliminan si repruebas 3 veces la misma, o el 50% de lo cursado al 8º nivel.</li>'+
      '</ul>'+
      '<div class="docsrc">Extracto de la Resolución de Rectoría N°009/2024 (Reglamento General del Estudiante de Pregrado). Consulta el texto oficial completo en tu portal institucional.</div>'},
    circ:{title:"📄 Circular N°03/2026 — Inscripción primavera 2026",body:
      '<p>Directrices del Consejo de Carrera para la inscripción de asignaturas del período <b>primavera 2026</b>, en conformidad con el Reglamento del Estudiante de Pregrado.</p>'+
      '<h4>Directrices de inscripción</h4>'+
      '<ol>'+
      '<li>Inscribir, <b>en primer término</b>, la o las asignaturas <b>pendientes del nivel más bajo</b>.</li>'+
      '<li>Inscribir <b>obligatoriamente</b> las asignaturas <b>reprobadas</b> que se oferten, resguardando no generar coincidencia horaria.</li>'+
      '<li>Solo se aceptan solicitudes que cumplan <b>íntegramente los prerrequisitos</b>.</li>'+
      '<li>No se aceptan solicitudes con <b>exceso de niveles</b>.</li>'+
      '<li>Las asignaturas de <b>semestre alterno</b> solo están disponibles para quienes las hayan <b>reprobado</b> o tengan condición de <b>convalidante</b>.</li>'+
      '<li>Excepcionalmente puede autorizarse <b>una sola coincidencia horaria</b>, si ninguna de las asignaturas está en repetición y el estudiante está en <b>ciclo avanzado</b>. No se aceptan coincidencias de más de dos asignaturas.</li>'+
      '<li>El <b>Seminario de Tesis</b> lo inscribe la Carrera mediante formulario.</li>'+
      '<li>El máximo de créditos del período es <b>30 SCT</b>, sujeto a autorización.</li>'+
      '<li>Tras la inscripción, la Carrera realiza una <b>auditoría</b> para inscribir reprobadas y revisar coincidencias.</li>'+
      '<li>Es obligación del estudiante <b>revisar su portal</b> y verificar que su carga esté completa.</li>'+
      '</ol>'+
      '<div class="docsrc">Circular N°03/2026, Dirección de Carrera, Facultad de Derecho, Universidad Autónoma de Chile (julio 2026).</div>'},
  circ05:{title:"📄 Circular N°05/2026 — Tercer trimestre TECH",body:
    '<p>Directrices del Consejo de Carrera para la toma de carga del <b>tercer trimestre TECH</b> (primavera 2026), en conformidad con el Reglamento del Estudiante de Pregrado.</p>'+
    '<ol>'+
    '<li><b>Nivel más bajo primero.</b> Se inscriben en primer término las asignaturas pendientes del nivel más bajo (art. 2).</li>'+
    '<li><b>Reprobadas.</b> Las asignaturas reprobadas que se oferten deben inscribirse obligatoriamente (art. 3).</li>'+
    '<li><b>Prerrequisitos.</b> Solo se aceptan solicitudes que los cumplan íntegramente (art. 4).</li>'+
    '<li><b>Secciones alternas.</b> Solo para quienes reprobaron la asignatura (art. 6).</li>'+
    '<li><b>Una coincidencia.</b> Se autoriza excepcionalmente una coincidencia horaria, presencial o sincrónica, con límite del 50% de las horas semanales de ambas asignaturas (art. 7).</li>'+
    '<li><b>Tercera oportunidad.</b> No se autorizan coincidencias si una de las asignaturas se cursa por tercera vez (art. 8).</li>'+
    '<li><b>Seminario de Tesis.</b> No se elige: lo inscribe la Carrera (art. 9).</li>'+
    '<li><b>Créditos.</b> Máximo 30 SCT, sujeto a autorización (art. 10).</li>'+
    '</ol>'+
    '<p>Modificación de carga: del 7 al 11 de septiembre de 2026.</p>'+
    '<div class="docsrc">Resumen preparado por UApp de la Circular N°05/2026, Consejo de Carrera, Facultad de Derecho, Universidad Autónoma de Chile. Ante cualquier duda, rige el texto oficial.</div>'}
};
  var docModal=document.getElementById('docModal'),docTitle=document.getElementById('docTitle'),docBody=document.getElementById('docBody'),docX=document.getElementById('docX');
  function openDoc(which){var d=DOCS[which];if(!d||!docModal)return;docTitle.innerHTML=d.title;docBody.innerHTML=d.body;docModal.style.display='flex';}
  window.openDoc=openDoc; function closeDoc(){if(docModal)docModal.style.display='none';}
  var lr=document.getElementById('lnkReg'),lc=document.getElementById('lnkCirc');
  if(lr)lr.onclick=function(e){e.preventDefault();openDoc('reg');};
  if(lc)lc.onclick=function(e){e.preventDefault();openDoc('circ');};
  if(docX)docX.onclick=closeDoc;
  if(docModal)docModal.onclick=function(e){if(e.target===docModal)closeDoc();};

  /* Todas las calculadoras */
  var allCalcModal=document.getElementById('allCalcModal'),allCalcBtn=document.getElementById('allCalcBtn'),allCalcX=document.getElementById('allCalcX');
  function openAllCalc(){if(!allCalcModal)return;if(window.__renderAllCalc)window.__renderAllCalc();allCalcModal.style.display='flex';}
  function closeAllCalc(){if(allCalcModal)allCalcModal.style.display='none';}
  if(allCalcBtn)allCalcBtn.onclick=openAllCalc;
  if(allCalcX)allCalcX.onclick=closeAllCalc;
  if(allCalcModal)allCalcModal.onclick=function(e){if(e.target===allCalcModal)closeAllCalc();};
})();
