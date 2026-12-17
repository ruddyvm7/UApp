#!/usr/bin/env python3
"""Rehace demo/index.html (miuapp.cl/demo, la versión de prueba) a partir de index.html.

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

Uso:  python3 _desarrollo/demo/armar-demo.py            → rehace demo/index.html
      python3 _desarrollo/demo/armar-demo.py --revisar  → solo revisa; sale con error si falta rehacerla
"""
import hashlib, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]


def huella(ruta):
    # la misma huella que versionar.py y sw.js (SHA-1, 12 caracteres)
    return hashlib.sha1((RAIZ / ruta).read_bytes()).hexdigest()[:12]


def generar():
    s = (RAIZ / "index.html").read_text(encoding="utf-8")

    def una(patron, nuevo, texto, flags=0):
        r, n = re.subn(patron, nuevo, texto, count=1, flags=flags)
        if n != 1:
            sys.exit(f"armar-demo: no encontré {patron!r} en index.html")
        return r

    s = re.sub(r'\b(src|href)="(?!https?:|/|#|data:|mailto:|tel:|javascript:)(?:\./)?([^"]+)"', r'\1="/\2"', s)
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
    aviso = "<!-- Generado por _desarrollo/demo/armar-demo.py a partir de index.html. No editar a mano. -->\n"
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
