# Avisos desde el Teams de la carrera (v2.13)

Los avisos que la carrera publica en Teams llegan solos al panel de UApp como **borradores**, y se publican desde ahí.

## Cómo funciona

1. **Tarea programada de Claude «Avisos de Teams a UApp»**, de lunes a sábado a las 10:41 y a las 18:41 (hora de Chile).
   Con el conector de Microsoft 365 de Ruddy lee los canales AVISOS y General del equipo «2026 CARRERA DERECHO TEMUCO»
   (mensajes de las últimas 48 horas, solo de personal de la universidad) y arma cada aviso: título claro, texto fiel,
   jornadas, nivel, vigencia y enlace. Sus instrucciones completas están en `tarea.md`: si se cambian, hay que
   cambiarlas también en la tarea programada.
   La de las 18:41 alcanza los avisos del mismo día para las clases vespertinas (por ejemplo, el 1 de diciembre se
   avisó a las 18:15 la clase TECH de esa noche).
2. La tarea dispara el workflow **`.github/workflows/teams-avisos.yml`** con la lista en JSON.
   La tarea no puede escribir directo en Supabase: la red de su espacio de trabajo no lo alcanza, pero sí GitHub.
3. El workflow revisa la lista (`validar.py`): formato, jornadas, fechas y largo; desenvuelve los enlaces de Outlook
   (safelinks), que llevan el correo de quien los pegó, y quita el HTML que quede. Luego `guardar.sql` inserta una
   fila por jornada con `publicado = false`, autor «Carrera de Derecho · Teams» y el origen
   `teams:<id del mensaje>:<jornada>` en `creado_por`. Si ese origen ya existe, no hace nada: no duplica aunque la
   tarea mande el mismo aviso dos veces. Usa la clave secreta del respaldo (`SUPABASE_DB_URL`).
4. En el panel, el borrador aparece con «registrado por teams:…». Se revisa, se corrige si hace falta y se publica
   con el interruptor. Un aviso para varias jornadas son varias filas: hay que publicar cada una.

## Formato que recibe el workflow

```json
[{"origen": "teams:1796159726927", "jornadas": ["tech"], "titulo": "Clases normales hoy con el docente Sergio Arévalo",
  "texto": "Hoy martes 1 de diciembre hay clases normales con el docente Sergio Arévalo.", "nivel": "importante",
  "desde": "2026-12-01", "hasta": "2026-12-01", "doc_url": null, "doc_label": null}]
```

Jornadas: `tech`, `diurno`, `vregular`. Niveles: `normal`, `importante`, `info`, `evento`. Hasta 40 avisos por vez.

## Probar o cargar a mano

GitHub › Actions › «Avisos desde Teams» › Run workflow, pegando la lista JSON. O desde la terminal:
`gh api -X POST repos/ruddyvm7/UApp/actions/workflows/teams-avisos.yml/dispatches -f ref=main -f "inputs[avisos]=$(cat avisos.json)"`
(`gh workflow run` también sirve en un computador normal, pero no desde las sesiones de Claude, que no tienen GraphQL).
Probado el 7 de diciembre de 2026: el primer envío dejó 1 borrador y el segundo, con el mismo aviso, 0.
La validación se prueba sin base: `AVISOS="$(cat avisos.json)" python3 _desarrollo/teams-avisos/validar.py /tmp/salida.json`.

## Más adelante

Cuando los borradores salgan bien unas semanas, los de las cuentas «Derecho Temuco» y «Derecho Temuco 01» pueden
publicarse solos: basta con que `guardar.sql` inserte `publicado = true` para esos orígenes.
