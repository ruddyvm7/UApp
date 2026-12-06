import json, pathlib
SAL = pathlib.Path(__file__).resolve().parents[2] / "estudiar" / "mazos"
NOTA_LEY = "Contenido inicial basado en la legislación vigente y la doctrina nacional. En noviembre de 2026 se contrastaron con LeyChile (BCN) los artículos citados de la Constitución, de los códigos Penal, del Trabajo, de Comercio y Tributario y de las leyes 18.575, 18.834, 18.046 y 19.880. Si encuentras un error, avísale al Centro de Estudiantes."
NOTA_DOC = "Contenido inicial basado en la doctrina y en los textos de referencia del ramo. Si encuentras un error, avísale al Centro de Estudiantes."
# Desde diciembre de 2026 (v2.13), los mazos ampliados con los apuntes del curso: cada tarjeta y pregunta lleva su tema («u»)
NOTA_APUNTES = ("Elaborado a partir de los apuntes del curso 2026 y de la legislación vigente, ordenado por temas: cada tarjeta "
                "y cada pregunta indican el suyo. Si encuentras un error, avísale al Centro de Estudiantes.")
def T(i, t, d, r, u=None):
    x = {"id": i, "t": t, "d": d, "r": r}
    if u is not None: x["u"] = u
    return x
def P(i, q, o, ok, por, r, u=None):
    x = {"id": i, "q": q, "o": o, "ok": ok, "por": por, "r": r}
    if u is not None: x["u"] = u
    return x
def guardar(clave, ramo, nota, tarjetas, preguntas, temas=None):
    assert len({x["id"] for x in tarjetas + preguntas}) == len(tarjetas) + len(preguntas), clave
    for p in preguntas: assert len(p["o"]) == 4 and 0 <= p["ok"] < 4 and len(set(p["o"])) == 4 and len(p["por"]) > 20, p["id"]
    for t in tarjetas: assert len(t["d"]) >= 15 and t["r"], t["id"]
    assert len({t["t"].lower() for t in tarjetas}) == len(tarjetas), f"{clave}: hay dos tarjetas con el mismo término"
    if temas:
        for x in tarjetas + preguntas: assert isinstance(x.get("u"), int) and 1 <= x["u"] <= len(temas), x["id"]
    M = {"ramo": ramo, "nota": nota, "revision": None}
    if temas: M["temas"] = [{"n": i + 1, "t": t} for i, t in enumerate(temas)]
    M["tarjetas"] = tarjetas; M["preguntas"] = preguntas
    c = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    txt = ('{\n  "ramo": ' + json.dumps(ramo, ensure_ascii=False) + ',\n  "nota": ' + json.dumps(nota, ensure_ascii=False) +
           ',\n  "revision": null,' + ('\n  "temas": ' + c(M["temas"]) + ',' if temas else '') + '\n  "tarjetas": [\n    ' + ',\n    '.join(map(c, tarjetas)) +
           '\n  ],\n  "preguntas": [\n    ' + ',\n    '.join(map(c, preguntas)) + '\n  ]\n}\n')
    assert json.loads(txt) == M
    (SAL / f"{clave}.json").write_text(txt, encoding="utf-8")
    print(f"{clave}: {len(tarjetas)} tarjetas, {len(preguntas)} preguntas" + (f", {len(temas)} temas" if temas else ""))
