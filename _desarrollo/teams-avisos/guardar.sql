-- Avisos desde el Teams de la carrera (v2.13): guarda como BORRADOR (publicado = false) los avisos que
-- revisó validar.py. Se publican desde el panel, uno por jornada.
-- No duplica: cada fila trae su origen (teams:<id del mensaje>:<jornada>) y se guarda en creado_por, que el
-- disparador avisos_conserva_creador mantiene aunque el aviso se edite en el panel.
-- Uso: psql "$DB" -X -q -t -A -v ON_ERROR_STOP=1 -v datos="$(cat /tmp/avisos.json)" -f guardar.sql
-- Devuelve una sola cifra: cuántos borradores nuevos quedaron.
with datos as (
  select *
  from jsonb_to_recordset(:'datos'::jsonb) as a(
    origen text, jornada text, titulo text, texto text, nivel text,
    desde date, hasta date, doc_url text, doc_label text)
), nuevos as (
  insert into public.avisos
    (titulo, texto, nivel, desde, hasta, jornada, publicado, doc_url, doc_label, autor, creado_por)
  select d.titulo, d.texto, d.nivel, d.desde, d.hasta, d.jornada, false, d.doc_url, d.doc_label,
         'Carrera de Derecho · Teams', d.origen
  from datos d
  where d.origen like 'teams:%'
    and not exists (select 1 from public.avisos v where v.creado_por = d.origen)
  returning id
)
select count(*) from nuevos;
