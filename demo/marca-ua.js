/* UApp · imagen de la marca UA: activa demo/marca-ua.css y pone el logo protocolar de la Universidad al lado del
   nombre de la app en la cabecera (v2.15, pedido de la Facultad), en el pie y en la bienvenida. Solo en la versión de
   prueba (miuapp.cl/demo): es la imagen según el Manual de Marca UA 2025 (pregrado), que la app real todavía no usa.
   El logo va sin alterar y con su área de reserva (el ancho de la «U» del escudo, a cada lado). */
(function () {
  "use strict";
  var yo = document.currentScript && document.currentScript.src;
  var LOGO = yo ? new URL("ua-protocolar.png", yo).href : "/demo/ua-protocolar.png";
  function iniciar() {
    document.body.classList.add("marca-ua");
    var b = document.querySelector(".brand2");
    if (b && !b.querySelector(".ua-id")) {
      var lg = new Image(); lg.src = LOGO; lg.className = "ua-cab-logo"; lg.alt = "Universidad Autónoma de Chile"; lg.width = 72; lg.height = 54;
      var id = document.createElement("span"); id.className = "ua-id"; id.setAttribute("aria-hidden", "true");
      id.innerHTML = "<b>UApp</b><i>Carrera de Derecho</i>";
      b.appendChild(lg); b.appendChild(id);
      b.setAttribute("aria-label", "UApp, Universidad Autónoma de Chile: ir al inicio");
    }
    var f = document.querySelector("footer");
    if (f && !f.querySelector(".ua-pie-logo")) {
      var img = new Image(); img.src = LOGO; img.className = "ua-pie-logo"; img.alt = "Universidad Autónoma de Chile"; img.width = 150; img.height = 113;
      f.insertBefore(img, f.firstChild);
    }
    var c = document.querySelector(".jov-card");
    if (c && !c.querySelector(".ua-jov-logo")) {
      var i2 = new Image(); i2.src = LOGO; i2.className = "ua-jov-logo"; i2.alt = "Universidad Autónoma de Chile"; i2.width = 132; i2.height = 99;
      c.insertBefore(i2, c.firstChild);
    }
  }
  /* En el teléfono, si el botón de sede y jornada no cabe entero (nombres largos, como «Providencia · Diurno»), la
     cabecera cede por partes: primero se va «Carrera de Derecho» y después el logo pasa a su tamaño menor. */
  function ajustar() {
    var c = document.getElementById("jornadaChip"), B = document.body;
    if (!c || !B) return;
    B.classList.remove("ua-cab-1", "ua-cab-2");
    if (c.scrollWidth > c.clientWidth + 1) {
      B.classList.add("ua-cab-1");
      if (c.scrollWidth > c.clientWidth + 1) B.classList.add("ua-cab-2");
    }
  }
  function vigilar() {
    ajustar();
    window.addEventListener("resize", ajustar);
    var c = document.getElementById("jornadaChip");
    if (c && window.MutationObserver) {
      new MutationObserver(ajustar).observe(c, { childList: true, characterData: true, subtree: true });
      /* el tamaño de letra de Accesibilidad cambia el zoom del cuerpo (style), sin evento de cambio de tamaño */
      new MutationObserver(ajustar).observe(document.body, { attributes: true, attributeFilter: ["style"] });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
    window.addEventListener("load", ajustar);
  }
  function todo() { iniciar(); vigilar(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", todo); else todo();
})();
