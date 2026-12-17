/* UApp · versión de prueba (miuapp.cl/demo) · simulador.
 *
 * Se carga antes que la app y hace tres cosas, solo en esta página:
 *   1. Mueve el reloj al momento del año elegido (toma de carga, día de clases, exámenes o vacaciones).
 *   2. Guarda todo en una memoria aparte: no lee ni escribe los datos reales de este navegador, y al cambiar
 *      de momento parte de cero.
 *   3. Reemplaza la base de datos por datos ficticios: no se envía nada (visitas, preguntas, puntos) y la página
 *      además prohíbe por política de contenidos conectarse a la base.
 * Lo que la persona ve es la app real, con los mismos archivos: solo cambian el reloj y los datos.
 * Al publicar una versión nueva, `_desarrollo/demo/armar-demo.py` rehace demo/index.html desde index.html.
 */
(function () {
  "use strict";
  var R = Date;
  /* Sede y jornada: por ahora todas las sedes muestran los datos de Temuco; en todas se ofrecen Diurno y TECH */
  var SEDES = { providencia: "Providencia", elllano: "El Llano", talca: "Talca", temuco: "Temuco" };
  var JORNADAS = { diurno: "Diurno", tech: "Vespertino TECH" };
  /* Cada momento tiene su fecha y hora según la jornada (la clase de la tarde en TECH, de la mañana en Diurno) */
  var MOMENTOS = {
    toma: { nombre: "Toma de carga",
      tech:   { f: [2026, 8, 8, 18, 25], desc: "Martes 8 de septiembre, 18:25: semana de modificación de inscripción. Todavía no marca sus ramos." },
      diurno: { f: [2026, 7, 6, 10, 0],  desc: "Jueves 6 de agosto, antes de que empiecen las clases del semestre. Todavía no marca sus ramos." } },
    clases: { nombre: "Día de clases",
      tech:   { f: [2026, 9, 20, 19, 40], desc: "Martes 20 de octubre, 19:40: está en clase y mañana tiene su primera prueba de Derecho Mercantil." },
      diurno: { f: [2026, 9, 20, 10, 40], desc: "Martes 20 de octubre, 10:40: está en clase de Teoría de la Reacción Penal." } },
    examenes: { nombre: "Semana de exámenes",
      tech:   { f: [2026, 11, 7, 10, 0], desc: "Lunes 7 de diciembre: terminaron las clases y vienen los exámenes." },
      diurno: { f: [2026, 11, 7, 10, 0], desc: "Lunes 7 de diciembre: semana de exámenes del semestre." } },
    vacaciones: { nombre: "Vacaciones",
      tech:   { f: [2026, 11, 21, 11, 0], desc: "Lunes 21 de diciembre: terminó el trimestre." },
      diurno: { f: [2026, 11, 21, 11, 0], desc: "Lunes 21 de diciembre: terminó el semestre." } }
  };
  var CLAVE_M = "uapp_demo_momento", CLAVE_S = "uapp_demo_sede", CLAVE_J = "uapp_demo_jornada", CLAVE_LS = "uapp_demo_datos";
  var ss = window.sessionStorage;
  function leerSS(k) { try { return ss.getItem(k); } catch (e) { return null; } }
  var m = leerSS(CLAVE_M), sede = leerSS(CLAVE_S), jor = leerSS(CLAVE_J);
  if (!MOMENTOS[m]) m = "clases";
  if (!SEDES[sede]) sede = "temuco";
  if (!JORNADAS[jor]) jor = "tech";
  var M = { nombre: MOMENTOS[m].nombre, f: MOMENTOS[m][jor].f, desc: MOMENTOS[m][jor].desc };

  /* ── 1. Reloj ── */
  var base = new R(M.f[0], M.f[1], M.f[2], M.f[3], M.f[4]).getTime(), real0 = R.now();
  function ahora() { return base + (R.now() - real0); }
  function Falsa(a, b, c, d, e, f, g) {
    if (!(this instanceof Falsa)) return new R(ahora()).toString();
    var n = arguments.length;
    var x = n === 0 ? new R(ahora()) : n === 1 ? new R(a) : new R(a, b, n > 2 ? c : 1, n > 3 ? d : 0, n > 4 ? e : 0, n > 5 ? f : 0, n > 6 ? g : 0);
    Object.setPrototypeOf(x, Falsa.prototype);
    return x;
  }
  Falsa.prototype = Object.create(R.prototype, { constructor: { value: Falsa, writable: true, configurable: true } });
  Object.setPrototypeOf(Falsa, R);
  Falsa.now = ahora; Falsa.UTC = R.UTC; Falsa.parse = R.parse;
  window.Date = Falsa;

  function dia(d) { var x = new R(base); x.setDate(x.getDate() + (d || 0)); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); }
  function instante(d, h) { var x = new R(base); x.setDate(x.getDate() + (d || 0)); x.setHours(h || 9, 0, 0, 0); return x.toISOString(); }

  /* ── 2. Datos de la persona de prueba ──
     TECH: 3er año, sección 1 del nivel 9 (aprobó los niveles 1 a 8).
     Diurno: 2º año, semestre 4, sección 1 (aprobó los semestres 1 a 3 de la malla semestral, Res. 165/2022). */
  var DIURNO_APROBADOS = [1, 2, 3, 4, 6, 10, 5, 7, 8, 9, 11, 12, 13, 14, 15, 16, 18, 20];
  var DIURNO_SEMESTRE4 = [17, 19, 21, 22, 23, 24];
  function semilla() {
    var s = {}, malla = {}, ins = {};
    s["jornada3_v1"] = jor;
    s["malla_sel_v1"] = "ajustada";
    if (jor === "diurno") {
      DIURNO_APROBADOS.forEach(function (id) { malla[id] = "ok"; });
      s["malla_sem_diurno_v1"] = JSON.stringify(malla);
      DIURNO_SEMESTRE4.forEach(function (id) { ins[id] = "aj_n4_sec1"; });
      if (m !== "toma") s["insc_sec_diurno_v1_2026-S2"] = JSON.stringify(ins);
    } else {
      for (var id = 1; id <= 31; id++) malla[id] = "ok";
      s["malla_derecho_v4"] = JSON.stringify(malla);
      if (m !== "toma") s["insc_sec_v1_2026-T3"] = JSON.stringify({ "32": "n9s1", "33": "n9s1", "34": "n9s1", "35": "n9s1" });
    }
    s["lab_yo_v1"] = "d3m0d3m0-0000-4000-8000-000000000001";
    s["lab_apodo_v1"] = "Themis";
    s["dona_tel_v1"] = "d3m0d3m0-0000-4000-8000-000000000002";
    s["uapp_estudio_v1"] = JSON.stringify(estudio());
    return s;
  }
  /* Iuris Lab: lleva semanas repasando Teoría y Fuentes de las Obligaciones; hoy le tocan algunas tarjetas */
  function estudio() {
    var E = { c: {}, h: {}, p: {}, n: {}, cfg: {}, r: [], rep: {} };
    var mazos = [["teoria-obligaciones", "o01t", 21], ["teoria-obligaciones", "o02t", 21], ["teoria-obligaciones", "o03t", 25], ["bienes", "bi", 40]];
    var k = 0;
    mazos.forEach(function (z) {
      for (var i = 1; i <= z[2]; i++) {
        var id = z[1] + ("0" + i).slice(-2), r = (k++ * 37) % 100;
        var u = r < 62 ? "v" : r < 82 ? "a" : "r";
        var iv = u === "v" ? [3, 8, 21, 34][k % 4] : u === "a" ? [1, 2, 4][k % 3] : 1;
        var hace = (k % 9) + 1, due = dia(-hace + iv);
        E.c[z[0] + "/" + id] = { iv: iv, ef: u === "v" ? 2.6 : u === "a" ? 2.2 : 1.9, n: 2 + (k % 5), l: u === "r" ? 1 : 0, due: due, u: u, f: dia(-hace) };
        E.r.push([dia(-hace), z[0], id, u]);
      }
    });
    for (var d = 14; d >= 1; d--) { var v = 6 + (d * 5) % 11, a = 2 + d % 3, rr = d % 4; E.h[dia(-d)] = { v: v, a: a, r: rr, ok: 4 + d % 5, tot: 6 + d % 4 }; }
    E.p["teoria-obligaciones"] = { int: [{ f: dia(-12), ok: 14, tot: 20, nota: 4.9 }, { f: dia(-4), ok: 17, tot: 20, nota: 6.1 }] };
    E.p["bienes"] = { int: [{ f: dia(-6), ok: 15, tot: 20, nota: 5.2 }] };
    return E;
  }

  var datos = null;
  try { var g = ss.getItem(CLAVE_LS); if (g) datos = JSON.parse(g); } catch (e) {}
  if (!datos || typeof datos !== "object") datos = semilla();
  function persistir() { try { ss.setItem(CLAVE_LS, JSON.stringify(datos)); } catch (e) {} }
  persistir();
  var tiene = function (k) { return Object.prototype.hasOwnProperty.call(datos, k); };
  var memoria = {
    getItem: function (k) { k = String(k); return tiene(k) ? datos[k] : null; },
    setItem: function (k, v) { datos[String(k)] = String(v); persistir(); },
    removeItem: function (k) { delete datos[String(k)]; persistir(); },
    clear: function () { datos = {}; persistir(); },
    key: function (i) { return Object.keys(datos)[i] || null; }
  };
  Object.defineProperty(memoria, "length", { get: function () { return Object.keys(datos).length; } });
  try { Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return memoria; } }); } catch (e) {}

  /* Sin service worker: la prueba no se instala ni reemplaza a la app guardada */
  var swFalso = { controller: null, addEventListener: function () {}, removeEventListener: function () {},
    register: function () { return new Promise(function () {}); }, getRegistration: function () { return Promise.resolve(undefined); },
    getRegistrations: function () { return Promise.resolve([]); }, ready: new Promise(function () {}) };
  try { Object.defineProperty(navigator, "serviceWorker", { configurable: true, get: function () { return swFalso; } }); } catch (e) {}

  /* ── 3. Base de datos ficticia ── */
  var FALLOS = [
    { id: 29, nivel: "fallo", jornada: "todas", publicado: true, autor: "UApp", desde: dia(-1), hasta: dia(6), created_at: instante(-1, 9),
      titulo: "¿Puedo usar la marca de mi competencia como palabra clave en Google?",
      texto: "Corte Suprema, Cuarta Sala · Rol N° 56.765-2024 · 27 de noviembre de 2026 · Derecho Mercantil\n\nQué pasó: una empresa que ofrece sistemas para ordenar filas de espera hizo una campaña en Google en la que puso la marca de su competidora directa en el título de sus anuncios y como palabra clave. Según la demanda, quien buscaba a la competidora veía primero el anuncio de la otra empresa. La campaña la había encargado a un tercero.\n\nQué resolvió la Corte: rechazó los recursos de casación en la forma y en el fondo, y dejó firme la condena por competencia desleal y por infracción de marca. Encargar la publicidad a otro no libera al anunciante: debe controlar lo que se publica en su nombre. Además, la competencia desleal no exige probar dolo; basta con que se cumplan los elementos que fija la ley.\n\nPor qué importa: muestra el tipo general del artículo 3 de la Ley N° 20.169 (la conducta contraria a la buena fe que, por medios ilegítimos, busca desviar clientela) aplicado al marketing digital, y que unos mismos hechos pueden infringir a la vez la ley de competencia desleal y la de propiedad industrial." },
    { id: 30, nivel: "fallo", jornada: "todas", publicado: true, autor: "UApp", desde: dia(-1), hasta: dia(6), created_at: instante(-1, 8),
      titulo: "¿Es válido rematar un inmueble que un juez prohibió enajenar?",
      texto: "Corte Suprema, Primera Sala · Rol N° 42.020-2025 · 2 de diciembre de 2026 · Derecho Civil\n\nQué pasó: En una causa penal, un juzgado de garantía prohibió celebrar actos y contratos sobre el inmueble del imputado. Aun así, en un juicio ejecutivo, el inmueble se remató y se adjudicó al acreedor, sin autorización de ese juzgado. Años después, una querellante de esa causa pidió la nulidad absoluta de la venta.\n\nQué resolvió la Corte: Rechazó la casación y dejó firme la nulidad. Reiteró que «enajenación» se entiende en sentido amplio, que el «embargo» del art. 1464 N° 3 del Código Civil incluye cualquier prohibición o medida precautoria y que la regla rige también en las ventas forzadas, porque la ley no distingue. Además, el art. 1810 impide vender lo que no se puede enajenar.\n\nPor qué importa: Es materia clásica de Acto Jurídico: hay objeto ilícito en la enajenación de cosas embargadas sin permiso del juez o del acreedor, y se sanciona con nulidad absoluta (art. 1682), que puede alegar todo el que tenga interés en ello (art. 1683). Y conecta con Procesal: un remate no pasa por encima de una prohibición vigente, aunque la haya dictado otro tribunal." }
  ];
  /* Fallos reales (los de la semana del 7 de diciembre). En los momentos anteriores a su fecha se omite la fecha
     de la sentencia, para que la prueba no muestre un fallo «del futuro»; el resto del texto queda igual */
  FALLOS.forEach(function (f) {
    var mm = /· (\d{1,2}) de (noviembre|diciembre) de 2026 ·/.exec(f.texto);
    if (mm && base < new R(2026, mm[2] === "noviembre" ? 10 : 11, +mm[1]).getTime()) f.texto = f.texto.replace(" " + mm[0].slice(0, -2), "");
  });
  function avisos() {
    var L = [
      { id: 901, nivel: "importante", titulo: "Cambio de sala: Derecho Mercantil", autor: "Carrera de Derecho · Teams", desde: dia(0), hasta: dia(1), created_at: instante(0, 12), fijado: true,
        texto: "Esta semana, la clase de Derecho Mercantil de la sección 1 se hará en la sala H-33 (aviso de ejemplo)." },
      { id: 902, nivel: "info", titulo: "Postulación a Clínica Jurídica", autor: "Carrera de Derecho · Teams", desde: dia(-2), hasta: dia(5), created_at: instante(-2, 16),
        texto: "Quienes deban cursar Clínica Jurídica el próximo período pueden postular hasta el viernes, en el formulario de la Dirección (aviso de ejemplo).",
        doc_url: "https://forms.cloud.microsoft/demo-uapp", doc_label: "Postular" },
      { id: 903, nivel: "evento", titulo: "Charla: el juicio oral paso a paso", autor: "UApp", desde: dia(-1), hasta: dia(2), created_at: instante(-1, 18),
        texto: "Jueves a las 19:00, en el auditorio de la sede, con transmisión en vivo. Abierta a todas las jornadas (aviso de ejemplo)." },
      { id: 904, nivel: "normal", titulo: "Mentores y mentoras de los novatos 2027", autor: "Carrera de Derecho · Teams", desde: dia(-5), hasta: dia(9), created_at: instante(-5, 11),
        texto: "Buscamos estudiantes que quieran acompañar a quienes ingresan a primer año, desde la inducción de febrero (aviso de ejemplo)." }
    ];
    var out = [];
    ["tech", "diurno", "vregular"].forEach(function (j) { L.forEach(function (a) { var b = {}; for (var k in a) b[k] = a[k]; b.jornada = j; b.publicado = true; out.push(b); }); });
    return out.concat(FALLOS);
  }
  var TABLAS = { avisos: avisos(), evaluaciones: [] };
  var RANKING = [
    { puesto: 1, apodo: "Lex_Austral", puntos: 1840 }, { puesto: 2, apodo: "Themis", puntos: 1615 },
    { puesto: 3, apodo: "CodigoBello", puntos: 1490 }, { puesto: 4, apodo: "Ulpiano", puntos: 1225 },
    { puesto: 5, apodo: "Kelsen99", puntos: 980 }, { puesto: 6, apodo: "PactaSunt", puntos: 760 },
    { puesto: 7, apodo: "Andrés_B", puntos: 545 }, { puesto: 8, apodo: "Dura_Lex", puntos: 410 }
  ];
  function consulta(tabla) {
    var filas = (TABLAS[tabla] || []).slice(), escribe = false, uno = false;
    var q = {
      select: function () { return q; }, eq: function (c, v) { filas = filas.filter(function (f) { return !(c in f) || f[c] === v; }); return q; },
      neq: function (c, v) { filas = filas.filter(function (f) { return f[c] !== v; }); return q; },
      in: function (c, v) { filas = filas.filter(function (f) { return !(c in f) || v.indexOf(f[c]) >= 0; }); return q; },
      gte: function (c, v) { filas = filas.filter(function (f) { return !(c in f) || f[c] == null || f[c] >= v; }); return q; },
      lte: function (c, v) { filas = filas.filter(function (f) { return !(c in f) || f[c] == null || f[c] <= v; }); return q; },
      or: function () { return q; }, is: function () { return q; }, not: function () { return q; }, filter: function () { return q; }, match: function () { return q; },
      order: function (c, o) { var asc = !o || o.ascending !== false; filas.sort(function (a, b) { return (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (asc ? 1 : -1); }); return q; },
      limit: function (n) { filas = filas.slice(0, n); return q; }, range: function (a, b) { filas = filas.slice(a, b + 1); return q; },
      single: function () { uno = true; return q; }, maybeSingle: function () { uno = true; return q; },
      insert: function () { escribe = true; return q; }, upsert: function () { escribe = true; return q; },
      update: function () { escribe = true; return q; }, delete: function () { escribe = true; return q; },
      then: function (ok, mal) { var r = { data: escribe ? null : (uno ? (filas[0] || null) : filas), error: null }; return Promise.resolve(r).then(ok, mal); }
    };
    return q;
  }
  function rpc(nombre) {
    var d = null;
    if (nombre === "lab_ranking") d = RANKING;
    else if (nombre === "lab_mi_mes") d = [{ puntos: 1615, apodo: "Themis", puesto: 2 }];
    else if (nombre === "lab_sumar") d = 1615;
    else if (nombre === "lab_apodo") d = true;
    return Promise.resolve({ data: d, error: null });
  }
  var canal = { on: function () { return canal; }, subscribe: function (cb) { try { if (cb) cb("CLOSED"); } catch (e) {} return canal; }, send: function () { return Promise.resolve("ok"); }, unsubscribe: function () { return Promise.resolve("ok"); }, track: function () { return Promise.resolve("ok"); } };
  var cliente = {
    from: consulta, rpc: rpc, channel: function () { return canal; }, removeChannel: function () { return Promise.resolve("ok"); },
    functions: { invoke: function () { return Promise.resolve({ data: null, error: { message: "prueba" } }); } },
    auth: { getSession: function () { return Promise.resolve({ data: { session: null }, error: null }); }, onAuthStateChange: function () { return { data: { subscription: { unsubscribe: function () {} } } }; } }
  };
  window.supabase = { createClient: function () { return cliente; } };

  /* ── Dona: respuestas de ejemplo, con el texto literal de los artículos ── */
  var NORMA = "Resolución de Rectoría N° 009/2024, modificada por la N° 283/2024", RGE = "Reglamento General del Estudiante de Pregrado", TIT5 = "Título V · De la interrupción de estudios", TIT4 = "Título IV · De la asistencia, evaluación y promoción";
  function cita(art, seccion, texto, nota) { return { id: "pregrado-" + art, articulo: art, nombre: RGE, norma: NORMA, seccion: seccion, texto: texto, nota: nota || "" }; }
  var EJEMPLOS = [
    { re: /congel|suspend|suspensi|anula|retir/,
      respuesta: "Sí, pero el reglamento no usa la palabra «congelar». Las opciones son suspensión, anulación y retiro, y cada una tiene reglas distintas.\n\nSuspensión: se pide antes del período de toma de carga y la resuelve el Director de Carrera. Se puede usar hasta dos veces en la carrera, por un año académico como máximo cada vez, y exige haber cursado al menos dos trimestres, justificarla por escrito y no tener deudas con la Universidad (arts. 32 y 33).\n\nAnulación: deja sin efecto todas las asignaturas inscritas del período y se pide en la fecha que fija el calendario académico (arts. 32 y 34).\n\nRetiro: puedes manifestarlo en cualquier momento del período, pero no borra la carga ni las notas (art. 35).\n\nLas solicitudes se hacen en los sistemas de gestión académica, dentro de los plazos del calendario.",
      citas: [
        cita(32, TIT5, "El concepto de \"interrupción\" comprende los procesos de suspensión, anulación, retiro y abandono:\na) Suspensión: acto por el cual el estudiante, antes del período de toma de carga académica, solicita interrumpir sus actividades académicas en la carrera, por un período determinado.\nb) Anulación: acto por el cual el estudiante, con carga académica y en la fecha establecida en el calendario académico, solicita dejar sin efecto todas las asignaturas inscritas para dicho periodo.\nc) Retiro: acto mediante el cual el estudiante manifiesta su voluntad de no continuar cursando sus actividades académicas en la carrera en que está matriculado.\nd) Abandono: acto mediante el cual la Universidad constata que un estudiante que, habiendo estado matriculado el período académico anterior y sin haber solicitado interrupción de estudios de acuerdo con lo señalado en los literales a), b) y c) precedentes, no registra matricula en el actual periodo académico.\nEstas condiciones serán reflejadas en los sistemas de gestión académica de la Universidad.\nLas solicitudes de interrupción de estudios deberán realizarse en los sistemas de gestión académica de la Universidad, dentro de los plazos establecidos en el calendario académico."),
        cita(33, TIT5, "La suspensión sólo podrá ejercerse hasta en dos oportunidades durante toda la carrera y por un plazo no superior a un año académico, en cada oportunidad, conservando su derecho a matricularse en el período académico siguiente.\nPara acceder a la suspensión, el estudiante deberá cumplir los siguientes requisitos:\na) Haber cursado, a lo menos, un semestre o un período académico anual, o dos trimestres de su carrera, según corresponda;\nb) Justificar debidamente y por escrito, las razones o fundamentos de su solicitud, indicando el plazo de suspensión; y,\nc) No tener obligaciones económicas ni deudas de material bibliográfico y/o académico con la Universidad.\nLa solicitud de suspensión será resuelta por el Director de Carrera."),
        cita(34, TIT5, "La solicitud de anulación sólo podrá ejercerse hasta en dos oportunidades durante toda la carrera y por un plazo no superior a un año académico, en cada oportunidad, conservando su derecho a matricularse en el período académico siguiente. Esta solicitud será resuelta por el Director de Carrera."),
        cita(35, TIT5, "El estudiante podrá manifestar su voluntad de retirarse en cualquier momento del periodo académico. El retiro no implica la eliminación de la carga académica ni de las calificaciones obtenidas.\nEl estudiante que se hubiere retirado podrá reincorporarse a la Universidad, asumiendo las modificaciones curriculares y debiendo incorporarse al plan de estudios vigente de su respectiva carrera. Podrá solicitar la homologación de actividades curriculares aprobadas en caso de cambio de plan de estudios, la que será resuelta por la Dirección de Carrera.\nSi el estudiante presenta un segundo retiro, solo podrá ingresar a la misma carrera, mediante una presentación especial a la Dirección de Carrera, la que será resuelta por el Consejo de Carrera.")
      ] },
    { re: /repetici|menos de (un )?4|bajo 4|3[,.]5|reprob|examen/,
      respuesta: "Si tu promedio en una asignatura teórica queda bajo 4,0, puedes rendir un examen de repetición, siempre que ese promedio sea igual o superior a 3,5 y cumplas con la asistencia exigida.\n\nEl examen se rinde en las fechas del calendario académico. Si en él sacas 4,0 o más, la nota final de la asignatura queda en 4,0; si no, mantienes la nota que tenías (art. 27).",
      citas: [cita(27, TIT4, "La nota final mínima para la aprobación de las asignaturas será cuatro coma cero (4,0), pudiendo el syllabus establecer una nota superior de aprobación. Los estudiantes que, promediando sus calificaciones, obtengan una nota inferior a 4,0 en asignaturas teóricas, podrán rendir un examen de repetición, siempre que su promedio final en la asignatura sea igual o superior a 3,5 y cumplan con la asistencia exigida por el presente Reglamento.\nEste examen se realizará en las fechas definidas en el calendario académico. Si el estudiante obtiene en examen de repetición una nota igual o superior a 4,0, la nota final de la asignatura será 4,0. En caso contrario, mantendrá la nota obtenida durante el período académico.")] },
    { re: /asistencia|falt(o|ar) a clase|porcentaje/,
      respuesta: "En la jornada vespertina TECH necesitas al menos un 50 % de asistencia presencial en las actividades teóricas de cada asignatura, y un 100 % en talleres, laboratorios y prácticas. El syllabus de cada ramo puede fijar formas distintas de verificar la participación (art. 21).",
      citas: [cita(21, TIT4, "Los estudiantes de primer año de programas diurnos deberán cumplir con una asistencia mínima del 70% del total de actividades académicas de la asignatura; los estudiantes de cursos superiores deberán cumplir con una asistencia mínima del 60%.\nEn aquellas asignaturas que consideran un componente práctico, tales como talleres, laboratorios, rotaciones clínicas, o rotaciones de práctica, los estudiantes de programas diurnos deberán evidenciar una asistencia del 100%.\nLas inasistencias y justificaciones se regirán por lo señalado en los respectivos reglamentos de carrera.\nLos syllabus podrán establecer diferentes formas de verificación de la participación en las actividades académicas.\nLos estudiantes de programas vespertinos TECH deberán cumplir con una asistencia mínima presencial en aula del 50% respecto del total de actividades teóricas planificadas en cada asignatura en el período académico que corresponda. La asistencia mínima presencial para actividades académicas del tipo taller, laboratorio, rotación clínica, o rotación de práctica, será de 100%. Los syllabus podrán establecer diferentes formas de verificación de la participación en las actividades académicas.\nLos estudiantes de programas online de primer año deberán cumplir con una participación mínima del 70% del total de actividades académicas de la asignatura; los estudiantes de cursos superiores deberán cumplir con una participación mínima del 60%. La participación de los estudiantes de programas online se verifica por la conexión oportuna a las actividades sincrónicas sumado a la participación efectiva y oportuna de foros y entrega de evaluaciones.", "Texto dado por la Resolución de Rectoría N° 283/2024, desde el período académico 2025.")] }
  ];
  function sinTilde(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  var fetchReal = window.fetch;
  window.fetch = function (url, op) {
    var u = String(url && url.url || url);
    if (/\/functions\/v1\/dona/.test(u)) {
      var cuerpo = {}; try { cuerpo = JSON.parse(op && op.body || "{}"); } catch (e) {}
      var r;
      if (cuerpo.accion === "valorar") r = { ok: true };
      else {
        var t = sinTilde(cuerpo.pregunta), ej = null;
        EJEMPLOS.forEach(function (x) { if (!ej && x.re.test(t)) ej = x; });
        r = ej ? { estado: "respondida", respuesta: ej.respuesta, citas: ej.citas, id: 1, token: "demo" } : { estado: "error" };
      }
      return new Promise(function (ok) { setTimeout(function () { ok(new Response(JSON.stringify(r), { status: 200, headers: { "content-type": "application/json" } })); }, 1100); });
    }
    if (/supabase\.co/.test(u)) return Promise.reject(new TypeError("versión de prueba: sin conexión a la base"));
    return fetchReal.apply(this, arguments);
  };

  /* Formularios reales (solicitud de toma de carga, reportes, postulaciones): en la prueba no se abren */
  function esFormulario(u) { return /forms\.(cloud\.microsoft|office\.com)/.test(String(u || "")); }
  function avisarFormulario() {
    if (window.__demoAviso) window.__demoAviso("Formulario de la Carrera", "En la app real, aquí se abre el formulario oficial con los datos ya escritos (por ejemplo, los NRC de los ramos elegidos). En la versión de prueba no se abre ni se envía nada.");
  }
  var abrirReal = window.open;
  window.open = function (u) { if (esFormulario(u)) { avisarFormulario(); return null; } return abrirReal.apply(window, arguments); };
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a && esFormulario(a.href)) { e.preventDefault(); e.stopPropagation(); avisarFormulario(); }
  }, true);

  function cambiarA(clave, valor, lista) { if (!lista[valor]) return; try { ss.setItem(clave, valor); ss.removeItem(CLAVE_LS); } catch (e) {} location.reload(); }
  window.__DEMO = {
    momento: m, momentos: MOMENTOS, actual: M,
    sede: sede, sedes: SEDES, jornada: jor, jornadas: JORNADAS,
    cambiar: function (n) { cambiarA(CLAVE_M, n, MOMENTOS); },
    cambiarSede: function (n) { cambiarA(CLAVE_S, n, SEDES); },
    cambiarJornada: function (n) { cambiarA(CLAVE_J, n, JORNADAS); },
    reiniciar: function () { try { ss.removeItem(CLAVE_LS); } catch (e) {} location.reload(); }
  };
})();
