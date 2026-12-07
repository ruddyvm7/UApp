#!/usr/bin/env python3
"""Revisa los avisos que mandan las tareas programadas y los deja listos para guardar.
Dos clases: los avisos del Teams de la carrera (origen «teams:…», van al mural de cada jornada) y el
fallo de la semana (origen «fallo:…», va a su módulo de Inicio con la jornada «todas»).

Uso (en el workflow teams-avisos.yml):  AVISOS='[...]' python3 validar.py /tmp/avisos.json

Entrada: una lista JSON. Cada aviso:
  origen     "teams:<id del mensaje de Teams>" o "fallo:AAAA-MM-DD-1" (o -2) (obligatorio)
  jornadas   ["tech", "diurno", "vregular"], una o varias (obligatorio en los de Teams; el fallo va a «todas»)
  titulo     texto corto, 3 a 120 caracteres                (obligatorio)
  texto      el aviso en texto simple, hasta 4000 caracteres (obligatorio)
  nivel      "normal", "importante", "info" o "evento"      (si falta: normal)
  desde      AAAA-MM-DD o null                               (si falta: null)
  hasta      AAAA-MM-DD o null: el día en que vence          (si falta: null)
  doc_url    enlace https para el botón del aviso o null
  doc_label  texto del botón, hasta 60 caracteres, o null

En el fallo, el texto parte con una línea de datos (tribunal, rol, fecha, ramo), un párrafo en blanco y el
comentario; nivel, jornada y firma los pone este archivo.

Salida: una fila por aviso y jornada, con origen "<origen>:<jornada>" (así no se duplica).
Además desenvuelve los enlaces de Outlook (safelinks), que llevan el correo de quien los pegó,
y quita etiquetas HTML que hayan quedado. No imprime el contenido: solo cuántos avisos llegaron.
Si algo no cumple, termina con error y dice qué aviso y qué campo.
"""
import datetime
import html
import json
import os
import re
import sys
import urllib.parse

JORNADAS = ("tech", "diurno", "vregular")
NIVELES = ("normal", "importante", "info", "evento")
MAX_AVISOS = 40
SAFELINK = re.compile(r"https?://[a-z0-9.-]*safelinks\.protection\.outlook\.com/\?[^\s<>\"')\]]+", re.I)
ETIQUETA = re.compile(r"<[^>]{1,300}>")
ANCLA = re.compile(r"<a\s[^>]*?href=\"([^\"]+)\"[^>]*>(.*?)</a>", re.I | re.S)


class Error(Exception):
    pass


def desenvolver(m):
    """https://nam10.safelinks.protection.outlook.com/?url=<original>&data=… → <original>"""
    q = urllib.parse.parse_qs(urllib.parse.urlsplit(html.unescape(m.group(0))).query)
    original = (q.get("url") or [""])[0]
    if not original.lower().startswith(("http://", "https://")):
        raise Error("hay un enlace de Outlook que no se pudo desenvolver")
    return original


def enlace(m):
    """<a href="X">Y</a> → «Y (X)», o solo X si el texto ya es el enlace: el mural muestra los enlaces del texto."""
    url, txt = html.unescape(m.group(1)).strip(), html.unescape(ETIQUETA.sub("", m.group(2))).strip()
    return url if (not txt or txt.rstrip("/") == url.rstrip("/") or txt.startswith("http")) else f"{txt} ({url})"


def limpiar(s):
    s = SAFELINK.sub(desenvolver, s)
    s = ANCLA.sub(enlace, s)
    s = re.sub(r"<br\s*/?>|</p>|</li>|</tr>", "\n", s, flags=re.I)
    s = html.unescape(ETIQUETA.sub("", s))
    s = re.sub(r"[ \t ]+", " ", s)
    s = re.sub(r" *\n *", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s).strip()
    if "safelinks.protection.outlook.com" in s.lower():
        raise Error("quedó un enlace de Outlook sin desenvolver")
    return s


def fecha(v, campo):
    if v in (None, ""):
        return None
    if not isinstance(v, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", v):
        raise Error(f"{campo} debe ser AAAA-MM-DD")
    try:
        datetime.date.fromisoformat(v)
    except ValueError:
        raise Error(f"{campo} no es una fecha real")
    return v


def texto(v, campo, minimo, maximo):
    if not isinstance(v, str):
        raise Error(f"falta {campo}")
    v = limpiar(v)
    if not (minimo <= len(v) <= maximo):
        raise Error(f"{campo} debe tener entre {minimo} y {maximo} caracteres (tiene {len(v)})")
    return v


def revisar(a):
    if not isinstance(a, dict):
        raise Error("no es un objeto")
    origen = a.get("origen")
    if isinstance(origen, str) and re.fullmatch(r"fallo:\d{4}-\d{2}-\d{2}-[12]", origen):
        return revisar_fallo(a, origen)
    if not isinstance(origen, str) or not re.fullmatch(r"teams:\d{6,24}", origen):
        raise Error("origen debe ser teams:<id del mensaje> o fallo:AAAA-MM-DD-1")
    jornadas = a.get("jornadas")
    if isinstance(jornadas, str):
        jornadas = [jornadas]
    if not isinstance(jornadas, list) or not jornadas or any(j not in JORNADAS for j in jornadas):
        raise Error("jornadas debe ser una lista con tech, diurno o vregular")
    nivel = a.get("nivel") or "normal"
    if nivel not in NIVELES:
        raise Error("nivel debe ser normal, importante, info o evento")
    desde, hasta = fecha(a.get("desde"), "desde"), fecha(a.get("hasta"), "hasta")
    if desde and hasta and hasta < desde:
        raise Error("hasta es anterior a desde")
    doc_url = a.get("doc_url") or None
    if doc_url is not None:
        doc_url = limpiar(doc_url) if isinstance(doc_url, str) else ""
        if not re.fullmatch(r"https://\S{4,600}", doc_url):
            raise Error("doc_url debe ser un enlace https")
    doc_label = a.get("doc_label") or None
    if doc_label is not None:
        doc_label = texto(doc_label, "doc_label", 2, 60)
    if doc_url and not doc_label:
        doc_label = "Ver más"
    base = {
        "titulo": texto(a.get("titulo"), "titulo", 3, 120),
        "texto": texto(a.get("texto"), "texto", 1, 4000),
        "nivel": nivel, "desde": desde, "hasta": hasta,
        "doc_url": doc_url, "doc_label": doc_label if doc_url else None,
        "autor": "Carrera de Derecho · Teams", "mostrar_vigencia": True,
    }
    return [dict(base, origen=f"{origen}:{j}", jornada=j) for j in dict.fromkeys(jornadas)]


def revisar_fallo(a, origen):
    """El fallo de la semana: va a todas las jornadas, sin vigencia visible, firmado por el Centro de Estudiantes."""
    cuerpo = texto(a.get("texto"), "texto", 200, 4000)
    partes = re.split(r"\n\s*\n", cuerpo, maxsplit=1)
    if len(partes) < 2 or len(partes[0]) > 160 or "\n" in partes[0]:
        raise Error("el texto del fallo debe partir con una línea de datos (tribunal, rol, fecha, ramo) y un párrafo en blanco")
    desde, hasta = fecha(a.get("desde"), "desde"), fecha(a.get("hasta"), "hasta")
    if not (desde and hasta) or hasta < desde:
        raise Error("el fallo necesita desde y hasta, y hasta no puede ser anterior")
    doc_url = a.get("doc_url")
    doc_url = limpiar(doc_url) if isinstance(doc_url, str) else ""
    if not re.fullmatch(r"https://\S{4,600}", doc_url):
        raise Error("el fallo necesita doc_url: el enlace https a la sentencia o a su fuente pública")
    doc_label = texto(a.get("doc_label") or "Leer el fallo", "doc_label", 2, 60)
    return [{
        "titulo": texto(a.get("titulo"), "titulo", 3, 120), "texto": cuerpo,
        "nivel": "fallo", "desde": desde, "hasta": hasta, "doc_url": doc_url, "doc_label": doc_label,
        "autor": "Centro de Estudiantes", "mostrar_vigencia": False,
        "origen": f"{origen}:todas", "jornada": "todas",
    }]


def main():
    if len(sys.argv) != 2:
        sys.exit("uso: AVISOS='[...]' validar.py <salida.json>")
    try:
        datos = json.loads(os.environ.get("AVISOS", ""))
    except json.JSONDecodeError as e:
        sys.exit(f"Los avisos no son JSON válido: {e}")
    if isinstance(datos, dict):
        datos = datos.get("avisos")
    if not isinstance(datos, list) or not datos:
        sys.exit("Se esperaba una lista de avisos con al menos uno")
    if len(datos) > MAX_AVISOS:
        sys.exit(f"Demasiados avisos de una vez ({len(datos)}; máximo {MAX_AVISOS})")
    filas, errores = [], []
    for i, a in enumerate(datos, 1):
        try:
            filas += revisar(a)
        except Error as e:
            errores.append(f"aviso {i}: {e}")
    if errores:
        sys.exit("Avisos con problemas:\n" + "\n".join(errores))
    with open(sys.argv[1], "w", encoding="utf-8") as f:
        json.dump(filas, f, ensure_ascii=False)
    resumen = f"Avisos recibidos: {len(datos)} · filas por jornada: {len(filas)}"
    print(resumen)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(resumen + "\n\n")


if __name__ == "__main__":
    main()
