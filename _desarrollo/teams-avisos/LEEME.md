# Avisos desde el Teams de la carrera (v2.13, publicación directa desde la v2.13.1) y fallo de la semana (v2.13.2)

Los avisos que la carrera publica en Teams llegan solos a UApp y quedan **publicados**. Desde el panel
(`miuapp.cl/panel-admin.html`) se corrigen, se despublican o se borran. (En la v2.13 llegaban como borradores; Ruddy
pidió el 7 de diciembre que se publicaran solos.) El fallo de la semana se publica directo cuando Ruddy da el visto
bueno en el chat de la tarea (ver más abajo).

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
   fila por jornada con `publicado = true`, autor «Carrera de Derecho · Teams» y el origen
   `teams:<id del mensaje>:<jornada>` en `creado_por`. Si ese origen ya existe, no lo toca: no duplica aunque la
   tarea mande el mismo aviso dos veces, y si Ruddy despublicó o corrigió un aviso en el panel, el siguiente envío
   no lo vuelve a publicar. Usa la clave secreta del respaldo (`SUPABASE_DB_URL`).
4. En el panel, el aviso aparece con «registrado por teams:…». Ahí se corrige, se despublica con el interruptor o se
   borra. Un aviso para varias jornadas son varias filas, una por jornada.

## Fallo de la semana

Módulo propio en Inicio, aparte del mural (`renderFallo` en `app/mural.js`). Lo prepara cada lunes la tarea programada
de Claude «Fallo de la semana»: elige uno o dos fallos recientes de la Corte Suprema útiles para los ramos, escribe un
comentario propio a partir de la sentencia pública (qué pasó, qué resolvió, por qué importa) y lo manda a este mismo
workflow con origen `fallo:AAAA-MM-DD-1` (o `-2`). Desde el 7 de diciembre no deja borradores: primero le muestra a
Ruddy en el chat qué fallo subirá, y solo con su visto bueno lo envía con `publicar = true`. Sin respuesta, no se publica
nada. Un fallo que haya quedado como borrador se publica enviándolo de nuevo con `borradores = true`. Sus instrucciones están solo en la tarea programada.

- Se guarda en `avisos` con nivel `fallo`, jornada `todas`, firma «Centro de Estudiantes» y sin vigencia visible.
  Como el mural filtra por la jornada del estudiante, nunca lo muestra (tampoco las versiones viejas de la app).
- El texto parte con una línea de datos («Corte Suprema · Rol … · fecha · ramo»), un párrafo en blanco y el comentario.
  La tarjeta de Inicio muestra esa línea, el título y el primer párrafo; al tocarla se abre completo con el botón
  «Leer el fallo» (`doc_url`, obligatorio).
- Inicio muestra los vigentes (`desde` ≤ hoy ≤ `hasta`), a lo más dos, el más reciente primero. Sin fallos vigentes, el
  módulo no aparece.
- En el panel, el nivel «Fallo de la semana» pone solo la jornada «Todas», y «Todas» no se acepta con otro nivel.

## Formato que recibe el workflow

```json
[{"origen": "teams:1796159726927", "jornadas": ["tech"], "titulo": "Clases normales hoy con el docente Sergio Arévalo",
  "texto": "Hoy martes 1 de diciembre hay clases normales con el docente Sergio Arévalo.", "nivel": "importante",
  "desde": "2026-12-01", "hasta": "2026-12-01", "doc_url": null, "doc_label": null}]
```

Jornadas: `tech`, `diurno`, `vregular`. Niveles: `normal`, `importante`, `info`, `evento`. Hasta 40 avisos por vez.
El fallo lleva `origen` `fallo:AAAA-MM-DD-1`, `titulo`, `texto`, `desde`, `hasta` y `doc_url` (`doc_label` es opcional:
«Leer el fallo»); nivel, jornada y firma los pone `validar.py`.

Opciones del workflow (si no se mandan, valen las de siempre):
- `publicar` (por defecto `true`): con `false` los avisos nuevos quedan como borradores en el panel.
- `borradores` (por defecto `false`, **solo a mano**): con `true` además publica los borradores que ya estaban de los
  avisos de la lista. Sirve para los que llegaron como borradores antes de la v2.13.1. La tarea programada nunca lo usa,
  porque volvería a publicar lo que Ruddy despublicó.

## Probar o cargar a mano

GitHub › Actions › «Avisos desde Teams» › Run workflow, pegando la lista JSON. O desde la terminal:
`gh api -X POST repos/ruddyvm7/UApp/actions/workflows/teams-avisos.yml/dispatches -f ref=main -f "inputs[avisos]=$(cat avisos.json)"`
(agregando `-f "inputs[borradores]=true"` para publicar borradores que ya estaban, o `-f "inputs[publicar]=false"` para dejarlos como borradores)
(`gh workflow run` también sirve en un computador normal, pero no desde las sesiones de Claude, que no tienen GraphQL).
Probado el 7 de diciembre de 2026: el primer envío dejó 1 borrador y el segundo, con el mismo aviso, 0.
La v2.13.1 se probó con PostgreSQL local: avisos nuevos publicados, reenvío sin cambios, borradores publicados a mano
y un aviso despublicado que la tarea reenvía y sigue despublicado.
La validación se prueba sin base: `AVISOS="$(cat avisos.json)" python3 _desarrollo/teams-avisos/validar.py /tmp/salida.json`.

## Para volver a borradores

Si algún día conviene revisar antes de publicar, la tarea puede mandar `-f "inputs[publicar]=false"` al disparar el
workflow (y hay que decirlo también en `tarea.md` y en la tarea programada).
