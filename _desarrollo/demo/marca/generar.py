#!/usr/bin/env python3
"""Arma demo/marca-ua.css: cabecera (letras y variables) + paleta traducida de las hojas de la app + ajustes a mano.

La traducción recorre las hojas de la app en su orden de carga y, en cada regla con un color cálido (granates, rosados,
cremas, dorados, cafés), escribe la misma regla bajo body.marca-ua con el color de la marca UA:
  rojos y granates → #DA291C · cafés oscuros → #3D3935 · cafés medios → #6B6763
  tintes claros → blanco o grises (#F2F2F2, #E6E6E6, #DADADA) · dorados → #3D3935
Verdes (aprobado) y azules o morados de categorías (líneas de la malla) no se tocan. También pasa las letras
Nunito y Geist a Montserrat y achica las esquinas grandes. Las reglas del tema oscuro y de alto contraste se saltan.

La hoja de la limpieza visual (app/pulido.css, v2.15) se repite completa al final, también bajo body.marca-ua: es la
última capa de la app y quita cajas y fondos que las hojas anteriores ponen. Si solo se tradujeran sus colores, las
reglas traducidas de esas hojas (que llevan !important) volverían a dibujar las cajas dentro de la marca.

Se usa solo en la versión de prueba (miuapp.cl/demo), que muestra la propuesta de imagen según el Manual de Marca UA 2025
(pregrado). Si cambian las hojas de la app, hay que volver a correrlo y luego _desarrollo/versionar.py:
    pip install tinycss2
    python3 _desarrollo/demo/marca/generar.py
"""
import colorsys, re, sys
from pathlib import Path
import tinycss2

APP = Path(__file__).resolve().parents[3]  # raíz del repositorio
HOJAS = ["app/base.css", "app/complementos.css", "app/diseno-v2.css", "app/diseno-a.css",
         "estudiar/estudiar.css", "respaldo/respaldo.css", "envivo/envivo.css", "app/pulido.css"]
VISUAL = re.compile(r"color|background|border|shadow|radius|font-family|outline|fill|stroke")
COMPLETAS = {"app/pulido.css"}  # se repiten enteras (no solo los colores), para que manden sobre las hojas anteriores
SRC = Path(__file__).resolve().parent  # cabeza.css y mano.css, junto a este archivo
ADELANTO = APP / "demo" / "adelanto"   # si la prueba va una versión adelante (adelanto.py), sus hojas están aquí


def hoja(h):
    """La hoja que carga la versión de prueba: la del adelanto si está ahí; si no, la de la app."""
    return ADELANTO / h if (ADELANTO / h).is_file() else APP / h
ROJO, GRIS, GRIS2 = "#DA291C", "#3D3935", "#6B6763"
HEX = re.compile(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
RGBA = re.compile(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)")


def hsl(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return h * 360, s, l


def calido(h, s):
    return s >= 0.10 and (h < 70 or h > 320)


def nuevo_hex(r, g, b, prop):
    h, s, l = hsl(r, g, b)
    if not calido(h, s):
        return None
    if l >= 0.965: return "#FFFFFF"
    if l >= 0.90: return "#F2F2F2"
    if l >= 0.80: return "#E6E6E6"
    if l >= 0.62: return "#DADADA"
    rojo = (h < 18 or h > 330) and s > 0.35
    dorado = 25 <= h < 60 and s > 0.35
    if rojo:
        return GRIS if l < 0.24 else ROJO
    if dorado:
        return GRIS
    return GRIS if l < 0.36 else GRIS2


def traducir(valor, prop):
    cambio = False
    def hx(m):
        nonlocal cambio
        t = m.group(1)
        if len(t) == 3: t = "".join(c * 2 for c in t)
        n = nuevo_hex(int(t[0:2], 16), int(t[2:4], 16), int(t[4:6], 16), prop)
        if n is None: return m.group(0)
        cambio = True
        return n
    def rg(m):
        nonlocal cambio
        r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3)); a = m.group(4)
        h, s, l = hsl(r, g, b)
        if not calido(h, s): return m.group(0)
        cambio = True
        a = a if a is not None else "1"
        if "shadow" in prop: return f"rgba(61,57,53,{a})"
        if l >= 0.85: return f"rgba(61,57,53,{float(a) * 0.35:.2f})"
        return f"rgba(218,41,28,{a})"
    v = HEX.sub(hx, valor)
    v = RGBA.sub(rg, v)
    if prop == "font-family" and re.search(r"Nunito|Geist", v):
        v, cambio = "var(--ua-texto)", True
    if prop in ("border-radius",) or prop.startswith("border-") and prop.endswith("-radius"):
        def rad(m):
            nonlocal cambio
            n = float(m.group(1))
            if 10 <= n < 99: cambio = True; return "6px"
            return m.group(0)
        v = re.sub(r"(\d+(?:\.\d+)?)px", rad, v)
    return v if cambio else None


def prefijar(sel):
    partes = []
    for s in sel.split(","):
        s = s.strip()
        if not s or re.search(r"\.dark\b|\.hc\b|easyread|:root", s): continue
        if s.startswith("html"): continue
        if s.startswith("body"):
            partes.append("body.marca-ua" + s[4:])
        else:
            partes.append("body.marca-ua " + s)
    return ",".join(partes)


def reglas(nodos, salida, media=None, completa=False):
    for n in nodos:
        if n.type == "qualified-rule":
            sel = prefijar(tinycss2.serialize(n.prelude).strip())
            if not sel: continue
            decl = tinycss2.parse_declaration_list(n.content, skip_whitespace=True, skip_comments=True)
            nuevas = []
            for d in decl:
                if d.type != "declaration": continue
                prop = d.lower_name
                if prop.startswith("--"): continue
                original = tinycss2.serialize(d.value).strip()
                v = traducir(original, prop) or (original if completa else None)
                # en una hoja completa, lo que no es color ni forma conserva su peso: así un display:none puesto
                # por el código (style="…") sigue mandando sobre la hoja
                fuerte = not completa or d.important or bool(VISUAL.search(prop))
                if v: nuevas.append(f"{prop}:{v}" + ("!important" if fuerte else ""))
            if nuevas:
                txt = f"{sel}{{{';'.join(nuevas)}}}"
                salida.append(f"@media {media}{{{txt}}}" if media else txt)
        elif n.type == "at-rule" and n.lower_at_keyword == "media" and n.content:
            q = tinycss2.serialize(n.prelude).strip()
            if "prefers-color-scheme: dark" in q or "forced-colors" in q: continue
            reglas(tinycss2.parse_rule_list(n.content, skip_whitespace=True, skip_comments=True), salida, q, completa)


def main():
    salida = []
    for h in HOJAS:
        nodos = tinycss2.parse_stylesheet(hoja(h).read_text(encoding="utf-8"), skip_whitespace=True, skip_comments=True)
        antes = len(salida)
        reglas(nodos, salida, completa=h in COMPLETAS)
        print(h, len(salida) - antes, "reglas" + (" (completa)" if h in COMPLETAS else ""))
    css = ((SRC / "cabeza.css").read_text(encoding="utf-8")
           + "\n/* ── Paleta de la app traducida a la marca (generada por generar.py) ── */\n" + "\n".join(salida) + "\n\n"
           + (SRC / "mano.css").read_text(encoding="utf-8"))
    (APP / "demo" / "marca-ua.css").write_text(css, encoding="utf-8")
    print("marca-ua.css:", len(css) // 1024, "KB")


if __name__ == "__main__":
    main()
