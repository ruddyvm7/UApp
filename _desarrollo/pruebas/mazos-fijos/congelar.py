"""Pruebas de la app con mazos fijos (v2.13).

Las pruebas de comportamiento (rondas, simulacro, desafíos, sala en vivo…) se escribieron con los mazos de 16 tarjetas y
8 preguntas. Cuando un ramo crece con los apuntes, esas pruebas no deberían romperse: por eso armar-prueba.js usa, para
los mazos que están en esta carpeta, esta copia fija y su entrada del índice. El contenido real de todos los mazos lo
revisa pruebas-mazos.js (window.__MAZOS_REALES) y versionar.py.

Después de agregar o cambiar un archivo de esta carpeta: python3 _desarrollo/pruebas/mazos-fijos/congelar.py
"""
import json, sys, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1]))
import versionar
indice = {}
for f in sorted(AQUI.glob("*.json")):
    if f.name == "indice.json": continue
    datos = f.read_bytes(); M = json.loads(datos.decode("utf-8"))
    err = versionar.revisar_mazo(f.stem, M)
    if err: sys.exit(f"{f.name}: {err}")
    indice[f.stem] = versionar.entrada(f.stem, datos, M)
(AQUI / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"indice.json: {len(indice)} mazos fijos")
