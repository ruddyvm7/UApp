/* UApp · versión de prueba: franja «Versión de prueba», bienvenida, recorrido guiado y avisos.
 * Como el modo prueba guiado de Reittech: cada paso lleva a su pantalla, resalta lo importante y bloquea lo demás.
 * Trato de usted: está pensado para presentar UApp a directores y autoridades. Solo se carga en miuapp.cl/demo. */
(function () {
  "use strict";
  var D = window.__DEMO || { momento: "clases", momentos: {} };
  var ss = window.sessionStorage;

  function el(tag, cls, html) { var x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function tocar(sel) { var b = document.querySelector(sel); if (b) b.click(); }
  function irTab(t) { tocar('.tab[data-tab="' + t + '"]'); }
  function irSub(s) { try { if (typeof window.go === "function") window.go(s); } catch (e) {} }

  /* ── Avisos (formularios, Dona) ── */
  var aviso = null;
  window.__demoAviso = function (titulo, texto) {
    cerrarAviso();
    var velo = el("div", "dg-velo dg-oscuro"), t = el("div", "dg-tarjeta");
    t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-labelledby", "dgAvTit");
    t.innerHTML = '<p class="dg-ceja">Versión de prueba</p><h2 id="dgAvTit">' + esc(titulo) + '</h2><p>' + esc(texto) + '</p>' +
      '<div class="dg-acciones"><span></span><div class="dg-grupo"><button type="button" class="dg-prim">Entendido</button></div></div>';
    velo.onclick = cerrarAviso; t.querySelector("button").onclick = cerrarAviso;
    document.body.appendChild(velo); document.body.appendChild(t); aviso = [velo, t];
    t.querySelector("button").focus();
  };
  function cerrarAviso() { if (aviso) { aviso.forEach(function (x) { x.remove(); }); aviso = null; } }

  /* ── Franja ── */
  function franja() {
    var f = el("div", "dg-franja"); f.setAttribute("role", "region"); f.setAttribute("aria-label", "Versión de prueba");
    function ops(lista, actual, nombre) { return Object.keys(lista || {}).map(function (k) { return '<option value="' + k + '"' + (k === actual ? " selected" : "") + ">" + esc(nombre(lista[k])) + "</option>"; }).join(""); }
    var otraSede = D.sede && D.sede !== "temuco";
    f.innerHTML = '<span class="dg-sello">🧪 Versión de prueba <small>· datos ficticios' + (otraSede ? ' (los de Temuco)' : '') + ', nada se guarda ni se envía</small></span>' +
      '<span class="dg-ctrl"><span class="dg-sel">' +
      '<label for="dgSede">Sede</label><select id="dgSede">' + ops(D.sedes, D.sede, function (x) { return x; }) + '</select>' +
      '<label for="dgJornada">Jornada</label><select id="dgJornada">' + ops(D.jornadas, D.jornada, function (x) { return window.innerWidth <= 640 ? x.replace("Vespertino ", "Vesp. ") : x; }) + '</select>' +
      '<label for="dgMomento">Momento</label><select id="dgMomento" data-dg="momento">' + ops(D.momentos, D.momento, function (x) { return x.nombre; }) + '</select>' +
      '</span><span class="dg-acc"><button type="button" class="dg-btn" id="dgRecorrido">Recorrido guiado</button>' +
      '<a class="dg-btn dg-sec" href="/">Salir</a></span></span>';
    document.body.appendChild(f);
    function medir() { document.documentElement.style.setProperty("--dg-alto", f.offsetHeight + "px"); }
    medir(); window.addEventListener("resize", medir);
    f.querySelector("#dgMomento").onchange = function () { D.cambiar && D.cambiar(this.value); };
    f.querySelector("#dgSede").onchange = function () { D.cambiarSede && D.cambiarSede(this.value); };
    f.querySelector("#dgJornada").onchange = function () { D.cambiarJornada && D.cambiarJornada(this.value); };
    f.querySelector("#dgRecorrido").onclick = function () { empezar(0); };
  }

  /* ── Bienvenida ── */
  function bienvenida() {
    var velo = el("div", "dg-velo dg-oscuro"), t = el("div", "dg-tarjeta"), mo = D.actual || {};
    var sedeTxt = (D.sedes && D.sedes[D.sede]) || "Temuco", jorTxt = (D.jornadas && D.jornadas[D.jornada]) || "";
    t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-labelledby", "dgBvTit");
    t.innerHTML = '<p class="dg-ceja">Versión de prueba de UApp</p><h2 id="dgBvTit">Así ve UApp un estudiante de Derecho</h2>' +
      '<p>Esta es la app real, con datos ficticios. Puede tocar y probar todo; nada se guarda ni se envía.</p>' +
      '<p class="dg-nota"><b>Sede ' + esc(sedeTxt) + ' · ' + esc(jorTxt) + '.</b> ' + (D.sede && D.sede !== "temuco" ? 'Mientras se cargan los datos de cada sede, la prueba muestra los de Temuco. ' : '') +
      '<b>' + esc(mo.nombre || "") + ':</b> ' + esc(mo.desc || "") + ' Puede cambiar la sede, la jornada y el momento del año en la franja de arriba.</p>' +
      '<div class="dg-acciones"><span></span><div class="dg-grupo"><button type="button" class="dg-seg" data-a="explorar">Explorar por mi cuenta</button>' +
      '<button type="button" class="dg-prim" data-a="recorrido">Empezar el recorrido</button></div></div>';
    function cerrar() { velo.remove(); t.remove(); try { ss.setItem("uapp_demo_bienvenida", "1"); } catch (e) {} }
    t.querySelector('[data-a="explorar"]').onclick = cerrar;
    t.querySelector('[data-a="recorrido"]').onclick = function () { cerrar(); empezar(0); };
    document.body.appendChild(velo); document.body.appendChild(t);
    t.querySelector('[data-a="recorrido"]').focus();
  }

  /* ── Recorrido ── */
  var MO = D.momento;
  function donaAbierta() { var pn = document.getElementById("chatPanel"); return !!pn && pn.style.display !== "none" && pn.style.display !== ""; }
  function cerrarDona() { if (donaAbierta()) tocar("#chatClose"); }
  function preguntarDona(q) {
    if (!donaAbierta()) tocar("#chatFab");
    setTimeout(function () {
      var m = document.getElementById("chatMsgs"), inp = document.getElementById("chatIn");
      if (!m || !inp) return;
      if (m.textContent.indexOf(q) < 0) { inp.value = q; tocar("#chatSend"); }
      /* se muestra la respuesta desde la pregunta, no desde las citas del final */
      setTimeout(function () {
        var u = m.querySelectorAll(".cmsg.user"), ul = u[u.length - 1];
        if (ul) m.scrollTop += ul.getBoundingClientRect().top - m.getBoundingClientRect().top - 8;
      }, 1700);
    }, 250);
  }
  function porMomento(o) { return o[MO] || o.otro; }
  function abrirPlan() { irTab("hor"); setTimeout(function () { var pl = document.getElementById("plan"); if (!pl || pl.style.display === "none") tocar("#toPlan"); }, 150); }
  var PER = D.jornada === "diurno" ? "semestre" : "trimestre";
  var PASOS = [
    { ir: function () { irTab("mural"); }, obj: "#inicioBox", ceja: "Inicio", tit: porMomento({ toma: "Antes de empezar el " + PER, examenes: "Terminaron las clases", vacaciones: "Vacaciones", otro: "Tu día" }),
      txt: porMomento({
        toma: "Al abrir la app, el estudiante ve su día. Como aún no marca los ramos del " + PER + ", la app le pide hacerlo; desde ahí le mostrará cada clase con sala, hora y cuánto falta.",
        examenes: "La portada cambia sola con el calendario: terminadas las clases, muestra cuándo son los exámenes y lleva a las fechas de cada ramo.",
        vacaciones: "Terminado el " + PER + ", la app lo despide y lo invita a repasar en Iuris Lab.",
        otro: "Al abrir la app, el estudiante ve lo que tiene hoy: su clase, con sala, hora y cuánto lleva. Cambia sola según la hora y el período; pruebe otro momento del año en la franja." }) },
    { no: ["toma", "vacaciones"], ir: function () { irTab("mural"); }, obj: "#semanaBox", ceja: "Inicio", tit: "Esta semana",
      txt: "Las evaluaciones de los próximos siete días, solo de los ramos que el estudiante inscribió." },
    { ir: function () { irTab("mural"); }, obj: "#repasoBox", ceja: "Inicio · Iuris Lab", tit: "Repaso de hoy",
      txt: "Las tarjetas que le toca repasar hoy, según cómo le fue la última vez: lo que sabe vuelve en semanas; lo que le costó, mañana." },
    { ir: function () { irTab("mural"); }, obj: "#muralList", ceja: "Inicio", tit: "Avisos de la carrera",
      txt: "Los avisos que la Dirección publica en Teams llegan solos, dos veces al día y filtrados por jornada; también se pueden publicar avisos propios desde el panel de UApp. Los de esta prueba son de ejemplo." },
    { ir: function () { irTab("mural"); }, obj: "#falloBox", ceja: "Inicio", tit: "Fallo de la semana",
      txt: "Cada semana, un fallo reciente comentado para estudiar: qué pasó, qué resolvió la Corte y por qué importa para los ramos." },
    { solo: ["toma"], ir: abrirPlan, obj: "#planOut", ceja: "Toma de carga", tit: "Planificador de carga",
      txt: "Es la semana de inscripción. El Planificador cruza lo que el estudiante aprobó con la oferta del " + PER + " y le propone qué tomar: sin choques de horario, respetando prerrequisitos y los topes de créditos y niveles." },
    { solo: ["toma"], ir: abrirPlan, obj: "#usarProp", ceja: "Toma de carga", tit: "Usar la propuesta",
      txt: "Con un toque, la propuesta queda marcada en su horario. También puede elegir otra sección de cada ramo, si le acomoda más." },
    { ir: function () {
        /* en la toma de carga, el horario muestra la propuesta del paso anterior */
        if (MO === "toma") { var ins = {}; try { ins = JSON.parse(localStorage.getItem("insc_sec_v1_2026-T3") || "{}"); } catch (e) {} if (!Object.keys(ins).length) tocar("#usarProp"); }
        irTab("hor");
      }, obj: "#horList", ceja: "Mi semana", tit: "Su horario",
      txt: "El horario se arma con los ramos inscritos: sala, profesor y modalidad. Se descarga en PDF o se pasa al calendario del teléfono." },
    { no: ["toma"], ir: abrirPlan, obj: "#planOut", ceja: "Mi semana · Toma de carga", tit: "Planificador de carga",
      txt: "Cruza el avance del estudiante con la oferta del período y le propone qué tomar, sin choques de horario y respetando prerrequisitos y topes de créditos. Para verlo en la semana de inscripción, elija «Toma de carga» en la franja." },
    { ir: function () { irTab("hor"); setTimeout(function () { irSub("pru"); }, 150); }, obj: "#pruList", ceja: "Mi semana", tit: "Fechas de pruebas",
      txt: "Las pruebas y exámenes de cada ramo inscrito, con los días que faltan. También se pasan al calendario del teléfono." },
    { ir: function () { irTab("malla"); }, obj: "#years", ceja: "Mi carrera", tit: "Malla interactiva",
      txt: "El estudiante marca lo aprobado y la app sabe qué ramos puede tomar. Si mantiene presionado un ramo, ve con cuáles se conecta." },
    { ir: function () { irTab("malla"); }, obj: "#avanceTop", ceja: "Mi carrera", tit: "Su avance",
      txt: "Cuánto lleva de la carrera, como una pila que se llena." },
    { ir: function () { irTab("malla"); setTimeout(function () { irSub("calc"); }, 150); }, obj: "#calcCards", ceja: "Mi carrera", tit: "Calculadora de notas",
      txt: "Una calculadora por ramo inscrito: con sus notas, le dice si aprueba, si queda con examen de repetición o si reprueba." },
    { ir: function () { irTab("estudio"); }, obj: "#estudioApp", ceja: "Iuris Lab", tit: "La sala de estudio",
      txt: "41 ramos, 2.386 tarjetas y 826 preguntas: tarjetas con repaso espaciado, simulacros con nota, juegos como el Rosco o Tres vidas, desafíos entre compañeros y salas en vivo para ayudantías." },
    { ir: function () { irTab("estudio"); }, obj: ".es-rank", ceja: "Iuris Lab", tit: "Ranking del mes",
      txt: "Estudiar suma puntos. El ranking muestra apodos, no nombres, y se reinicia cada mes." },
    { ir: function () { irTab("mural"); }, obj: "#chatFab", ceja: "Dona", tit: "La asistente de la app",
      txt: "Está en todas las pantallas y responde dudas de la carrera con los reglamentos de la UA." },
    { dona: true, ir: function () { irTab("mural"); preguntarDona("¿Puedo congelar la carrera?"); }, espera: 2600, obj: "#chatPanel", ceja: "Dona", tit: "Una pregunta de ejemplo",
      txt: "Responde en lenguaje simple y muestra los artículos que usó; al tocar uno, se lee el texto del reglamento. En esta prueba responde preguntas de ejemplo; después puede escribirle otras." },
    { ir: function () { irTab("mural"); }, obj: ".dg-sel", ceja: "Para terminar", tit: "Sede, jornada y momento del año",
      txt: "Aquí puede elegir la sede (Providencia, El Llano, Talca o Temuco), la jornada (Diurno o Vespertino TECH) y el momento del año. Mientras se cargan los datos de cada sede, todas muestran los de Temuco. Puede volver a empezar el recorrido cuando quiera." }
  ].filter(function (p) { return (!p.solo || p.solo.indexOf(MO) >= 0) && (!p.no || p.no.indexOf(MO) < 0); });
  var actual = -1, capa = null, reloj = null;
  function techo() {
    var t = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--dg-alto"), 10) || 56;
    var bb = document.querySelector(".brandbar");
    if (bb && getComputedStyle(bb).position === "sticky") t += bb.offsetHeight;
    return t;
  }
  function visible(x) { if (!x) return false; var r = x.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(x).visibility !== "hidden"; }
  function cerrarCapa() { if (capa) { capa.forEach(function (x) { x.remove(); }); capa = null; } clearTimeout(reloj); window.removeEventListener("resize", ubicar); window.removeEventListener("scroll", ubicar, true); }
  function salir() { cerrarCapa(); actual = -1; var b = document.getElementById("dgRecorrido"); if (b) b.focus(); }
  function empezar(i) { cerrarAviso(); mostrar(i, 1); }
  function mostrar(i, dir) {
    if (i < 0) i = 0;
    if (i >= PASOS.length) { salir(); return; }
    cerrarCapa(); actual = i;
    var P = PASOS[i];
    if (!P.dona) cerrarDona();
    try { P.ir(); } catch (e) {}
    reloj = setTimeout(function () {
      var obj = document.querySelector(P.obj);
      if (!visible(obj) || (obj.id !== "dgMomento" && obj.id !== "chatFab" && !obj.textContent.trim())) { PASOS.splice(i, 1); mostrar(dir < 0 ? i - 1 : i, dir || 1); return; }
      var alto = techo();
      if (obj.closest(".dg-franja")) window.scrollTo(0, 0);
      else if (obj.getBoundingClientRect().height > (window.innerHeight - alto) * 0.6) window.scrollBy(0, obj.getBoundingClientRect().top - alto - 16);
      else obj.scrollIntoView({ block: "center", behavior: "auto" });
      setTimeout(function () { pintar(i, obj); }, 120);
    }, P.espera || 420);
  }
  function pintar(i, obj) {
    var P = PASOS[i], velo = el("div", "dg-velo"), luz = el("div", "dg-luz"), g = el("div", "dg-globo");
    g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true"); g.setAttribute("aria-labelledby", "dgPasoTit");
    g.innerHTML = '<p class="dg-ceja">' + esc(P.ceja) + '</p><h2 id="dgPasoTit">' + esc(P.tit) + '</h2><p>' + esc(P.txt) + '</p>' +
      '<div class="dg-acciones"><button type="button" class="dg-salir" data-a="salir">Salir del recorrido</button>' +
      '<div class="dg-grupo"><span class="dg-cuenta">' + (i + 1) + ' de ' + PASOS.length + '</span>' +
      (i > 0 ? '<button type="button" class="dg-seg" data-a="ant">Anterior</button>' : '') +
      '<button type="button" class="dg-prim" data-a="sig">' + (i === PASOS.length - 1 ? "Terminar" : "Siguiente") + '</button></div></div>';
    g.querySelector('[data-a="salir"]').onclick = salir;
    g.querySelector('[data-a="sig"]').onclick = function () { mostrar(i + 1, 1); };
    var ant = g.querySelector('[data-a="ant"]'); if (ant) ant.onclick = function () { mostrar(i - 1, -1); };
    g.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); salir(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); mostrar(i + 1, 1); }
      else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); mostrar(i - 1, -1); }
    });
    document.body.appendChild(velo); document.body.appendChild(luz); document.body.appendChild(g);
    capa = [velo, luz, g]; capa.obj = obj;
    ubicar();
    window.addEventListener("resize", ubicar); window.addEventListener("scroll", ubicar, true);
    g.querySelector('[data-a="sig"]').focus();
  }
  function ubicar() {
    if (!capa) return;
    var obj = capa.obj, luz = capa[1], g = capa[2], r = obj.getBoundingClientRect(), m = 8;
    var arriba = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--dg-alto"), 10) || 56;
    var top = Math.max(r.top - m, obj.closest(".dg-franja") ? 0 : arriba + 4), bot = Math.min(r.bottom + m, window.innerHeight - 8);
    luz.style.left = Math.max(4, r.left - m) + "px"; luz.style.top = top + "px";
    luz.style.width = Math.min(window.innerWidth - 8, r.width + 2 * m) + "px"; luz.style.height = Math.max(24, bot - top) + "px";
    if (window.innerWidth <= 640) {
      /* en el teléfono, el globo va abajo, o arriba si lo resaltado empieza en la mitad de abajo */
      g.style.left = "12px";
      if (r.top > window.innerHeight * 0.45) { g.style.top = (arriba + 8) + "px"; g.style.bottom = "auto"; }
      else { g.style.top = "auto"; g.style.bottom = "12px"; }
      return;
    }
    var gh = g.offsetHeight, gw = g.offsetWidth, x = Math.min(Math.max(12, r.left), window.innerWidth - gw - 12), y;
    if (bot + 14 + gh < window.innerHeight) y = bot + 14;
    else if (top - 14 - gh > arriba) y = top - 14 - gh;
    else { y = window.innerHeight - gh - 16; x = r.right + 16 + gw < window.innerWidth ? r.right + 16 : Math.max(12, r.left - gw - 16); }
    g.style.left = x + "px"; g.style.top = Math.max(arriba + 8, y) + "px";
  }

  /* Dona: en la prueba las respuestas son de ejemplo. Se rotulan así, y si no hay ejemplo para la pregunta se explica */
  function vigilarDona() {
    var msgs = document.getElementById("chatMsgs"); if (!msgs || !window.MutationObserver) return;
    new MutationObserver(function () {
      msgs.querySelectorAll(".ia-etq:not([data-dg])").forEach(function (e) {
        e.setAttribute("data-dg", "1");
        e.textContent = "🧪 Respuesta de ejemplo de la versión de prueba. En la app, Dona la redacta con IA a partir de los reglamentos de la UA y cita el artículo.";
      });
      var ult = msgs.lastElementChild;
      if (ult && !ult.hasAttribute("data-dg") && /No encontré una respuesta exacta/.test(ult.textContent)) {
        ult.setAttribute("data-dg", "1");
        setTimeout(function () {
          window.__demoAviso("Dona en la versión de prueba", "Aquí Dona responde solo preguntas de ejemplo. Pruebe con «¿Puedo congelar la carrera?», «¿Qué pasa si me saco menos de 4 en un ramo?» o «¿Cuánta asistencia necesito?». En la app, responde cualquier duda con los reglamentos.");
        }, 600);
      }
    }).observe(msgs, { childList: true, subtree: true });
  }

  /* La sede y la jornada se cambian en la franja: el botón de jornada de la app muestra «Sede · jornada» y explica eso */
  function chipSede() {
    var c = document.getElementById("jornadaChip"); if (!c) return;
    var t = ((D.sedes && D.sedes[D.sede]) || "Temuco") + " · " + ({ diurno: "Diurno", tech: "TECH" }[D.jornada] || "TECH");
    if (c.textContent !== t) c.textContent = t;
  }
  function vigilarJornada() {
    chipSede();
    var c = document.getElementById("jornadaChip");
    if (c && window.MutationObserver) new MutationObserver(chipSede).observe(c, { childList: true, characterData: true, subtree: true });
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#jornadaChip, #prefJornada, #jornadaChange") : null;
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      window.__demoAviso("Sede y jornada", "En la versión de prueba, la sede (Providencia, El Llano, Talca o Temuco) y la jornada (Diurno o Vespertino TECH) se eligen en la franja de arriba.");
    }, true);
  }

  function iniciar() {
    franja();
    vigilarDona();
    vigilarJornada();
    var vista = null; try { vista = ss.getItem("uapp_demo_bienvenida"); } catch (e) {}
    if (!vista) setTimeout(bienvenida, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  window.__demoRecorrido = { empezar: empezar, pasos: PASOS.length };
})();
