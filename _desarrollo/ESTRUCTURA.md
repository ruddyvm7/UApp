# UApp · cómo está armada y cómo se trabaja

Guía para quien mantenga la app: la directiva del CCEE, un estudiante que programe o Claude en una sesión nueva.
Las carpetas que empiezan con «_» (como esta) **no se publican** en miuapp.cl, pero sí se ven en GitHub.

## Qué hay en el repositorio

| Ruta | Qué es |
|---|---|
| `index.html` | La app: solo el HTML de las secciones (unas 460 líneas). Desde la v2.9 el diseño y el código están en `app/`. |
| `app/` | El código de la app por sección, en el orden en que se carga: `base.js` (calendario por jornada, ayudas comunes), `malla.js` (malla, documentos PDF, qué se puede tomar), `solicitud.js` (formulario de toma de carga), `horarios.js` (normas, topes, planificador, rejillas), `pruebas.js` (evaluaciones y ponderaciones), `mural.js` (avisos y conexión con Supabase), `dona.js` (respaldo legal y chat), `sw-registro.js`, `accesibilidad.js`, `jornadas.js`, `cierre-periodo.js`, `evaluaciones.js`, `inicio.js`, `extras-horario.js` y `extras-avance.js`. El diseño: `base.css`, `complementos.css`, `diseno-v2.css`, desde la v2.11 `diseno-a.css` (estilo A «Granate sobrio»: letra Geist, granate `#8E1F24` sobre crema, Dona flotante y bienvenida con ilustración) y, desde la v2.15, `pulido.css` (limpieza visual: va al final y fija cómo se ve el texto de apoyo; ver la regla 9). Son scripts clásicos que comparten el ámbito global: una función se puede usar desde otro archivo, pero solo después de que ese archivo se cargó. |
| `estudiar/estudiar.js` | Código de Estudiar, más el índice de los mazos (lo escribe `versionar.py`). |
| `estudiar/estudiar.css` | Estilos de Estudiar. Todas sus clases empiezan con `es-`. |
| `estudiar/lab.js` | Desde la v2.12: la conexión de Iuris Lab con Supabase (puntos, ranking del mes, apodo e invitaciones de Tres vidas). Se carga antes de `estudiar.js` y expone `window.__lab`. Sin conexión todo falla en silencio y los puntos quedan pendientes en el teléfono. |
| `estudiar/mazos/<ramo>.json` | Contenido de cada ramo: tarjetas, preguntas y temas. Un archivo por ramo. |
| `respaldo/respaldo.js`, `respaldo/respaldo.css` | Más › Respaldo: descarga y carga un archivo con lo que la app guarda en el teléfono. No envía nada a internet. |
| `envivo/envivo.js`, `envivo/envivo.css` | Modo en vivo para ayudantías: salas con código, preguntas proyectadas y respuestas del curso (Supabase). |
| `datos/tech.js` | Malla (ajustada y no ajustada), créditos SCT y horarios del Vespertino TECH, más la regla de prerrequisitos (`prerrequisitosDe`). Desde la v2.8.2 es un solo archivo para la app y para `carga-2026/`: los horarios de cada período se cambian **solo aquí**. Desde la v2.13.3, al cargar un período nuevo hay que poner al día también sus fechas de clases en `PERIODOS` (`app/extras-horario.js`) y los exámenes en `app/pruebas.js` (el campo `fin` de cada ramo TECH y `PRU_SEM_EXAMEN`): Inicio no muestra clases antes de `ini` ni después de `fin`. |
| `ilustraciones/` | Desde la v2.11: Dona (avatar), el estudiante de la bienvenida y la cabecera de Iuris Lab, en WebP sin fondo. Las hicieron Gemini (Dona y el estudiante) y ChatGPT (Iuris Lab); hay que declararlo en «Acerca de UApp». |
| `fuentes/` | Letras servidas desde el propio sitio (licencia OFL): Geist para la app desde la v2.11 (antes Nunito, que sigue declarada) e IBM Plex Sans (un archivo variable, con su versión angosta) para la coordinación. Sin Google Fonts desde la v2.8.2. |
| `sw.js` | Service worker: hace que la app funcione sin conexión (ver «Cómo llega la app al teléfono»). |
| `manifest.json`, íconos | Instalación como app. En la v2.8.2 se borraron cinco íconos que ya nadie usaba; en la v2.14, el logo del CCEE (UApp es institucional). |
| `panel-admin.html`, `panel/panel.js` | Panel de la directiva para publicar avisos y evaluaciones (Supabase). Desde la v2.8.2 borra del depósito el archivo de un aviso cuando ya ningún aviso lo usa; desde la v2.9 su código está en `panel/panel.js` (un módulo) y el service worker no lo guarda. |
| `carga-2026/` | Página aparte de la coordinación (carga académica), con su código en `carga.js`. El service worker no la guarda. Toma la malla y los horarios de `datos/tech.js`. |
| `demo/` | Versión de prueba (miuapp.cl/demo, v2.13.6), para presentar UApp: la app real con datos ficticios (un estudiante de 3er año TECH o de 2º año Diurno), selectores de sede (Providencia, El Llano, Talca y Temuco; por ahora todas con los datos de Temuco), de jornada (Diurno o TECH) y del momento del año (toma de carga, día de clases, exámenes, vacaciones), y un recorrido guiado. `simulador.js` mueve el reloj, guarda todo en la pestaña (sessionStorage, nunca en los datos reales) y reemplaza la base por datos de ejemplo; Dona responde preguntas de ejemplo con el texto literal de los artículos; los formularios de la Carrera no se abren y la solicitud de toma de carga manual no se muestra. `guia.js` y `guia.css` son la franja, la bienvenida y el recorrido. Desde la v2.14 la prueba muestra además la imagen según el Manual de Marca UA 2025 (pregrado), que la app real todavía no usa: `marca-ua.css` (rojo `#DA291C`, gris `#3D3935`, letras Montserrat y Barlow Condensed de `fuentes/`, todo bajo `body.marca-ua`) y `marca-ua.js` (logo protocolar `ua-protocolar.png` en la cabecera, la bienvenida y el pie). Desde la v2.15, por pedido de la Facultad, el logo va en la cabecera **al lado del nombre de la app** («UApp · Carrera de Derecho»), completo, sin alterar y con su área de reserva (el ancho de la «U» del escudo a cada lado: Manual, págs. 14 a 19); en teléfonos angostos o con nombres de sede largos, la cabecera cede por partes (`ajustar()` en `marca-ua.js`). El 18 de diciembre de 2026 la Facultad informó que aplicar la marca según su manual no requiere autorización de otra área. `marca-ua.css` lo arma `_desarrollo/demo/marca/generar.py` traduciendo los colores de las hojas de la app (más `cabeza.css` y `mano.css`, a mano) y repitiendo completa `app/pulido.css`, para que la limpieza visual mande también dentro de la marca: si cambian las hojas, se vuelve a correr (`pip install tinycss2`). **`demo/index.html` no se edita a mano:** lo arma `_desarrollo/demo/armar-demo.py` desde `index.html` (lo llama `versionar.py`) o, si la prueba va una versión adelante, desde la página de esa versión (ver «La versión de prueba, una versión adelante»). El service worker no la guarda. Los avisos y el ranking de ejemplo están en `simulador.js`; al cambiar los períodos de `datos/tech.js`, revisar las fechas de sus momentos (`MOMENTOS`). |
| `prueba-diurno/` | Desde la v2.8.1 solo redirige a `/?derechodiurno` (antes era una copia vieja de la app). |
| `_desarrollo/versionar.py` | Revisa los mazos y pone al día índice y versiones. **Correrlo antes de publicar.** |
| `_desarrollo/envivo.sql` | Tablas y funciones del modo en vivo. Ya ejecutado en Supabase; al final trae la limpieza diaria opcional. |
| `_desarrollo/iuris-lab.sql` | Tablas y funciones de Iuris Lab (v2.12): jugadores, puntos por día, invitaciones de Tres vidas, ranking del mes y su limpieza diaria. Ejecutado en Supabase el 6 de diciembre de 2026 y ya incluido en `esquema.sql`. |
| `_desarrollo/permisos-evaluaciones.sql` | Arreglo de permisos de la tabla `evaluaciones`. Ya ejecutado. |
| `_desarrollo/seguridad-v281.sql` | Ajustes de seguridad de la v2.8.1: funciones de los disparadores y tipos de archivo del depósito `documentos`. |
| `_desarrollo/seguridad-v282.sql` | Ajustes de la v2.8.2: cada rol de la API queda solo con los permisos que usa, las tablas nuevas ya no reciben permisos de vaciar ni referenciar, las funciones del modo en vivo terminan su ruta de búsqueda en `pg_temp` y los editores pueden borrar archivos del depósito. Ya ejecutado (1 de noviembre de 2026). |
| `_desarrollo/esquema.sql` | La estructura completa de la base de producción (tablas, funciones, políticas, permisos, depósito, tarea diaria), sin datos. Sirve para revisarla y para recrearla desde cero. |
| `_desarrollo/exportar-esquema.sql` | Consulta que solo lee y devuelve el texto de `esquema.sql`. Después de cambiar algo en Supabase, se ejecuta y se reemplaza el archivo. |
| `_desarrollo/monitoreo.sh` | Revisa miuapp.cl, sus archivos con versión, Supabase, el certificado y HSTS. |
| `_desarrollo/respaldo.sh`, `_desarrollo/restaurar.sh` | Respaldo de los datos de la base, cifrado con AES-256, y cómo recuperarlo (ver «Respaldo de la base»). |
| `.github/workflows/pruebas.yml` | Integración continua: en cada cambio, GitHub revisa versiones, corre todas las pruebas de la app y prueba la base en un PostgreSQL 17. |
| `.github/workflows/respaldo.yml` | Cada día corre `respaldo.sh` y guarda el archivo cifrado 35 días en la ejecución (Actions › Respaldo › Artifacts). Necesita las claves secretas `SUPABASE_DB_URL` y `RESPALDO_CLAVE`. |
| `.github/workflows/monitoreo.yml` | Cada hora corre `monitoreo.sh`; si algo falla dos veces seguidas abre un aviso («issue») en el repositorio y lo cierra solo cuando vuelve. GitHub pausa las tareas programadas tras 60 días sin cambios en el repositorio: basta un commit para reactivarlas. |
| `.github/workflows/teams-avisos.yml` y `_desarrollo/teams-avisos/` | Desde la v2.13.2, el fallo de la semana (módulo de Inicio, tarea de los lunes: lo propone a Ruddy en el chat y lo publica con su visto bueno; ver `LEEME.md`). Desde la v2.13: los avisos del Teams de la carrera (canales AVISOS y General) llegan solos a UApp; desde la v2.13.1 quedan publicados (antes, como borradores). Los lee la tarea programada de Claude «Avisos de Teams a UApp» (lunes a sábado, 10:41 y 18:41) y los entrega a este workflow, que los revisa (`validar.py`) y los guarda sin duplicar (`guardar.sql`) con la clave `SUPABASE_DB_URL`. Las instrucciones de la tarea están en `tarea.md`; el detalle, en `LEEME.md`. |
| `_desarrollo/dona-ia/` | Dona con IA (v2.10): los seis reglamentos por artículo, las tablas y funciones de Supabase y la función «dona» que llama a Claude. Instalación y mantención en `_desarrollo/dona-ia/LEEME.md`. |
| `_desarrollo/pruebas/` | Pruebas automáticas (ver más abajo). |

## Las cinco pestañas (v2.11)

| Pestaña | `data-tab` | Secciones que la dejan marcada |
|---|---|---|
| Inicio | `mural` | `mural` |
| Mi semana | `hor` | `hor` (Horario), `plan` (Planificador) y `pru` (Fechas), con el selector «Horario / Fechas» |
| Iuris Lab | `estudio` | `estudio` (antes «Estudiar», dentro de Notas) |
| Mi carrera | `malla` | `malla` (Avance) y `calc` (Calculadora), con el selector «Avance / Calculadora» |
| Más | `info` | `info` |

La regla está en `go()` (`app/base.js`). Dona vuelve a ser un botón flotante (`#chatFab`) y también se abre desde Más.

## Iuris Lab: fórmulas, puntos y ranking (v2.12)

La portada parte por las fórmulas (Tarjetas, Preguntas, Artículos, Simulacro, Rosco, Tres vidas, Desafío y Sala en vivo);
al elegir una se elige la línea y después el ramo. Abajo sigue «O entra por línea», como antes.

- **Rosco:** una letra por término de las tarjetas («empieza con» o «contiene»), con la definición sin el término, reloj
  (12 s por letra, entre 1 y 4 minutos) y Pasapalabra. Acepta respuestas sin tildes y una errata pequeña en términos
  largos. Necesita al menos 8 tarjetas; «Rosco con toda la línea» junta todos sus ramos.
- **Tres vidas:** preguntas seguidas hasta perder tres. Sin vidas, se puede invitar a un amigo: el enlace
  (`#vida=CÓDIGO&m=ramo`) le abre 5 preguntas del ramo y, cuando las termina **desde otro teléfono**, la base marca la
  invitación y quien invitó recupera una vida al tocar «Revisar» o volver a la app (la partida queda guardada 3 días).
  Cada invitación sirve una vez; hay un tope de 3 invitaciones por teléfono al día.
- **Puntos:** 1 por tarjeta repasada, 5 por respuesta correcta y 10 por acierto en Rosco y Tres vidas (más un extra por
  racha o por terminar). Los informa el teléfono, así que no son a prueba de trampas: la base pone un tope de 150 por envío
  y 400 por teléfono al día, y el CCEE puede revisar la tabla `lab_puntos` antes de premiar.
- **Ranking del mes:** opcional y solo con apodo (3 a 16 letras o números, únicos, con una lista de palabras no
  permitidas). Quien no tiene apodo suma puntos igual, pero no aparece. Quien ganó el mes anterior lo ve en la portada
  («Muéstrale esta pantalla al Centro de Estudiantes»). Publicarlo en el mural requiere su permiso.

## Cómo llega la app al teléfono

1. `index.html` se pide siempre primero a internet; si no hay conexión, se usa la copia guardada. Se guarda una sola
   copia, sin los parámetros del enlace (`?derechotech` y `?x=1` usan la misma).
2. Los archivos que `index.html` carga con versión (`estudiar.js?v=…`, `estudiar.css?v=…`, el logo) quedan guardados
   en el teléfono, en la caché `uapp-recursos`. La versión es una huella del contenido (los primeros 12 caracteres del
   SHA-1 del archivo): si el archivo cambia, cambia su dirección, y ningún teléfono mezcla un archivo viejo con uno nuevo.
   Desde la v2.8.1 el service worker comprueba esa huella antes de entregar o guardar un archivo: una copia alterada o
   dañada se descarta y se vuelve a bajar.
3. Estudiar no descarga el contenido de los ramos al abrir la app. Con el índice muestra líneas, ramos, temas y avance;
   el contenido de un ramo se descarga recién cuando el estudiante lo abre. Los ramos que ya empezó se guardan solos
   para estudiar sin conexión. Si no hay internet la primera vez, la app lo explica y ofrece «Reintentar».

4. Cuando hay una versión nueva del service worker, la app no se recarga sola: muestra «Hay una versión nueva de UApp»
   con un botón para actualizar, para no cortar un simulacro o una sala en vivo. En la primera visita no se recarga.
5. El panel (`panel-admin.html`), `carga-2026/` y la versión de prueba (`demo/`) quedan fuera del service worker: siempre desde internet, sin copia.
   Las respuestas opacas, con error o redirigidas no se guardan.

## La versión de prueba, una versión adelante (v2.15)

La versión de prueba carga los mismos archivos que la app. Para mostrar ahí una versión nueva **antes** de que llegue a
los estudiantes, lo que esa versión cambia en la app se guarda aparte, en un «adelanto» que solo la prueba carga:

| Dónde | Qué |
|---|---|
| `_desarrollo/demo/adelanto/index.html` | La página de la versión siguiente. No se publica (GitHub Pages no sirve `_desarrollo/`). |
| `_desarrollo/demo/adelanto/origen.json` | De qué rama y commit salió, y qué archivos trae. |
| `demo/adelanto/<ruta>` | Cada archivo de la app que cambia (por ejemplo `demo/adelanto/app/horarios.js`). Estos sí se publican. |

Con adelanto, `armar-demo.py` arma `demo/index.html` desde esa página y apunta esos archivos a `/demo/adelanto/…`; el
resto sale de la app. `index.html`, `app/` y todo lo que reciben los estudiantes queda sin tocar. Sin adelanto (las dos
carpetas no existen), la prueba muestra la app tal cual.

La fuente es **la rama de la versión siguiente**, donde se trabaja con los archivos normales y corren todas las pruebas.
El adelanto no se edita a mano: se rehace. Desde `main`, con todo guardado:

```
python3 _desarrollo/demo/adelanto.py tomar <rama>   # trae demo/, _desarrollo/, .github/ y .gitignore de la rama tal cual
                                                    # y deja en el adelanto lo que la rama cambia en la app
python3 _desarrollo/demo/adelanto.py aplicar        # la versión siguiente pasa a la app: copia el adelanto encima y lo borra
python3 _desarrollo/demo/adelanto.py quitar         # descarta el adelanto: la prueba vuelve a mostrar la app
python3 _desarrollo/demo/adelanto.py ver            # dice si hay adelanto y qué trae
```

Después de cada uno: `node correr-todas.js` y el commit. Cosas a saber:

- Solo se adelanta lo que la página carga con versión (el código y las hojas de cada sección). Si la rama cambia un
  mazo, una letra, una imagen o `sw.js`, «tomar» se detiene: eso se publica con la app.
- Las pruebas de la versión nueva leen por `_desarrollo/pruebas/adelanto.js`: con adelanto corren sobre
  `trabajo-adelanto.html` (lo arma `armar-prueba.js --adelanto`); sin él, sobre la app. Hoy lo usa `pruebas-pulido.js`.
  Las demás pruebas siguen corriendo sobre la app que tienen los estudiantes.
- Mientras haya adelanto, un arreglo urgente a un archivo de la app que también está en el adelanto hay que llevarlo a la
  rama (cherry-pick) y volver a «tomar», o la prueba se queda sin ese arreglo.
- «aplicar» deja el árbol igual al de la rama y lo dice. Si la rama siguió avanzando, primero «tomar» y después «aplicar».

## Reglas de trabajo

1. **Una sección, un archivo.** Estudiar ya está separada. Las demás (Fechas, Horario, Avance…) pasan a su propio
   archivo cuando una versión las toque, no todas de una vez. Mismo esquema: `seccion/seccion.js` y `seccion/seccion.css`,
   cargados desde `index.html` con `?v=0` (luego `versionar.py` pone la versión real).
2. **Prefijo por sección** en toda clase o id nuevo, para que no choquen: `es-` en Estudiar, `rs-` en Respaldo y `ev-` en
   el modo en vivo. Otros ya en uso: `jov-` (bienvenida), `es-cab` (cabecera de Iuris Lab), `i2-` (Inicio), `sem-` (Esta semana), `cv-` (conversor de puntaje), `pr-` (promedio),
   `mv-` (malla), `guia-`, `dona-`, `u-` (texto de apoyo y plegables de toda la app, v2.15).
3. **Separar lo que calcula de lo que dibuja.** Las funciones que calculan (próxima evaluación, repaso espaciado,
   promedios) no deben tocar la pantalla. Así se prueban solas y se podrían reutilizar si algún día la app pasa a un framework.
4. **No cambiar las claves guardadas en el teléfono** (tabla de abajo) sin migrar lo guardado, o el estudiante pierde su avance.
5. **Antes de publicar:** `python3 _desarrollo/versionar.py` (pone al día las versiones de `index.html` y de `carga-2026/index.html`, y rehace `demo/index.html`)
   y las pruebas (`node correr-todas.js`). GitHub las corre de nuevo en cada cambio.
6. **Accesibilidad** (v2.8.1): el texto en color vino usa `var(--wine)` y los botones con texto blanco `var(--wine-fondo)`
   (en el tema oscuro son colores distintos, para que los dos tengan contraste). Una ventana nueva se abre con
   `uappDialogo.abrir(fondo, caja, cerrar)` y se cierra llamando `uappDialogo.cerrado(fondo)`: así el foco entra, no se
   escapa con Tab, Esc la cierra y el foco vuelve al botón que la abrió. Texto solo para lectores de pantalla: clase `sr-solo`.
7. **Una sola copia de cada dato.** La malla, los créditos y los horarios del Vespertino TECH están en `datos/tech.js`; la
   regla de prerrequisitos es `prerrequisitosDe(ramo, malla)`. Hasta la v2.8.1 la coordinación tenía su propia copia de la
   regla y se había separado: nunca mostraba como inscribibles el Seminario, la Clínica ni el Taller de Integración III.
   Una prueba (`pruebas-coordinacion.js`) avisa si vuelve a aparecer una copia.

8. **Sin código en línea (v2.9).** Las tres páginas traen una política de contenidos (CSP) que solo deja correr el
   código de este sitio y de jsDelivr (con huella SRI): un texto con código que se cuele en un aviso o un respaldo no
   se ejecuta. Por eso no se escribe `<script>` sin `src`, ni `onclick="…"`, ni enlaces `javascript:`: los botones se
   conectan desde el código (`boton.onclick = …`). `pruebas-csp.js` lo revisa. Un servicio nuevo (otra biblioteca u
   otro servidor de datos) hay que agregarlo a la política en la página.

9. **El contenido manda; lo que lo explica va pequeño (v2.15, `app/pulido.css`).** Horarios, ramos, fechas y notas son
   el contenido. El texto de apoyo tiene tres niveles y ninguno lleva caja: la **bajada** bajo el título (`.lead`, `.msub`),
   la **nota** (`.u-nota`; si necesita detalle, un `<details class="u-mas">` que muestra el resumen y pliega el resto) y el
   **pie** de la sección (`.u-pie`: fuentes, normativa, dónde se guardan los datos). Las listas largas y las reglas de
   cálculo van plegadas (`<details class="u-plegable">`, con la cuenta en `.u-cuenta`). Lo único que conserva un borde de
   color es lo que pide una acción (`.u-aviso`), y nunca va plegado. Cuando no hay nada que mostrar va un **estado
   vacío** (`.u-vacio`): una frase en `<b>` que lo dice y, en un `<span>` pequeño, qué hacer; sin caja. Para llevar a la
   oferta completa desde un texto está `enlaceTodosHor()` (`app/horarios.js`). Sin emojis en notas, botones ni etiquetas nuevas, y
   sin advertencias genéricas del tipo «referencial, no oficial»: eso lo dicen los Términos. `pulido.css` solo usa las
   variables de color de la app (`--ink`, `--muted`, `--card`, `--cb`, `--wine`…), así sirve en el tema claro, el oscuro,
   el de alto contraste y con la imagen de la marca UA; `pruebas-pulido.js` lo revisa.
   Una nota escrita para una sola jornada lo dice en el HTML: las de Fechas que hablan del trimestre TECH llevan
   `data-solo="tech"` y `aplicaVisPru()` (`app/pruebas.js`) las oculta en las jornadas semestrales, tengan o no
   publicado su calendario.

## Agregar o corregir tarjetas

- Cada ramo es `estudiar/mazos/<ramo>.json`, con una tarjeta o pregunta por línea.
- Tarjeta: `id`, `t` (término), `d` (definición), `r` (fuente) y, si el ramo tiene temas, `u` (número del tema).
- Pregunta: `id`, `q`, `o` (alternativas), `ok` (la correcta; 0 es la primera), `por` (explicación), `r` y `u`.
- Temas: `[{"n":1,"t":"…"}, {"n":2,"t":"…"}]`, numerados desde 1.
- **Nunca cambiar el `id` de una tarjeta que ya existe**: el avance de cada estudiante está guardado con ese código.
- Ramo nuevo: crear el archivo con `"ramo"` escrito igual que en la malla. Aparece solo en su línea.
- Después, correr `python3 _desarrollo/versionar.py`: revisa todo y avisa si algo está mal antes de cambiar nada.
- Los 23 mazos iniciales de la v2.9.1 (Constitucional, Penal, Comercial, Laboral, Administrativo, Económico y tributario, Historia y fundamentos) se generan desde `_desarrollo/mazos-nuevos/*.py` (uno por línea): para corregirlos, cambiar el `.py` y correrlo (`python3 constitucional.py`), así el archivo y su fuente no se separan.
- Desde la v2.13 también Bienes y Sucesorio (`civil.py`) y Ejecución, Orales, Cognición y Procesal Penal (`procesal.py`) tienen su fuente ahí. Los ramos ampliados con los apuntes del curso 2026 llevan temas: cada tarjeta y pregunta indica el suyo (`u=`), y `guardar(…, temas=[…])` revisa que todas lo tengan. Su nota es `NOTA_APUNTES`.
- En diciembre de 2026 se ampliaron con los apuntes los 16 ramos que tienen apuntes en Drive (unas 50 tarjetas y 20 preguntas cada uno): Bienes, Sucesorio, Garantías, Mercantil, Contratación Mercantil, Colectivo, Individual, Ejecución, Orales, Cognición, Procesal Penal, Administrativo I y II, Tributario I y Delitos I y II. Los ramos sin apuntes siguen con sus 16 tarjetas y 8 preguntas. `pruebas-mazos` exige a los ampliados al menos 40 tarjetas y 15 preguntas, tema en todo y una nota sin nombres de docentes.
- **Optativos**: «Optativo de Especialidad I» tiene el mazo `derecho-indigena` (fuente `optativos.py`), y aparece en la décima línea, «Optativos», que reúne el área `Electivo` con `tag:"opt"` (`enLinea` en `estudiar.js`; los electivos de comunicación no entran). Para sumar el Optativo II, crear su mazo con `"ramo"` igual que en la malla.
- Las fuentes con `CC`, `CPC`, `COT`, `CPP`, `CT`, `CPR`, `CP`, `CCom` o `CTrib` enlazan al código en LeyChile, y las tarjetas con `Art. N <código>` alimentan el modo Artículos.

## Lo que guarda cada teléfono

Queda en el teléfono del estudiante (`localStorage`). Solo dos claves son códigos que sí viajan a Supabase, y ninguna lleva nombre: `dona_tel_v1` y `lab_yo_v1`.

| Clave | Qué guarda |
|---|---|
| `jornada3_v1` | Jornada elegida: `tech`, `vregular` o `diurno`. |
| `insc_sec_v1_<período>`, `insc_sec_<jornada>_v1_<período>` | Ramos inscritos y sus secciones (Horarios): TECH y las otras dos jornadas. |
| `malla_derecho_v4`, `malla_noajustada_v1`, `malla_sem_<jornada>_v1`, `malla_nasem_<jornada>_v1` | Ramos aprobados en la malla (Avance). |
| `uapp_notas_carrera_v1` | Notas para el promedio acumulado. |
| `uapp_estudio_v1` | Estudiar: estado de cada tarjeta (`c`), actividad por día (`h`), rondas de preguntas (`p`), nuevas por día (`n`), ajustes (`cfg`), registro de respuestas (`r`) y errores reportados (`rep`). Al cargarse se revisa campo por campo (`sanear()` en `estudiar.js`): lo que no tiene la forma esperada se descarta. |
| `evdet_v1_<jornada>` | Copia de las evaluaciones publicadas (hora y sala), para verlas sin conexión. |
| `visita_v1` | Último día en que se contó la visita (contador anónimo). |
| `dona_tel_v1` | Código al azar del teléfono para el tope diario de Dona con IA. No va en el respaldo; la base guarda solo un resumen que cambia cada día. |
| `lab_yo_v1` | Código al azar del teléfono en Iuris Lab (v2.12): con él la base suma los puntos y reconoce invitaciones. No va en el respaldo: en un teléfono nuevo se parte de cero en el mes. |
| `lab_apodo_v1` | Apodo del ranking, si eligió uno (la base guarda el mismo). |
| `lab_partida_v1` | Partida de Tres vidas en pausa mientras espera al amigo (ramo, preguntas, puntos y código de la invitación). Vale 3 días. |
| `lab_pend_v1` | Puntos que no se alcanzaron a enviar por falta de conexión; se mandan con la próxima suma o al abrir el ranking (máximo 400). |

Hay otras claves menores (preferencias y avisos ya vistos); para verlas todas, buscar `localStorage` en el código.
Cachés del navegador: `uapp-v7` (la app y la letra; `uapp-v5` hasta la v2.8 y `uapp-v6` en la v2.8.1) y `uapp-recursos` (archivos con versión, como `datos/tech.js`, y mazos de Estudiar).

El respaldo copia las claves que empiezan con `jornada3_v1`, `insc_sec_`, `malla_`, `notas_`, `uapp_`, `tercera_v1` y
`cierre_v1_`; deja fuera el RUT (`rut_v1`; desde la v2.8.3 vive solo en `sessionStorage`, mientras la app está abierta), el contador de visitas y la copia de evaluaciones. Al cargar un respaldo solo
se aceptan las claves que la app escribe (`FORMAS` en `respaldo/respaldo.js`) y, dentro de ellas, números, fechas y textos cortos sin los signos < > " ' ni acento grave ni barra invertida: un archivo editado a mano no puede meter código en la app. Si se agrega una clave nueva que el
estudiante querría conservar, hay que sumarla a `PREFIJOS` **y** a `FORMAS`.
El modo en vivo guarda en `sessionStorage` (solo mientras la pestaña está abierta) `ev_yo`: un código al azar que identifica
al teléfono dentro de una sala, sin nombre.

## Supabase: qué hay y quién puede leer

Proyecto `uapp-produccion`, región `sa-east-1` (São Paulo). La app usa solo la clave pública, siempre como anónima
(desde la v2.8.1 no guarda ni lee sesiones: el panel tiene la suya); lo que esa clave puede hacer lo deciden los permisos
(`grant`) y las políticas de cada tabla. Todo está en `_desarrollo/esquema.sql`. Revisado el 1 de noviembre de 2026,
ya con los ajustes de `seguridad-v282.sql`:

| Tabla | La app (anónima) | El panel (editores) |
|---|---|---|
| `visitas`, `interacciones`, `consultas` | Solo agregar filas; no puede leerlas | — (se ven en el panel de Supabase) |
| `avisos` | Lee los publicados | Lee y edita todos |
| `evaluaciones` | Lee todas | Lee y edita (permisos arreglados el 30 de octubre con `permisos-evaluaciones.sql`) |
| `editores` | Nada | Cada editor ve solo su fila |
| `vivo_salas`, `vivo_respuestas` | Nada directo: solo las funciones `vivo_*` (con topes desde la v2.8.1) | — |
| `lab_jugadores`, `lab_puntos`, `lab_invitaciones` | Nada directo: solo las funciones `lab_*` (v2.12), con topes por teléfono, por día y por minuto. El ranking devuelve solo apodos y puntos | — (se revisan en el panel de Supabase) |
| `dona_articulos`, `dona_ia_config`, `dona_ia_uso`, `dona_ia_respuestas` | Nada: solo la función «dona» de Supabase, con la clave secreta, a través de las funciones `dona_ia_*` | — (se revisan en el panel de Supabase) |
| Depósito `documentos` | Lee los archivos públicos | Sube PDF, Office e imágenes (sin HTML ni SVG desde `seguridad-v281.sql`); desde `seguridad-v282.sql` también los ve y los borra |

Una tabla nueva necesita las dos cosas: sus políticas **y** su `grant` a `anon`/`authenticated`, solo con lo que la app
use (`select`, `insert`, `update` o `delete`). Sin el `grant`, la API responde «permission denied» (código 42501) aunque la
política exista. RLS se activa sola en cada tabla nueva (disparador de eventos `ensure_rls`). Después de cualquier cambio
en la base: ejecutar `exportar-esquema.sql`, reemplazar `esquema.sql` y correr las pruebas de la base.

## Respaldo de la base

Cada día, `respaldo.yml` respalda los datos del esquema `public` (no la estructura, que está en `esquema.sql`, ni los
archivos del depósito) y los guarda cifrados. Para configurarlo, en GitHub › Settings › Secrets and variables › Actions:
`SUPABASE_DB_URL` (Supabase › Connect › Session pooler, con la contraseña de la base) y `RESPALDO_CLAVE` (una contraseña
larga, anotada también fuera de GitHub). Para recuperar: descargar el archivo de la ejecución (Actions › Respaldo ›
Artifacts), descomprimir el .zip y correr `RESPALDO_CLAVE=… DESTINO_DB_URL=… bash _desarrollo/restaurar.sh <archivo>.gpg`
en una base con `esquema.sql` cargado. `restaurar.sh` apaga los topes por minuto mientras carga y los vuelve a encender.

## Pruebas automáticas

Se corren en un computador con [Node.js](https://nodejs.org), desde `_desarrollo/pruebas`:

```
npm install                       # una vez: instala jsdom
node correr-todas.js              # arma trabajo.html y corre todas; sale con error si algo falla
node pruebas-estudio.js           # o una sola (después de node armar-prueba.js)
node armar-prueba.js --adelanto   # si la prueba va una versión adelante: arma trabajo-adelanto.html con esa versión
node pruebas-estudio.js trabajo-adelanto.html   # y cualquier prueba se puede correr sobre ella
```

GitHub las corre solas en cada cambio (`.github/workflows/pruebas.yml`), con la hora de Chile.

Desde la v2.8.2 también hay pruebas del service worker (`pruebas-sw.js`, en Node, con la red y las cachés simuladas),
del panel (`pruebas-panel.js`, con un Supabase simulado: permisos, adjuntos y el borrado de archivos) y de la página de
la coordinación (`pruebas-coordinacion.js`, con un reporte inventado). Todos los datos de prueba son ficticios.

Pruebas de la base (`_desarrollo/pruebas/sql/`): `correr.sh` arma una base vacía con lo mínimo de Supabase
(`supabase-simulado.sql`), carga `esquema.sql`, comprueba que exportarla de nuevo da el mismo texto, aplica los
`seguridad-v*.sql` y corre `pruebas-base.sql` como visitante, como sesión sin permiso y como editora: qué puede leer,
escribir o borrar cada una, los topes por minuto, el modo en vivo completo y que una tabla nueva quede cerrada. Necesita
PostgreSQL 16 o más nuevo (`PGHOST=… PGUSER=postgres bash _desarrollo/pruebas/sql/correr.sh`); GitHub usa el 17.

`pruebas-carga.js` revisa lo propio de esta estructura: el índice, la descarga al abrir un ramo y el aviso sin conexión.
`pruebas-v27.js` cubre mediciones, calendario de actividad y simulacro; `pruebas-v28.js`, desafíos por enlace y respaldo;
`pruebas-v281.js`, las correcciones de la revisión técnica (respaldos con código, enlaces y salas con datos raros, la app
sin la sesión del panel y la fecha de Chile en la solicitud);
Las pruebas de comportamiento usan, para los ramos ampliados con los apuntes, una copia fija de su versión de 16 tarjetas y 8 preguntas (`_desarrollo/pruebas/mazos-fijos/`, con su entrada del índice; se regenera con `congelar.py`), para que el contenido nuevo no rompa las pruebas de rondas, simulacros o desafíos. El contenido real lo revisan `pruebas-mazos.js` (`window.__MAZOS_REALES`) y `versionar.py`.
`pruebas-envivo.js` arma una sala completa (anfitrión y participante) contra un servidor simulado que se comporta como
las funciones de `envivo.sql`; `pruebas-lab.js` (v2.12) hace lo mismo con Iuris Lab: la portada por fórmulas, un Rosco
completo, Tres vidas con el amigo en otro teléfono, el ranking con apodo y el juego sin conexión, contra `iuris-lab.sql` simulado.
`pruebas-fallo.js` (v2.13) revisa el fallo de la semana con Supabase simulado: que salga en su módulo de Inicio y no en el
mural, la vigencia, el máximo de dos, el HTML escapado y la ventana con el enlace al fallo.
`pruebas-fin-periodo.js` (v2.13.3) revisa que Inicio respete el período de clases: antes de que empiece anuncia la
primera clase; terminadas las clases muestra la semana de exámenes (TECH y Diurno) y, después, las vacaciones; la
última semana de clases no ofrece una clase posterior al fin del período.
`pruebas-institucional.js` (v2.14) revisa que la app no presente al Centro de Estudiantes como su autor (página,
manifiesto, Términos y Privacidad, mazos, Dona y su función con IA, versión de prueba) y a quién llegan los reportes:
en TECH Temuco, al CCEE; en las demás jornadas y en la versión de prueba, al equipo de UApp (`window.__canalCCEE`, en
`app/base.js`).
`pruebas-pulido.js` (v2.15) revisa la limpieza visual: que el Planificador no muestre la advertencia «propuesta
referencial», que «No incluidos» y las reglas queden plegados y los avisos que piden una acción, a la vista; las notas de
Horario, Fechas y Calculadora, los estados vacíos (Horario, «Mi horario», Planificador y Fechas sin calendario) y que
`app/pulido.css` no traiga colores propios. También, dos arreglos de la misma versión: que Diurno y Vespertino regular no
vean en Fechas las notas del trimestre TECH y que un ramo sin horario de clases marcado se distinga.
`pruebas-demo.js` (v2.13.6) revisa la versión de prueba: que esté al día con `index.html`, que no se conecte a la base ni
toque los datos reales del navegador, lo que muestra cada momento del año, la toma de carga con el Planificador y la
solicitud (sin abrir el formulario) y que Dona cite los artículos con su texto literal. El recorrido guiado se revisa en
un navegador, porque jsdom no calcula posiciones.
Si se le pasa una versión anterior de `index.html` como segundo argumento, además compara que todas las pantallas de
Estudiar se vean igual. Todas usan una fecha fija (desde la v2.8.1 también `pruebas-notas.js` y `pruebas-semana.js`), así
que deben pasar completas cualquier día.
