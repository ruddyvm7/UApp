#!/usr/bin/env python3
"""Rehace demo/index.html (miuapp.cl/demo, la versión de prueba) a partir de index.html
(o de la página de la versión siguiente, si la prueba va adelantada: ver más abajo).

La versión de prueba es la app real con otro reloj y datos ficticios (demo/simulador.js), más la franja y el
recorrido guiado (demo/guia.js y demo/guia.css). Este script copia index.html y solo:
  - pasa las rutas relativas (app/…, estudiar/…, íconos) a rutas desde la raíz, para que la página, servida en
    /demo/, cargue los mismos archivos de la app (sin <base>, que haría saltar los enlaces #… a la app real);
  - deja la política de contenidos sin conexión a la base (connect-src 'self');
  - quita supabase-js y el manifiesto (la prueba no se instala), y pide no indexarla;
  - carga el simulador antes que todo y la guía al final, con su versión (huella del archivo);
  - le pone la imagen de la marca UA (demo/marca-ua.css y demo/marca-ua.js, que arma _desarrollo/demo/marca/generar.py):
    la propuesta según el Manual de Marca UA 2025, que la app real todavía no usa.
_desarrollo/versionar.py lo llama al terminar (y con --revisar, revisa que demo/index.html esté al día).

Versión adelantada (v2.15, _desarrollo/demo/adelanto.py): si existe _desarrollo/demo/adelanto/index.html, la prueba se
arma desde esa página y carga desde /demo/adelanto/… los archivos de la app que la versión siguiente cambia; el resto
sale de la app. Así la prueba muestra la versión siguiente y la app de los estudiantes no cambia en nada.

Uso:  python3 _desarrollo/demo/armar-demo.py            → rehace demo/index.html
      python3 _desarrollo/demo/armar-demo.py --revisar  → solo revisa; sale con error si falta rehacerla
"""
import hashlib, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ADELANTO_PAGINA = RAIZ / "_desarrollo" / "demo" / "adelanto" / "index.html"   # la página de la versión siguiente
ADELANTO = RAIZ / "demo" / "adelanto"                                         # sus archivos de la app (estos sí se publican)


def huella(ruta):
    # la misma huella que versionar.py y sw.js (SHA-1, 12 caracteres)
    return hashlib.sha1((RAIZ / ruta).read_bytes()).hexdigest()[:12]


def del_adelanto():
    """Los archivos de la app que trae el adelanto, ya revisados. Lista vacía si la prueba no va adelantada."""
    sueltos = sorted(p.relative_to(ADELANTO).as_posix() for p in ADELANTO.rglob("*") if p.is_file()) if ADELANTO.is_dir() else []
    if not ADELANTO_PAGINA.is_file():
        if sueltos:
            sys.exit("armar-demo: demo/adelanto/ tiene archivos, pero falta _desarrollo/demo/adelanto/index.html "
                     "(corre  python3 _desarrollo/demo/adelanto.py quitar  o vuelve a tomar el adelanto)")
        return []
    carga = set(re.findall(r'(?:src|href)="(?:\./)?([^"?#:]+)\?v=', ADELANTO_PAGINA.read_text(encoding="utf-8")))
    for r in sueltos:
        if r not in carga:
            sys.exit(f"armar-demo: demo/adelanto/{r} sobra: la página adelantada no lo carga")
        if (RAIZ / r).is_file() and (RAIZ / r).read_bytes() == (ADELANTO / r).read_bytes():
            sys.exit(f"armar-demo: demo/adelanto/{r} sobra: es igual al de la app")
    return sueltos


def generar():
    adelantados = del_adelanto()
    adelantada = ADELANTO_PAGINA.is_file()
    origen = "_desarrollo/demo/adelanto/index.html" if adelantada else "index.html"
    s = (RAIZ / origen).read_text(encoding="utf-8")

    def una(patron, nuevo, texto, flags=0):
        r, n = re.subn(patron, nuevo, texto, count=1, flags=flags)
        if n != 1:
            sys.exit(f"armar-demo: no encontré {patron!r} en {origen}")
        return r

    s = re.sub(r'\b(src|href)="(?!https?:|/|#|data:|mailto:|tel:|javascript:)(?:\./)?([^"]+)"', r'\1="/\2"', s)
    if adelantada:
        # cada archivo con versión sale del adelanto si está ahí y, si no, de la app; la versión es la huella del que se carga
        def de_donde(m):
            ruta = m.group(2)
            if ruta in adelantados:
                return f'{m.group(1)}="/demo/adelanto/{ruta}?v={huella("demo/adelanto/" + ruta)}"'
            if not (RAIZ / ruta).is_file():
                sys.exit(f"armar-demo: la página adelantada carga «{ruta}», que no está en la app ni en demo/adelanto/")
            return f'{m.group(1)}="/{ruta}?v={huella(ruta)}"'
        s = re.sub(r'\b(src|href)="/([^"?#]+)\?v=[0-9A-Za-z]+"', de_donde, s)
    s = una(r'(<meta http-equiv="Content-Security-Policy" content="[^"]*?)connect-src [^;]*;', r"\1connect-src 'self';", s)
    s = una(r'<script src="https://cdn\.jsdelivr\.net/npm/@supabase/[^"]*"[^>]*></script>\n?', "", s)
    s = re.sub(r'<link rel="manifest"[^>]*>\n?', "", s)
    s = una(r"<title>[^<]*</title>", "<title>UApp · Versión de prueba</title>", s)
    s = una(r"</title>", '</title>\n<meta name="robots" content="noindex,nofollow">\n'
            f'<link rel="stylesheet" href="/demo/guia.css?v={huella("demo/guia.css")}">\n'
            f'<link rel="stylesheet" href="/demo/marca-ua.css?v={huella("demo/marca-ua.css")}">', s)
    primero = re.search(r"<script src=", s)
    if not primero:
        sys.exit("armar-demo: index.html no tiene scripts")
    s = s[:primero.start()] + f'<script src="/demo/simulador.js?v={huella("demo/simulador.js")}"></script>\n' + s[primero.start():]
    s = una(r"</body>", f'<script src="/demo/guia.js?v={huella("demo/guia.js")}"></script>\n'
            f'<script src="/demo/marca-ua.js?v={huella("demo/marca-ua.js")}"></script>\n</body>', s)
    aviso = (f"<!-- Generado por _desarrollo/demo/armar-demo.py a partir de {origen}"
             + (" (versión adelantada: la app todavía no la tiene)" if adelantada else "") + ". No editar a mano. -->\n")
    return una(r"<!DOCTYPE html>", "<!DOCTYPE html>\n" + aviso.rstrip("\n"), s, re.I)


def main():
    nuevo, destino = generar(), RAIZ / "demo" / "index.html"
    actual = destino.read_text(encoding="utf-8") if destino.is_file() else ""
    if "--revisar" in sys.argv[1:]:
        if nuevo != actual:
            sys.exit("Falta rehacer la versión de prueba: corre  python3 _desarrollo/versionar.py")
        print("Versión de prueba al día.")
        return
    if nuevo != actual:
        destino.write_text(nuevo, encoding="utf-8")
    print("Versión de prueba (demo/index.html):", "rehecha" if nuevo != actual else "sin cambios")


if __name__ == "__main__":
    main()
