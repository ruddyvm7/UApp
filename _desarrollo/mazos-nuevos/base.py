import json, pathlib
SAL = pathlib.Path(__file__).resolve().parents[2] / "estudiar" / "mazos"
NOTA_LEY = "Contenido inicial basado en la legislación vigente y la doctrina nacional. En noviembre de 2026 se contrastaron con LeyChile (BCN) los artículos citados de la Constitución, de los códigos Penal, del Trabajo, de Comercio y Tributario y de las leyes 18.575, 18.834, 18.046 y 19.880. Si encuentras un error, avísale al Centro de Estudiantes."
NOTA_DOC = "Contenido inicial basado en la doctrina y en los textos de referencia del ramo. Si encuentras un error, avísale al Centro de Estudiantes."
def T(i, t, d, r): return {"id": i, "t": t, "d": d, "r": r}
def P(i, q, o, ok, por, r): return {"id": i, "q": q, "o": o, "ok": ok, "por": por, "r": r}
def guardar(clave, ramo, nota, tarjetas, preguntas):
    assert len({x["id"] for x in tarjetas + preguntas}) == len(tarjetas) + len(preguntas), clave
    for p in preguntas: assert len(p["o"]) == 4 and 0 <= p["ok"] < 4 and len(set(p["o"])) == 4 and len(p["por"]) > 20, p["id"]
    for t in tarjetas: assert len(t["d"]) >= 15 and t["r"], t["id"]
    M = {"ramo": ramo, "nota": nota, "revision": None, "tarjetas": tarjetas, "preguntas": preguntas}
    c = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    txt = ('{\n  "ramo": ' + json.dumps(ramo, ensure_ascii=False) + ',\n  "nota": ' + json.dumps(nota, ensure_ascii=False) +
           ',\n  "revision": null,\n  "tarjetas": [\n    ' + ',\n    '.join(map(c, tarjetas)) +
           '\n  ],\n  "preguntas": [\n    ' + ',\n    '.join(map(c, preguntas)) + '\n  ]\n}\n')
    assert json.loads(txt) == M
    (SAL / f"{clave}.json").write_text(txt, encoding="utf-8")
    print(f"{clave}: {len(tarjetas)} tarjetas, {len(preguntas)} preguntas")
