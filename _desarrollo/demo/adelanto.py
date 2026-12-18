#!/usr/bin/env python3
"""La versión de prueba puede ir una versión adelante de la app (v2.15).

miuapp.cl/demo carga los mismos archivos que la app. Para mostrar ahí la versión siguiente sin cambiar nada de lo que
reciben los estudiantes, lo que esa versión cambia en la app se guarda aparte (el «adelanto») y solo la prueba lo carga:

  _desarrollo/demo/adelanto/index.html    la página de la versión siguiente (no se publica: Pages no sirve _desarrollo/)
  _desarrollo/demo/adelanto/origen.json   de qué rama y commit salió, y qué archivos trae
  demo/adelanto/<ruta>                    cada archivo de la app que cambia (app/horarios.js, app/pulido.css…)

armar-demo.py arma demo/index.html desde esa página y apunta esos archivos a /demo/adelanto/…; todo lo demás sigue
saliendo de la app. La fuente es la rama de la versión siguiente: el adelanto se rehace con «tomar», no se edita a mano.

Uso, desde main y con todo guardado:
  python3 _desarrollo/demo/adelanto.py tomar <rama>   trae de la rama demo/, _desarrollo/, .github/ y .gitignore tal cual
                                                      y deja en el adelanto lo que la rama cambia en la app
  python3 _desarrollo/demo/adelanto.py aplicar        lleva el adelanto a la app (la versión siguiente pasa a ser la de
                                                      los estudiantes) y lo borra
  python3 _desarrollo/demo/adelanto.py quitar         borra el adelanto: la prueba vuelve a mostrar la app tal cual
  python3 _desarrollo/demo/adelanto.py ver            dice si hay adelanto y qué trae
Los tres primeros terminan corriendo _desarrollo/versionar.py. Después van las pruebas (node correr-todas.js) y el commit.

Solo se puede adelantar lo que la página carga con versión (?v=…): el código y las hojas de cada sección. Si la rama
cambia otra cosa de la app (un mazo, una letra, una imagen, sw.js), «tomar» se detiene y lo dice: eso se publica con la app.
"""
import datetime, json, pathlib, re, shutil, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
PAGINA = RAIZ / "_desarrollo" / "demo" / "adelanto" / "index.html"
ORIGEN = PAGINA.with_name("origen.json")
ARCHIVOS = RAIZ / "demo" / "adelanto"
TAL_CUAL = ("demo", "_desarrollo", ".github", ".gitignore")   # no son de la app: se traen de la rama como están
CARGA = re.compile(r'(?:src|href)="(?:\./)?([^"?#:]+)\?v=[0-9A-Za-z]+"')


def git(*args, binario=False):
    r = subprocess.run(["git", "-C", str(RAIZ), *args], capture_output=True)
    if r.returncode:
        sys.exit("git " + " ".join(args) + ": " + r.stderr.decode("utf-8", "replace").strip())
    return r.stdout if binario else r.stdout.decode("utf-8")


def tal_cual(ruta):
    return any(ruta == t or ruta.startswith(t + "/") for t in TAL_CUAL)


def hay():
    return PAGINA.is_file()


def archivos():
    if not ARCHIVOS.is_dir():
        return []
    return sorted(p.relative_to(ARCHIVOS).as_posix() for p in ARCHIVOS.rglob("*") if p.is_file())


def origen():
    try:
        return json.loads(ORIGEN.read_text(encoding="utf-8"))
    except Exception:
        return {}


def borrar():
    for carpeta in (ARCHIVOS, PAGINA.parent):
        if carpeta.is_dir():
            shutil.rmtree(carpeta)


def limpio():
    if git("status", "--porcelain").strip():
        sys.exit("Hay cambios sin guardar: guárdalos o descártalos antes.")


def versionar():
    r = subprocess.run([sys.executable, str(RAIZ / "_desarrollo" / "versionar.py")])
    if r.returncode:
        sys.exit(r.returncode)


def tomar(rama):
    limpio()
    commit = git("rev-parse", "--verify", rama + "^{commit}").strip()
    # 1 · lo que no es de la app queda igual que en la rama (la prueba, las herramientas y las pruebas automáticas)
    presentes = [t for t in TAL_CUAL if git("ls-tree", "--name-only", commit, "--", t).strip()]
    git("restore", "--source", commit, "--staged", "--worktree", "--", *presentes)
    borrar()
    # 2 · lo que la rama cambia en la app va al adelanto
    cambios = [l.split("\t", 1) for l in git("diff", "--name-status", "--no-renames", "HEAD", commit).splitlines() if l]
    de_app = [(estado, ruta) for estado, ruta in cambios if not tal_cual(ruta)]
    if not de_app:
        print(f"{rama} no cambia nada de la app: la prueba queda sin adelanto.")
        versionar()
        return
    pagina = git("show", f"{commit}:index.html")
    carga = set(CARGA.findall(pagina))
    trae, borrados, no = [], [], []
    for estado, ruta in de_app:
        if ruta == "index.html":
            continue
        if estado == "D":          # la versión siguiente lo elimina; la app lo conserva hasta «aplicar»
            (no if ruta in carga else borrados).append(ruta)
            continue
        if ruta not in carga:
            no.append(ruta)
            continue
        destino = ARCHIVOS / ruta
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(git("show", f"{commit}:{ruta}", binario=True))
        trae.append(ruta)
    if no:
        borrar()
        sys.exit("No se puede adelantar " + rama + ": cambia archivos de la app que la página no carga con versión,\n"
                 "así que la prueba no puede tener su propia copia. Esos cambios se publican con la app:\n  · " + "\n  · ".join(no))
    PAGINA.parent.mkdir(parents=True, exist_ok=True)
    PAGINA.write_text(pagina, encoding="utf-8")
    ORIGEN.write_text(json.dumps({"rama": rama, "commit": commit, "tomado": datetime.date.today().isoformat(),
                                  "archivos": sorted(trae), "borrados": sorted(borrados)}, ensure_ascii=False, indent=2) + "\n",
                      encoding="utf-8")
    versionar()
    print(f"Adelanto tomado de {rama} ({commit[:7]}): la página y {len(trae)} archivo(s) de la app.")
    for r in sorted(trae):
        print("  ·", r)
    print("La app no cambió. Falta: correr las pruebas y guardar (commit).")


def aplicar():
    if not hay():
        sys.exit("No hay adelanto que aplicar.")
    limpio()
    o = origen()
    for r in archivos():
        destino = RAIZ / r
        destino.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ARCHIVOS / r, destino)
    shutil.copyfile(PAGINA, RAIZ / "index.html")
    for r in o.get("borrados", []):
        if (RAIZ / r).is_file():
            (RAIZ / r).unlink()
    borrar()
    versionar()
    print("Adelanto aplicado: la app queda con la versión siguiente y la prueba vuelve a cargar los archivos de la app.")
    git("add", "-A")   # queda todo preparado para el commit
    conocido = o.get("commit") and subprocess.run(["git", "-C", str(RAIZ), "cat-file", "-e", o["commit"] + "^{commit}"],
                                                  capture_output=True).returncode == 0
    if conocido:   # si la rama está en este computador, se compara el resultado con ella
        distinto = git("diff", "--cached", "--name-only", o["commit"]).split()
        de = o.get("rama", "la rama") + f" ({o['commit'][:7]})"
        print("El resultado es igual a " + de + "." if not distinto else "Ojo: difiere de " + de + " en: " + ", ".join(distinto))
    print("Falta: correr las pruebas y guardar (commit).")


def quitar():
    if not hay() and not archivos():
        sys.exit("No hay adelanto que quitar.")
    limpio()
    borrar()
    versionar()
    print("Adelanto quitado: la prueba vuelve a mostrar la app tal cual. Falta: correr las pruebas y guardar (commit).")


def ver():
    if not hay():
        print("Sin adelanto: la versión de prueba muestra la misma versión que la app.")
        return
    o = origen()
    print(f"La versión de prueba va adelantada: {o.get('rama', '?')} ({str(o.get('commit', '?'))[:7]}), tomada el {o.get('tomado', '?')}.")
    for r in archivos():
        print("  ·", r)


if __name__ == "__main__":
    orden = sys.argv[1:2]
    if orden == ["tomar"] and len(sys.argv) == 3:
        tomar(sys.argv[2])
    elif orden == ["aplicar"] and len(sys.argv) == 2:
        aplicar()
    elif orden == ["quitar"] and len(sys.argv) == 2:
        quitar()
    elif orden == ["ver"] and len(sys.argv) == 2:
        ver()
    else:
        sys.exit(__doc__)
