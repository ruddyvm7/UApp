# Dona con IA (v2.10)

Cuando ninguna respuesta guardada del Centro de Estudiantes calza bien con la pregunta, Dona la envía a la función
«dona» de Supabase. Esa función responde con **Claude Haiku 5.5** (Anthropic) usando **solo** seis reglamentos de la
UA, y la app muestra la respuesta, el **texto literal** de cada artículo citado y la etiqueta «Generada con IA».

## Qué hay aquí

| Archivo | Qué es |
|---|---|
| `reglamentos/*.txt` | El cuerpo de cada reglamento, transcrito de los PDF del proyecto. Cuatro venían escaneados (Convivencia, Validación, Biblioteca e IA): se pasaron por OCR y se corrigieron contra la imagen de cada página. Se conservan las erratas del original. |
| `armar-articulos.py` | Separa los reglamentos en 210 artículos y escribe `articulos.json` y `articulos.sql`. El art. 21 y el 54 del Reglamento del Estudiante van con el texto de la Res. 283/2024. |
| `dona-ia.sql` | Tablas y funciones en Supabase: artículos, interruptor y topes, conteo diario y respuestas guardadas (90 días). |
| `articulos.sql` | Los artículos como datos (lo escribe `armar-articulos.py`; no se edita a mano). |
| `funcion/index.ts` | La función «dona» (Edge Function). JavaScript simple: las pruebas la corren en Node. |

Pruebas: `_desarrollo/pruebas/pruebas-dona-ia.js` (la función, con una API de mentira),
`pruebas-dona-app.js` (la app) y `sql/pruebas-base.sql` (permisos y topes de la base).

## Reglamentos que conoce

Reglamento General del Estudiante de Pregrado (Res. 009/2024 con la 283/2024), Conducta y Convivencia (Res. 111/2023),
Validación de Estudios y Traslados (Res. 238/2023), Organizaciones Estudiantiles (Res. 275/2024), Uso de Herramientas
de IA (Res. 220/2023) y Bibliotecas (Res. 54/2009).

## Ficha de la carrera (v2.11)

Datos prácticos que no están en ningún reglamento, en la constante `FICHA` de `funcion/index.ts`: directiva del Centro
de Estudiantes, autoridades y contactos, servicios de la sede, fechas del período, apoyo y bienestar, y qué es UApp.
Dona la cita igual que un artículo (ids `ficha-…`) y la app la muestra con su tema y la fecha `FICHA_FECHA`.
Va al final de los reglamentos, dentro de la caché, así que no sube el costo por pregunta.

**Al cambiar un dato** (directiva nueva, otra autoridad, otro trimestre): editar el texto en `FICHA`, poner la fecha
del día en `FICHA_FECHA`, correr las pruebas y volver a publicar la función (paso 4 de la instalación: Edge Functions ›
`dona` › Code, pegar `funcion/index.ts` completo y «Deploy»). No hay que tocar la base.

## Instalación en Supabase (una vez)

1. **Clave de la API:** en claude.ai › Settings › Billing › API credits › «Link organization». En platform.claude.com,
   la clave va en un espacio de trabajo propio («UApp») con **límite de gasto mensual** (Gastos y uso › Límites de
   gasto). Sin medio de pago ni recarga automática. Instalada el 4 de diciembre de 2026: espacio «UApp», tope de
   US$ 10 al mes, clave `dona-uapp-tope10`, vence el 30 de junio de 2027 (hay que renovarla antes).
2. Supabase › Edge Functions › Secrets: secreto `ANTHROPIC_API_KEY` con esa clave.
3. Supabase › SQL Editor: ejecutar `dona-ia.sql` y después `articulos.sql`.
4. Supabase › Edge Functions › «Deploy a new function» › Via Editor: nombre `dona`, pegar `funcion/index.ts`,
   desplegar. En los ajustes de la función, **desactivar la verificación de JWT** (la app usa la clave publicable).
5. Probar desde miuapp.cl con una pregunta que no esté entre las frecuentes.

## Mantención

- **Apagar la IA:** Table Editor › `dona_ia_config` › `activa = false`. Dona vuelve a responder solo lo guardado.
- **Topes:** en la misma fila, `tope_dia` (preguntas en total por día) y `tope_telefono` (por teléfono y día).
- **Revisar la calidad (cada semana en la beta):** Table Editor › `dona_ia_respuestas`. La columna `util` dice si a
  quien preguntó le sirvió; `citas`, qué artículos usó; `tokens_*` y `cache_*`, cuánto costó.
- **Cambiar un reglamento:** corregir su `.txt`, correr `python3 _desarrollo/dona-ia/armar-articulos.py` y volver a
  ejecutar `articulos.sql` en Supabase. La función recarga los artículos cada 30 minutos.
- **Costo medido el 4 de diciembre de 2026:** instrucciones y reglamentos suman 53.411 tokens. Con ellos en caché, una
  respuesta cuesta cerca de US$ 0,0008 (unos 280 tokens de entrada y 400 de salida). La primera pregunta después de
  5 minutos sin uso vuelve a guardar la caché: cerca de US$ 0,007. Con el tope de US$ 10 alcanzan, en el peor caso,
  unas 1.400 respuestas al mes, y unas 12.000 si la caché se aprovecha.
- **Instalación en producción:** 4 de diciembre de 2026. Las respuestas 1 a 12 de `dona_ia_respuestas` son pruebas.
