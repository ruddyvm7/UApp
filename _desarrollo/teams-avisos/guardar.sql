-- Avisos desde el Teams de la carrera (v2.13.1): guarda los avisos que revisó validar.py, uno por jornada.
-- Desde la v2.13.1 quedan PUBLICADOS (publicar = true, lo normal). Con publicar = false quedan como borradores.
-- No duplica: cada fila trae su origen (teams:<id del mensaje>:<jornada>) y se guarda en creado_por, que el
-- disparador avisos_conserva_creador mantiene aunque el aviso se edite en el panel. Si el origen ya existe, no lo toca:
-- así, si Ruddy despublica o corrige un aviso en el panel, el siguiente envío de la tarea no lo vuelve a publicar.
-- Solo a mano: con borradores = true, además publica los borradores que ya estaban de los avisos de esta lista
-- (sirve para los que llegaron como borradores antes de la v2.13.1). La tarea programada nunca lo usa.
-- Uso: psql "$DB" -X -q -t -A -v ON_ERROR_STOP=1 -v datos="$(cat /tmp/avisos.json)" \
--        -v publicar=true -v borradores=false -f guardar.sql
-- Devuelve dos cifras: avisos nuevos y borradores que se publicaron («3 0»).
with datos as (
  select *
  from jsonb_to_recordset(:'datos'::jsonb) as a(
    origen text, jornada text, titulo text, texto text, nivel text,
    desde date, hasta date, doc_url text, doc_label text)
), nuevos as (
  insert into public.avisos
    (titulo, texto, nivel, desde, hasta, jornada, publicado, doc_url, doc_label, autor, creado_por)
  select d.titulo, d.texto, d.nivel, d.desde, d.hasta, d.jornada, :'publicar'::boolean, d.doc_url, d.doc_label,
         'Carrera de Derecho · Teams', d.origen
  from datos d
  where d.origen like 'teams:%'
    and not exists (select 1 from public.avisos v where v.creado_por = d.origen)
  returning id
), publicados as (
  update public.avisos v
  set publicado = true
  from datos d
  where :'borradores'::boolean
    and d.origen like 'teams:%'
    and v.creado_por = d.origen
    and v.publicado = false
  returning v.id
)
select (select count(*) from nuevos) || ' ' || (select count(*) from publicados);
