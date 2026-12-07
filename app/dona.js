/* ===== Respaldo de avance + legales =====
   v2.8.1 · el respaldo antiguo de Avance copiaba TODO lo guardado (también el RUT y la sesión del panel) y al
   restaurar aceptaba cualquier clave. Se quitó: el botón lleva a Más › Respaldo, que copia solo los datos de estudio
   y revisa cada valor antes de cargarlo (respaldo/respaldo.js). */
(function(){
  var bi=document.getElementById("bkIr");
  if(bi) bi.onclick=function(){
    var t=document.querySelector('.tab[data-tab="info"]'); if(t) t.click();
    setTimeout(function(){ var r=document.getElementById("respaldoBox"); if(!r) return; try{ r.scrollIntoView({block:"start"}); }catch(e){}
      var b=r.querySelector("button"); if(b) try{ b.focus({preventScroll:true}); }catch(e){} },80);
  };
  var ol=document.getElementById("openLegal"), lm=document.getElementById("legalModal"), lx=document.getElementById("legalX");
  function cerrarLegal(){ lm.style.display="none"; uappDialogo.cerrado(lm); }
  if(ol&&lm) ol.onclick=function(){ lm.style.display="flex"; uappDialogo.abrir(lm,lm.querySelector(".legal-box"),cerrarLegal); };
  if(lx&&lm) lx.onclick=cerrarLegal;
  if(lm) lm.onclick=function(ev){ if(ev.target===lm) cerrarLegal(); };
})();

/* ===== Chatbox VenIA — banco de preguntas frecuentes ===== */
(function(){
  const FAQ=[
   // Calendario académico (régimen trimestral · TECH)
   {c:"📅 Calendario",q:"¿Cuándo empiezan las clases?",k:"empiezan inician comienzan empieza inicio clases partida partir comienzo cuando empiezan",a:"Inicio de clases de cada trimestre 2026 (Derecho vespertino TECH):<br>• <b>1er trimestre:</b> lunes 2 de marzo<br>• <b>2º trimestre:</b> lunes 1 de junio<br>• <b>3er trimestre:</b> lunes 7 de septiembre",j:"tech"},
   {c:"📅 Calendario",q:"¿Cuándo termina cada trimestre?",k:"termina termino fin final acaba periodo lectivo cuando termina cierre",a:"Fin del período lectivo 2026:<br>• <b>1er trimestre:</b> viernes 22 de mayo<br>• <b>2º trimestre:</b> viernes 28 de agosto<br>• <b>3er trimestre:</b> viernes 4 de diciembre",j:"tech"},
   {c:"📅 Calendario",q:"¿Cuándo es el receso?",k:"receso vacaciones descanso intertrimestral semana libre feriado largo",a:"Recesos 2026:<br>• <b>1er trimestre:</b> 25 al 29 de mayo<br>• <b>2º trimestre:</b> 13 al 17 de julio<br>• <b>Fiestas Patrias (3er trim.):</b> 14 al 18 de septiembre",j:"tech"},
   {c:"📅 Calendario",q:"¿Qué feriados hay en 2026?",k:"feriado feriados festivo festivos asueto no hay clases dias libres",a:"Feriados 2026: Viernes Santo 3 abr · Día del Trabajo 1 may · Glorias Navales 21 may · San Pedro y San Pablo 29 jun · Virgen del Carmen 16 jul · Asunción 15 ago · Fiestas Patrias 18 sep · Encuentro de Dos Mundos 12 oct · Inmaculada Concepción 8 dic · Navidad 25 dic."},
   // Inscripción de ramos
   {c:"📝 Inscripción",q:"¿Hasta cuándo puedo inscribir ramos?",k:"inscribir inscripcion ramos asignaturas tomar inscribo carga academica cuando inscribo escribir ramo",a:"Inscripción de asignaturas 2026 (TECH):<br>• <b>1er trimestre:</b> 9 y 10 de enero<br>• <b>2º trimestre:</b> viernes 29 de mayo<br>• <b>3er trimestre:</b> viernes 4 de septiembre",j:"tech"},
   {c:"📝 Inscripción",q:"¿Hasta cuándo puedo modificar mi malla / inscripción?",k:"modificar modificacion cambiar malla inscripcion ajustar agregar botar eliminar ramo plazo",a:"Modificación de la inscripción de asignaturas 2026 (TECH):<br>• <b>1er trimestre:</b> 24 al 27 de febrero<br>• <b>2º trimestre:</b> 1 al 5 de junio<br>• <b>3er trimestre:</b> 7 al 11 de septiembre",j:"tech"},
   {c:"📝 Inscripción",q:"¿Cuándo son las pruebas y exámenes?",k:"prueba pruebas evaluacion evaluaciones examen examenes solemne certamen fechas notas repeticion",a:"Cada trimestre tiene evaluaciones regulares y un examen de repetición. Las <b>fechas exactas de cada ramo</b> las publica la Carrera; cuando estén disponibles aparecerán en <b>Notas → Fechas</b> de esta app. Examen de repetición: 1er trim 25–27 may · 2º trim 31 ago–2 sep · 3er trim 9–11 dic.",j:"tech"},
   // Centro de Estudiantes
   {c:"⚖️ Centro de Estudiantes",q:"¿Cómo contacto al Centro de Estudiantes?",k:"centro estudiantes contacto contactar ccee instagram correo redes hablar ustedes",a:"Escríbenos por Instagram <b>@ccee.derechouatco</b> o al correo <b>cceedereua@gmail.com</b>. ¡Estamos para ayudarte!",j:"tech"},
   // Autoridades
   {c:"👤 Autoridades",q:"¿Quién es el Vicedecano / Director de carrera?",k:"director directora vicedecano vicedecana decano decana jorge reinoso elgueda autoridad jefe jefa direccion sede carrera interino",a:"<b>Jorge Reinoso Elgueda</b> — Vicedecano de la Facultad de Derecho y Director interino de la carrera en la Sede Temuco."},
   {c:"👤 Autoridades",q:"¿Quién es la Secretaria académica?",k:"secretaria academica camila fernandez rodriguez",a:"<b>Camila Fernández Rodríguez</b> — Secretaria académica.<br>📧 camila.fernandez01@uautonoma.cl"},
   {c:"👤 Autoridades",q:"¿Quién es el Coordinador vespertino?",k:"coordinador vespertino fernando bravo coordinacion jornada",a:"<b>Fernando Bravo Alarcón</b> — Coordinador vespertino.<br>📧 fernando.bravo@uautonoma.cl",j:"vesp"},
   {c:"👤 Autoridades",q:"¿Cómo contacto a secretaría de Derecho?",k:"secretaria administrativa daniela mella administracion telefono carrera contacto derecho",a:"<b>Daniela Mella Tapia</b> — Secretaria Administrativa.<br>📧 derecho.temuco01@cloud.uautonoma.cl · 📞 +56 45 289 5078"},
   // Servicios
   {c:"🏛️ Servicios",q:"¿Dónde queda Registro Curricular?",k:"registro curricular certificado certificados horario ubicacion donde queda tramite actas concentracion",a:"<b>Registro Curricular</b> — Edificio Registro Curricular, Sector Sur.<br>🕗 Lun a Jue 08:30–13:30 y 15:00–18:30 · Vie 08:30–13:30 y 15:00–18:00<br>📧 registrocurriculartco@uautonoma.cl"},
   {c:"🏛️ Servicios",q:"¿Dónde está la Sala de Primeros Auxilios?",k:"primeros auxilios enfermeria salud emergencia accidente sala medico",a:"<b>Sala de Primeros Auxilios</b> — Edificio L, piso 1.<br>🕗 Lun a Vie 08:30–22:00 · Sáb 08:30–16:00<br>📧 primerosauxilios.temuco@cloud.uautonoma.cl · 📞 +56 45 289 1242"},
   {c:"🏛️ Servicios",q:"¿Cómo contacto a Finanzas?",k:"finanzas pago pagos arancel cuota deuda matricula cobranza dinero plata",a:"<b>Finanzas</b><br>🕗 Lun a Jue 08:00–13:15 y 15:00–18:15 · Vie 08:00–13:15 y 15:00–17:45 · Mié hasta 20:00<br>📧 finanzas.temuco@uautonoma.cl · 📞 +56 45 289 5244 / 5245 / 5051"},
   {c:"🏛️ Servicios",q:"¿Cuál es el horario de la Biblioteca?",k:"biblioteca libros estudiar sala estudio horario",a:"<b>Biblioteca:</b> 08:00–22:00 · Sábado 09:00–16:00."},
   {c:"🏛️ Servicios",q:"¿Hasta qué hora están el casino y las cafeterías?",k:"casino cafeteria comida almuerzo colacion snack gaudi cis comer kiosco",a:"Casino 08:00–21:30 · Cafetería CIS 08:00–20:00 (Sáb 08:00–17:00) · Cafetería Gaudí 09:00–22:00 · Cafetería Snack 08:00–17:00. <i>(Horarios provisorios)</i>"},
   // Enlaces
   {c:"🔗 Enlaces",q:"¿Dónde veo el calendario académico?",k:"calendario academico fechas oficiales pdf documento ver calendario",a:"Tienes el calendario académico 2026 completo en la pestaña <b>Más → Enlaces útiles</b>."},
   {c:"🔗 Enlaces",q:"¿Dónde veo becas y beneficios?",k:"beca becas beneficio beneficios apoyo gratuidad ayuda economica financiamiento",a:"En la pestaña <b>Más → Enlaces útiles</b> está el enlace a <b>Beneficios y apoyo estudiantil</b> de la Universidad."},
   // Apoyo y bienestar
   {c:"🫶 Apoyo y bienestar",q:"¿Dónde reporto una situación de acoso, violencia o discriminación de género?",k:"acoso violencia discriminacion genero reportar denuncia denunciar situacion abuso hostigamiento equidad caso vulneracion sexual",a:"A través de la <b>Dirección de Equidad de Género e Inclusión</b> de la Universidad, que es el canal oficial para reportar acoso sexual, violencia o discriminación de género. La encuentras en la pestaña <b>Más → Apoyo y bienestar</b>. Si necesitas acompañamiento, también puedes acercarte al Centro de Estudiantes."},
   {c:"🫶 Apoyo y bienestar",q:"¿Cómo pido apoyo psicopedagógico?",k:"apoyo psicopedagogico psicopedagogia acompañamiento ayuda estudio aprendizaje rendimiento concentracion organizarme tecnicas",a:"Puedes solicitarlo con el <b>formulario de apoyo psicopedagógico</b> de la Universidad, disponible en la pestaña <b>Más → Apoyo y bienestar</b>. Ahí te orientan con técnicas de estudio, organización y acompañamiento académico."},
   // Reglamento General del Estudiante de Pregrado
   {c:"📖 Reglamento",q:"¿Con qué nota apruebo un ramo?",k:"nota aprobar aprobacion minima cuatro paso aprueba calificacion aprobar ramo",a:"La nota mínima de aprobación es <b>4,0</b> (las notas van de 1,0 a 7,0). Para obtener un 4,0 se exige un nivel de logro mínimo del <b>60%</b>. El syllabus puede pedir una nota de aprobación más alta."},
   {c:"📖 Reglamento",q:"¿Qué es el examen de repetición y cuándo lo puedo dar?",k:"examen repeticion recuperativo segunda oportunidad reprobado 3.5 promedio recuperar",a:"Si en un ramo <b>teórico</b> tu promedio final queda <b>entre 3,5 y 3,9</b> y cumpliste la asistencia, puedes rendir el <b>examen de repetición</b> (en las fechas del calendario). Si obtienes 4,0 o más, tu nota final será 4,0; si no, mantienes la nota que tenías."},
   {c:"📖 Reglamento",q:"¿Cuánta asistencia necesito?",k:"asistencia minima faltar inasistencia porcentaje asistir cuanta falta",a:"En Vespertino TECH debes asistir <b>presencialmente en aula al 50%</b> de las actividades teóricas de cada asignatura, y al <b>100%</b> en talleres, laboratorios o prácticas (art. 21, texto de la Res. de Rectoría N°283/2024, vigente desde 2025). El syllabus puede fijar otras formas de verificar tu participación.",j:"tech"},
   {c:"📖 Reglamento",q:"¿Cómo se calcula la nota final del ramo?",k:"nota final calculo ponderacion porcentaje acumulativa evaluaciones promedio ponderado como se calcula",a:"En ramos trimestrales: <b>2 evaluaciones regulares = 70%</b> y <b>1 evaluación acumulativa</b> (foros, quiz, trabajos) <b>= 30%</b>. La nota final es ese promedio ponderado, salvo que el syllabus indique otro sistema.",j:"tech"},
   {c:"📖 Reglamento",q:"¿Qué pasa si falto a una prueba?",k:"falto falte no asisti prueba evaluacion ausente justificar uno ausencia",a:"Si no asistes a una evaluación, se califica con <b>1,0</b> (lo mismo si hay copia o fraude). Si tuviste una causa justificada, debes presentar la solicitud de excepción en la Dirección de Carrera dentro de los plazos."},
   {c:"📖 Reglamento",q:"¿Cuándo me entregan las notas y cómo pido recorrección?",k:"notas plazo entrega recorreccion revision recorregir reclamar dias publican",a:"El docente informa la nota en un máximo de <b>10 días corridos</b> tras la evaluación. Desde que se publica, tienes <b>3 días corridos</b> para pedirle la revisión de tu evaluación."},
   {c:"📖 Reglamento",q:"¿Cuántas veces puedo reprobar un ramo antes de que me eliminen?",k:"reprobar reprobado eliminacion eliminado cuantas veces repetir eliminan tres",a:"Puedes cursar una asignatura hasta <b>3 veces</b>. Te eliminan de la carrera si: (a) repruebas <b>3 veces la misma asignatura</b>, o (b) repruebas el <b>50% de las asignaturas</b> cursadas al término del <b>8º nivel</b> (régimen trimestral).",j:"tech"},
   {c:"📖 Reglamento",q:"Si repruebo un ramo, ¿qué tengo que hacer?",k:"reprobe reprobado ramo repetir volver cursar siguiente obligatorio inscribir arrastro",a:"El ramo reprobado debes cursarlo en el <b>período siguiente en que se dicte</b>, y la carrera lo inscribe <b>obligatoriamente</b> (sin derecho a sacarlo de tu carga)."},
   {c:"📖 Reglamento",q:"¿Cuántos niveles puedo tomar al mismo tiempo?",k:"niveles cuantos ramos tomar inscribir adelantar consecutivos carga cruzar",a:"En régimen trimestral el reglamento permite inscribir asignaturas de <b>hasta 4 niveles distintos y consecutivos</b> (art. 17), partiendo del nivel más bajo que tengas pendiente y cumpliendo los prerrequisitos.<br><b>Ojo:</b> la Dirección de Carrera interpreta ese rango como una vía para <b>recuperar asignaturas pendientes</b>, no para adelantar. Por eso <b>no se autorizan asignaturas de niveles superiores al que cursas</b>. Casos excepcionales se solicitan a la Dirección de Carrera.",j:"tech"},
   {c:"📖 Reglamento",q:"¿Puedo bajar mi carga académica si me enfermo?",k:"bajar rebajar disminuir carga academica enfermedad enfermo reducir rebaja",a:"Sí. Por enfermedad certificada u otra causa grave puedes pedir disminuir tu carga <b>hasta en un 50%</b> a la Dirección de Carrera, a más tardar <b>4 semanas antes del término del trimestre</b>.",j:"tech"},
   {c:"📖 Reglamento",q:"¿Qué son la suspensión, anulación y retiro?",k:"suspension anulacion retiro abandono interrupcion congelar pausar dejar estudios",a:"<b>Suspensión:</b> pausar tus estudios un tiempo (antes de tomar carga). <b>Anulación:</b> dejar sin efecto todos los ramos inscritos (en la fecha del calendario). <b>Retiro:</b> dejar la carrera; no borra notas ni carga. Suspensión y anulación: hasta 2 veces cada una, máx. 1 año por vez."},
   {c:"📖 Reglamento",q:"Si me eliminan, ¿puedo seguir estudiando?",k:"eliminado eliminacion continuidad seguir continuar gracia apelar solicitud comision",a:"El estudiante eliminado puede pedir <b>continuidad de estudios</b> por causa grave justificada, dentro de los plazos del calendario. Lo resuelve la <b>Comisión de Gracia</b> de Sede y su decisión es inapelable."},
   {c:"📖 Reglamento",q:"¿Qué necesito para titularme?",k:"titulo titular titulacion egreso licenciado examen grado practica requisitos egresar",a:"Para el título profesional debes: aprobar todas las asignaturas del plan, realizar y aprobar la(s) práctica(s), rendir y aprobar el examen de título/grado (hasta 3 oportunidades) y estar al día con la Universidad. Tras egresar tienes hasta 2 años para completar las actividades de titulación."},
   {c:"📖 Reglamento",q:"¿Qué es el Ius Postulandi?",k:"ius postulandi certificado tercer año postular tribunales iuspostulandi",a:"Para que te emitan el certificado de <b>Ius Postulandi</b>, debes tener inscritas <b>todas las asignaturas del 3er año</b> de la carrera de Derecho."},
   {c:"📖 Reglamento",q:"¿Qué requisitos hay para ser parte del Centro de Estudiantes?",k:"centro estudiantes requisitos postular directiva ser miembro candidato promedio elegible",a:"Para integrar la directiva del Centro de Estudiantes necesitas: ser <b>estudiante regular</b> de la carrera, no estar sancionado, y tener <b>promedio igual o superior a 5,0</b> en los dos semestres anteriores (salvo estudiantes de primer año).",j:"tech"},
   {c:"🏛️ Servicios",q:"¿Cómo saco un certificado (alumno regular, notas, etc.)?",k:"certificado certificados alumno regular concentracion notas tramite documento solicitar registro curricular",a:"Los certificados los gestiona <b>Registro Curricular</b> (Edificio Sector Sur). Escríbeles a <b>registrocurriculartco@uautonoma.cl</b> o acércate: Lun a Jue 08:30–13:30 y 15:00–18:30, Vie hasta 18:00.<br>💡 <b>Tip:</b> los de <b>concentración de notas</b> y <b>estudiante regular</b> puedes descargarlos al toque <b>online por Banner</b> (mira «¿Cómo saco un certificado online?»)."},
   {c:"🏛️ Servicios",q:"¿Cómo saco un certificado online (notas o estudiante regular)?",k:"certificado online on line en linea banner autoservicio portal concentracion notas alumno estudiante regular descargar pdf solicitud de servicio sacar tramite menu de servicio",a:"Puedes descargarlo tú mismo desde <b>Banner</b> (Portal de Autoservicio), sin pasar por Registro Curricular:<br>1️⃣ Entra a la <b>Intranet de Alumnos</b> y abre <b>Banner</b> (en el menú de íconos de servicios).<br>2️⃣ Ve a la pestaña <b>Menú de Servicio</b> y pincha <b>Solicitud de servicio</b>.<br>3️⃣ En <b>Categoría</b> elige <b>Certificados On-Line</b>, y en <b>Servicio</b> elige <b>Certificado Concentración de Notas</b> o <b>Certificado Estudiante Regular</b>. Pincha <b>Continuar</b>.<br>4️⃣ Selecciona tu <b>Programa</b> y el <b>Período</b> (siempre el más reciente en año y bloque) y toca <b>Guardar</b>.<br>5️⃣ En <b>Ver status de solicitud</b>, pincha <b>Documento</b> y el certificado se descarga en <b>PDF</b> automáticamente."},
   {c:"🏛️ Servicios",q:"¿Dónde pago el arancel o veo mi situación financiera?",k:"pago arancel pagar cuota mensualidad finanzas deuda situacion financiera dinero plata cobranza",a:"En <b>Finanzas</b>: <b>finanzas.temuco@uautonoma.cl</b> · +56 45 289 5244 / 5245 / 5051. Atención Lun a Jue 08:00–13:15 y 15:00–18:15."},
   {c:"🏛️ Servicios",q:"¿Hay gimnasio o dónde puedo hacer deporte?",k:"deporte deportes gimnasio gym coliseo ramas deportivas actividad fisica entrenar futbol",a:"La Universidad cuenta con <b>Coliseo deportivo</b> y actividades a través de <b>Experiencia UA</b>. Revisa los horarios en <b>Más → Horarios de servicios</b>."},
   {c:"🏛️ Servicios",q:"¿Dónde está la fotocopiadora y en qué horario?",k:"fotocopia fotocopiadora imprimir impresion copias anillado",a:"Encuentras el horario de la <b>Fotocopiadora</b> en la pestaña <b>Más → Horarios de servicios</b>."},
   {c:"🏛️ Servicios",q:"¿Qué es Experiencia UA?",k:"experiencia ua dae bienestar vida estudiantil deporte cultura actividades",a:"<b>Experiencia UA</b> reúne los servicios de vida estudiantil: bienestar, deporte, cultura y actividades. Mira sus horarios en <b>Más → Horarios de servicios</b> y los beneficios en <b>Más → Enlaces útiles</b>."},
   {c:"📱 La app",q:"¿Cómo instalo UApp en mi teléfono?",k:"instalar app aplicacion descargar pantalla inicio agregar telefono celular",a:"En <b>Android</b>: ábrela en Chrome → menú (los tres puntos) → 'Agregar a pantalla de inicio'. En <b>iPhone</b>: ábrela en Safari → botón Compartir → 'Agregar a inicio'. ¡Es gratis!"},
   {c:"📱 La app",q:"¿Cómo respaldo mi avance para no perderlo?",k:"respaldo respaldar guardar backup avance perder cambiar telefono restaurar copia",a:"En la pestaña <b>Más → Respaldo de tus datos</b>, toca <b>Descargar respaldo</b> para guardar una copia de tu avance, tus notas y tus ramos, y <b>Cargar un respaldo</b> para recuperarla en otro teléfono."},
   {c:"📱 La app",q:"¿Mis datos están seguros? ¿Quién los ve?",k:"datos privacidad seguro seguridad personales ven guardan informacion",a:"Tu avance, notas y ramos se guardan <b>solo en tu dispositivo</b>: no se envían a ningún servidor ni los vemos nosotros. Lee más en <b>Términos y Privacidad</b>, en el pie de la app."},
   {c:"📱 La app",q:"¿Cómo hago una solicitud al Centro de Estudiantes?",k:"solicitud solicitudes peticion pedir tramite formulario consulta caso",a:"Ve a la pestaña <b>Más → Tu Centro de Estudiantes</b> y toca <b>Hacer una solicitud</b>: completas el formulario y nosotros lo revisamos. También por Instagram @ccee.derechouatco.",j:"tech"},
   {c:"📱 La app",q:"¿Puedo usar modo oscuro o agrandar la letra?",k:"modo oscuro tema noche letra grande tamaño accesibilidad contraste animaciones",a:"Sí. Toca el botón de <b>accesibilidad</b> (abajo a la izquierda): ahí eliges <b>tema claro/oscuro/automático</b>, <b>tamaño de letra</b> y <b>reducir animaciones</b>."},
   {c:"📝 Inscripción",q:"¿Cómo convalido ramos o hago un traslado de carrera?",k:"convalidar convalidacion homologar homologacion traslado cambio carrera reconocimiento ramos validacion estudios traspaso",a:"Las convalidaciones y traslados se rigen por el <b>Reglamento de Validación de Estudios y Traslados</b> y los gestiona la <b>Dirección de Carrera</b> junto con Registro Curricular. Acércate a secretaría de Derecho (derecho.temuco01@cloud.uautonoma.cl) para iniciar el trámite dentro de los plazos."},
   {c:"📖 Reglamento",q:"¿Cómo justifico una inasistencia o falta médica?",k:"justificar justificacion inasistencia falta medica certificado licencia ausencia enfermo no fui",a:"Presenta el <b>certificado o documento que respalde</b> tu inasistencia a la <b>Dirección de Carrera</b> dentro de los plazos del reglamento. Es clave hacerlo si faltaste a una evaluación, para no quedar con nota 1,0."},
   {c:"👤 Autoridades",q:"Tengo un problema con un profesor o un ramo, ¿a quién acudo?",k:"problema profesor docente conflicto ramo reclamo queja a quien acudir ayuda academica situacion clase",a:"Puedes hablar con el <b>Coordinador vespertino, Fernando Bravo</b> (fernando.bravo@uautonoma.cl) o con la <b>Secretaría académica</b>. Y si necesitas apoyo o que te acompañen, cuenta con tu <b>Centro de Estudiantes</b> (@ccee.derechouatco).",j:"vesp"},
   {c:"📝 Inscripción",q:"¿Qué es la encuesta de evaluación docente y por qué importa?",k:"encuesta evaluacion docente docencia responder obligatoria bloqueo importante opinar profesores",a:"Es la encuesta donde evalúas a tus docentes cada período. <b>Es muy importante responderla:</b> si no la completas, puedes quedar con <b>bloqueo para la toma de carga</b> de asignaturas del período siguiente. Cuando se abra, lo avisamos en el <b>Mural</b>."},
   {c:"🏛️ Servicios",q:"¿Cómo accedo a mi correo institucional o recupero mi clave?",k:"correo institucional clave contraseña acceso credenciales usuario plataforma recuperar email cuenta intranet",a:"Para tu <b>correo institucional, clave o credenciales de acceso</b>, contacta a la <b>Secretaría Administrativa de Derecho</b> (derecho.temuco01@cloud.uautonoma.cl · +56 45 289 5078), que te orientará con el soporte de la Universidad."}
  ,
   /* --- Equivalentes para régimen SEMESTRAL (Diurno y Vespertino Regular) --- */
   {c:"📖 Reglamento",q:"¿Cómo se calcula la nota final del ramo?",k:"nota final calculo calcula ponderacion ponderaciones evaluaciones porcentaje acumulativa promedio",a:"En ramos <b>semestrales</b> depende de las horas de la asignatura (Reglamento General del Estudiante, art. 25):<br>• <b>72 horas o menos:</b> 2 evaluaciones regulares = 70% + 1 acumulativa = 30%.<br>• <b>108 horas o más:</b> 3 evaluaciones regulares = 70% + 1 acumulativa = 30%.<br>La acumulativa reúne foros, quiz, ensayos y trabajos similares. El syllabus puede fijar otro sistema, así que revísalo siempre.",j:"sem"},
   {c:"📖 Reglamento",q:"¿Cuántas veces puedo reprobar un ramo antes de que me eliminen?",k:"reprobar reprobado veces eliminan eliminacion elimina tres oportunidades cuantas",a:"Puedes cursar una asignatura hasta <b>3 veces</b>. Te eliminan de la carrera si (art. 44):<br>• repruebas <b>3 veces la misma asignatura</b>, o<br>• repruebas el <b>50% de las asignaturas cursadas al término del 6º nivel</b> (régimen semestral).<br>Si te eliminan, puedes pedir continuación de estudios a la Comisión de Gracia de Sede dentro de los plazos del calendario académico.",j:"sem"},
   {c:"📖 Reglamento",q:"¿Cuántos niveles puedo tomar al mismo tiempo?",k:"niveles nivel simultaneo mismo tiempo cuantos tomar inscribir distintos consecutivos",a:"En régimen <b>semestral</b> el reglamento permite inscribir asignaturas de <b>hasta 3 niveles distintos y consecutivos</b> (art. 17), partiendo del nivel más bajo que tengas pendiente y cumpliendo los prerrequisitos. La Dirección de Carrera interpreta ese rango para <b>recuperar lo pendiente</b>, no para adelantar niveles superiores. Excepcionalmente puedes pedir a la Dirección de Carrera cursar hasta <b>36 créditos semestrales</b> o ramos de niveles superiores, con causa grave justificada.",j:"sem"},
   {c:"📖 Reglamento",q:"¿Puedo bajar mi carga académica si me enfermo?",k:"bajar disminuir carga academica enfermo enfermedad reducir menos ramos",a:"Sí. Por enfermedad certificada u otra causa grave puedes solicitar al Director de Carrera disminuir tu carga <b>hasta en un 50%</b>, a más tardar <b>6 semanas antes del término del semestre</b> (art. 16).",j:"sem"},
   {c:"📖 Reglamento",q:"¿Cuánta asistencia necesito?",k:"asistencia asistir faltas porcentaje minima minimo cuanta necesito",a:"En los programas diurnos la asistencia mínima es <b>70% en primer año</b> y <b>60% en cursos superiores</b>, y del <b>100%</b> en componentes prácticos como talleres, laboratorios o prácticas (art. 21, texto de la Res. de Rectoría N°283/2024). El syllabus puede fijar otras formas de verificar tu participación; si estudias en Vespertino Regular, confírmalo en el syllabus o en la Dirección de Carrera.",j:"sem"},
   {c:"👤 Autoridades",q:"Tengo un problema con un profesor o un ramo, ¿a quién acudo?",k:"problema profesor docente ramo conflicto reclamo queja acudo quien hablar",a:"Primero conversa con el <b>docente</b>. Si no se resuelve, acude a la <b>Secretaría académica</b> o a la <b>Dirección de Carrera de Derecho</b>, que es la instancia que resuelve estas situaciones.",j:"sem"}
  ];

  const fab=document.getElementById('chatFab'), panel=document.getElementById('chatPanel'),
        msgs=document.getElementById('chatMsgs'), chips=document.getElementById('chatChips'),
        inp=document.getElementById('chatIn'), sendb=document.getElementById('chatSend'),
        closeb=document.getElementById('chatClose');
  let greeted=false;
  /* Las categorías y los temas sugeridos se recalculan según la jornada */
  function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9ñ\s]/g," ").replace(/\s+/g," ").trim();}
  /* Palabras muy comunes que no aportan al calce */
  const STOP=["que","como","donde","cuando","cual","cuales","cuanto","cuanta","cuantos","cuantas","quien","quienes","cuesta","hace","hacer","debo","tener","para","por","con","sin","los","las","del","una","uno","unos","unas","este","esta","esto","esos","esas","hay","son","ser","estar","tiene","tengo","puedo","puede","pueden","quiero","necesito","saber","sobre","mas","muy","pero","porque","ahora","aqui","alli","algo","alguna","alguno","todo","toda","todos","todas","mi","mis","tu","tus","su","sus","yo","me","le","lo","la","el","de","en","al","se","es","un","y","o","a"];
  /* Cada respuesta puede estar acotada a una jornada:
     sin marca = sirve para todas · "tech" = solo Vespertino TECH
     "sem" = Diurno y Vespertino Regular · "vesp" = las dos vespertinas */
  function jActual(){ try{ return localStorage.getItem("jornada3_v1")||"tech"; }catch(e){ return "tech"; } }
  function faqAplica(f,j){
    if(!f.j) return true;
    if(f.j==="tech") return j==="tech";
    if(f.j==="sem")  return j==="diurno"||j==="vregular";
    if(f.j==="vesp") return j==="tech"||j==="vregular";
    return f.j===j;
  }
  function faqVisible(){ var j=jActual(); return FAQ.filter(function(f){ return faqAplica(f,j); }); }

  function palabras(q){ return norm(q).split(" ").filter(w=>w.length>2 && STOP.indexOf(w)<0); }
  function calza(w,k){ return k===w||(w.length>=4&&k.indexOf(w)===0)||(k.length>=4&&w.indexOf(k)===0); }
  /* v2.10 · ¿La respuesta guardada calza con toda la pregunta? (dos palabras clave, o todas si es una sola).
     Si no, y hay conexión, Dona busca en los reglamentos con IA en vez de responder algo parecido. */
  function calceSeguro(q,f){
    const words=palabras(q); if(!words.length) return true;
    const keys=norm(f.k).split(" ").filter(k=>k.length>2);
    const fuertes=words.filter(w=>keys.some(k=>calza(w,k))).length;
    return fuertes>=2 || fuertes===words.length;
  }
  function bestFaq(q,lista){
    const words=palabras(q);
    if(!words.length) return null;
    let best=null,bs=0,bfuerte=0;
    (lista||faqVisible()).forEach(f=>{
      const keys=norm(f.k).split(" ").filter(k=>k.length>2), qn=norm(f.q);
      let sc=0, fuertes=0;
      words.forEach(w=>{
        /* coincidencia fuerte: la palabra calza con una palabra clave del tema */
        if(keys.some(k=>calza(w,k))){ sc+=1; fuertes++; return; }
        /* coincidencia débil: la palabra aparece dentro del texto de la pregunta tipo */
        if(w.length>=5 && qn.indexOf(w)>=0) sc+=0.4;
      });
      if(sc>bs){bs=sc;best=f;bfuerte=fuertes;}
    });
    /* Solo responde si hubo al menos una coincidencia real de palabra clave,
       o varias coincidencias débiles que juntas sean significativas. */
    if(bfuerte>=1 && bs>=1) return best;
    if(bs>=1.6) return best;
    return null;
  }
  function addMsg(html,who){const d=document.createElement('div');d.className='cmsg '+who;d.innerHTML=html;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;}
  function showCats(){chips.innerHTML='';const cats=[...new Set(faqVisible().map(f=>f.c))];cats.forEach(c=>{const b=document.createElement('button');b.className='cchip';b.textContent=c;b.onclick=()=>showQs(c);chips.appendChild(b);});}
  function showQs(c){chips.innerHTML='';const back=document.createElement('button');back.className='cchip back';back.textContent='‹ Temas';back.onclick=showCats;chips.appendChild(back);faqVisible().filter(f=>f.c===c).forEach(f=>{const b=document.createElement('button');b.className='cchip';b.textContent=f.q;b.onclick=()=>{addMsg(f.q,'user');setTimeout(()=>addMsg(f.a,'bot'),260);};chips.appendChild(b);});}
  /* Registro anónimo de consultas: sirve para saber qué se pregunta y qué falta responder.
     No guarda identidad, ni sesión, ni dispositivo. Si falla, no interrumpe al usuario. */
  function logConsulta(pregunta,respondida,tema){
    try{
      if(typeof ES_PRUEBA!=="undefined"&&ES_PRUEBA)return;
      if(!sbc||!pregunta)return;
      var txt=String(pregunta).trim().slice(0,300);
      if(txt.length<3)return;
      sbc.from('consultas').insert({
        pregunta:txt,
        respondida:!!respondida,
        tema:tema||null,
        jornada:(function(){try{return localStorage.getItem("jornada3_v1")||null;}catch(e){return null;}})()
      }).then(function(r){
        if(r&&r.error&&window.console)console.warn("[UApp] No se pudo registrar la consulta:",r.error.message||r.error);
      },function(e){ if(window.console)console.warn("[UApp] Error de red al registrar la consulta:",e&&e.message); });
    }catch(e){}
  }
  function responderComoSiempre(f,otra){
    if(f){ addMsg(f.a+(window.__fuenteDona?window.__fuenteDona(f):''),'bot'); }
    else if(otra){ addMsg("Esa información todavía no la tengo cargada para tu jornada 🙏. Lo que sé de ese tema corresponde a otro régimen de estudios y no quiero darte un dato que no te sirva.<br>Puedes revisarlo en el <b>calendario académico oficial</b> de la Universidad, o consultarlo en <b>Registro Curricular</b> o en la <b>Secretaría académica</b>.",'bot'); }
    else { addMsg("No encontré una respuesta exacta 🙈. Prueba tocando un tema aquí abajo, o escríbenos al Instagram <b>@ccee.derechouatco</b> o al correo <b>cceedereua@gmail.com</b>.",'bot'); }
  }
  /* v2.10 · Un RUT, un correo o un teléfono no se guardan ni se envían a nadie */
  function datosPersonales(t){
    const s=String(t||"");
    if(/\b\d{1,2}\.?\d{3}\.?\d{3}\s*-\s*[\dkK]\b/.test(s)) return "tu RUT";
    if(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(s)) return "un correo";
    if(/(?:\+?56[\s-]?)?\b9[\s-]?\d{4}[\s-]?\d{4}\b/.test(s)) return "un teléfono";
    return null;
  }
  function ask(t,esChip){t=(t||"").trim();if(!t)return;addMsg(esc(t),'user');inp.value='';
    if(typeof logInteraccion==="function")logInteraccion("dona",esChip?"tocar tema":"preguntar");
    const pd=esChip?null:datosPersonales(t);
    if(pd){ setTimeout(()=>addMsg("Para cuidar tu privacidad no guardé ni envié tu pregunta: trae "+pd+". Escríbela de nuevo sin ese dato y te respondo 🙂",'bot'),300); return; }
    const j=jActual();
    const f=bestFaq(t);
    /* Si no calzó nada de su jornada, revisamos si la duda existe pero está
       cargada para otra: mejor decirlo que responder algo que no le sirve. */
    let otra=null;
    if(!f){
      const ajenas=FAQ.filter(function(x){ return !faqAplica(x,j); });
      otra=bestFaq(t,ajenas);
    }
    if(!esChip && iaDisponible() && (!f || !calceSeguro(t,f))){ preguntarIA(t,j,f,otra); return; }
    if(!esChip)logConsulta(t,!!f,f?f.c:(otra?otra.c:null));
    setTimeout(()=>responderComoSiempre(f,otra),300);}

  /* ===== v2.10 · Dona con IA =====
     Cuando ninguna respuesta guardada calza bien, Dona le pregunta a la función «dona» de Supabase. Esa función
     responde con Claude (Anthropic) usando solo seis reglamentos de la UA y la ficha de la carrera (v2.11), y devuelve el texto literal de cada
     artículo citado, sacado de la base. Sin conexión, con el tope del día o si algo falla, Dona responde como siempre.
     El teléfono se identifica con un código al azar (solo para el tope diario; la base guarda un resumen que cambia
     cada día). La clave de la API vive en Supabase, nunca en la app. */
  function iaDisponible(){
    try{ return typeof fetch==="function" && typeof SB_URL==="string" && !(typeof ES_PRUEBA!=="undefined"&&ES_PRUEBA) && navigator.onLine!==false; }
    catch(e){ return false; }
  }
  function telefonoIA(){
    let v=null; try{ v=localStorage.getItem("dona_tel_v1"); }catch(e){}
    if(!v||!/^[0-9a-f-]{36}$/.test(v)){
      v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g,function(){return (Math.random()*16|0).toString(16);});
      try{ localStorage.setItem("dona_tel_v1",v); }catch(e){}
    }
    return v;
  }
  function llamarIA(datos){
    const ctrl=(typeof AbortController==="function")?new AbortController():null;
    const reloj=ctrl?setTimeout(function(){ ctrl.abort(); },30000):null;
    return fetch(SB_URL+"/functions/v1/dona",{method:"POST",headers:{"content-type":"application/json","apikey":SB_KEY},body:JSON.stringify(datos),signal:ctrl?ctrl.signal:undefined})
      .then(function(r){ return r.json().catch(function(){ return {estado:"error"}; }); })
      .finally(function(){ if(reloj) clearTimeout(reloj); });
  }
  function htmlIA(d){
    let h='<div class="ia-txt">'+esc(d.respuesta||"").replace(/\n/g,"<br>")+'</div>';
    if(d.contacto) h+='<div class="ia-contacto">📬 '+esc(d.contacto)+'</div>';
    (d.citas||[]).forEach(function(c){
      /* v2.11 · la ficha de la carrera (ids «ficha-…») se muestra con su tema y su fecha, no como artículo */
      var ficha=/^ficha-/.test(String(c.id||""));
      var tit=ficha?esc(c.seccion||"Datos de la carrera")+' · Ficha de la carrera':'Art. '+esc(c.articulo)+' · '+esc(c.nombre);
      var sub=ficha?esc(c.norma):esc(c.norma)+(c.seccion?' · '+esc(c.seccion):'');
      h+='<details class="ia-art"><summary>'+tit+'</summary>'+
         '<div class="ia-norma">'+sub+'</div>'+
         '<div class="ia-literal">'+esc(c.texto)+'</div>'+(c.nota?'<div class="ia-norma">'+esc(c.nota)+'</div>':'')+'</details>';
    });
    h+='<div class="ia-etq">✨ Generada con IA a partir de los reglamentos de la UA y la ficha de la carrera. Revisa la fuente citada.</div>';
    if(d.id&&d.token) h+='<div class="ia-util" data-id="'+esc(d.id)+'" data-token="'+esc(d.token)+'">¿Te sirvió? <button type="button" data-u="1" aria-label="Sí, me sirvió">👍</button> <button type="button" data-u="0" aria-label="No me sirvió">👎</button></div>';
    return h;
  }
  function preguntarIA(t,j,f,otra){
    const espera=document.createElement('div'); espera.className='cmsg bot ia-espera'; espera.setAttribute('aria-label','Dona está buscando en los reglamentos');
    espera.innerHTML='Buscando en los reglamentos<span class="ia-pts"><span>.</span><span>.</span><span>.</span></span>';
    msgs.appendChild(espera); msgs.scrollTop=msgs.scrollHeight;
    if(typeof logInteraccion==="function")logInteraccion("dona","preguntar con IA");
    llamarIA({pregunta:t.slice(0,300),jornada:j,telefono:telefonoIA()}).catch(function(){ return {estado:"error"}; }).then(function(d){
      espera.remove();
      const e=d&&d.estado;
      if(e==="respondida"||e==="sin_base"||e==="fuera_de_tema"){
        logConsulta(t,e==="respondida","IA");
        const m=document.createElement('div'); m.className='cmsg bot ia'; m.innerHTML=htmlIA(d); msgs.appendChild(m); msgs.scrollTop=msgs.scrollHeight;
        return;
      }
      if(e==="datos_personales"){ addMsg("Para cuidar tu privacidad no envié tu pregunta: parece traer datos personales. Escríbela de nuevo sin ellos 🙂",'bot'); return; }
      logConsulta(t,!!f,f?f.c:(otra?otra.c:null));
      if(e==="limite") addMsg("Por hoy ya usaste las preguntas con IA de este teléfono. Te respondo con lo que tengo guardado:",'bot');
      responderComoSiempre(f,otra);
    });
  }
  /* «¿Te sirvió?»: se marca la respuesta guardada; no envía nada más */
  msgs.addEventListener('click',function(ev){
    const b=ev.target.closest&&ev.target.closest('.ia-util button'); if(!b) return;
    const box=b.parentNode, id=Number(box.getAttribute('data-id')), token=box.getAttribute('data-token');
    box.textContent=b.getAttribute('data-u')==="1"?"¡Gracias! 🙌":"Gracias. Revisaremos esta respuesta 🙏";
    if(iaDisponible()) llamarIA({accion:"valorar",id:id,token:token,util:b.getAttribute('data-u')==="1"}).catch(function(){});
  });
  function openChat(){panel.style.display='flex';fab.style.display='none';if(!greeted){greeted=true;addMsg("¡Hola! 👋 Soy <b>Dona</b>, el asistente de la carrera de Derecho. Pregúntame sobre fechas, inscripción de ramos, reglamento, apoyo, servicios o contactos. Si no tengo la respuesta guardada, la busco en los reglamentos de la UA con IA.<br><span class=\"cnota\">Guardamos las preguntas sin tus datos para mejorar las respuestas; las que respondo con IA las procesa Anthropic. No escribas datos personales.</span>",'bot');showCats();}setTimeout(()=>inp.focus(),100);}
  function closeChat(){panel.style.display='none';fab.style.display='flex';uappDialogo.cerrado(panel);}
  fab.onclick=function(){ openChat(); uappDialogo.abrir(panel,panel,closeChat,inp); }; closeb.onclick=closeChat;
  sendb.onclick=()=>ask(inp.value);
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ask(inp.value);}});
})();
