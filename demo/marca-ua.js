/* UApp · prototipo «Marca UA»: activa demo/marca-ua.css y agrega el identificador de la app en la cabecera,
   y el logo protocolar en el pie y en la bienvenida. Solo en la versión de prueba (miuapp.cl/demo): es la propuesta
   de imagen según el Manual de Marca UA 2025 (pregrado), que la app real todavía no usa. */
(function () {
  "use strict";
  var yo = document.currentScript && document.currentScript.src;
  var LOGO = yo ? new URL("ua-protocolar.png", yo).href : "/demo/ua-protocolar.png";
  function iniciar() {
    document.body.classList.add("marca-ua");
    var b = document.querySelector(".brand2");
    if (b && !b.querySelector(".ua-id")) {
      var id = document.createElement("span"); id.className = "ua-id"; id.setAttribute("aria-hidden", "true");
      id.innerHTML = "<b>UApp</b><i>Carrera de Derecho</i><span>Universidad Autónoma de Chile</span>";
      b.appendChild(id);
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
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
