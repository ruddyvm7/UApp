-- UApp · Dona con IA (v2.10)
-- Lo que necesita la función «dona» de Supabase (supabase/functions/dona/index.ts) para responder dudas del
-- reglamento con Claude, de Anthropic:
--   · dona_articulos: los artículos de seis reglamentos de la UA, tal como dicen (los carga articulos.sql);
--   · dona_ia_config: un interruptor y los topes diarios, que se cambian en el editor de tablas de Supabase;
--   · dona_ia_uso: cuántas preguntas van hoy, en total y por teléfono (el teléfono llega como un resumen que
--     cambia cada día: la base no guarda el código del teléfono ni la IP);
--   · dona_ia_respuestas: cada pregunta con su respuesta y su costo, para revisar la calidad cada semana.
--     Sin nombre, RUT ni teléfono. Se borran solas a los 90 días.
-- Ninguna tabla ni función se puede usar desde la app: solo la función «dona», con la clave secreta de Supabase.
-- Se ejecuta una vez en el editor SQL de Supabase; después se ejecuta articulos.sql. Volver a ejecutarlo no borra nada.

create table if not exists public.dona_articulos (
  id text primary key check (id ~ '^[a-z]+-[0-9]{2,3}$'),
  reglamento text not null,
  nombre text not null,
  norma text not null,
  articulo int not null check (articulo between 1 and 999),
  seccion text,
  texto text not null check (char_length(texto) between 1 and 20000),
  nota text,
  unique (reglamento, articulo)
);

create table if not exists public.dona_ia_config (
  id int primary key default 1 check (id = 1),
  activa boolean not null default true,
  tope_dia int not null default 400 check (tope_dia between 0 and 5000),
  tope_telefono int not null default 20 check (tope_telefono between 0 and 200),
  actualizada timestamptz not null default now()
);
insert into public.dona_ia_config (id) values (1) on conflict (id) do nothing;

create table if not exists public.dona_ia_uso (
  dia date not null,
  clave text not null check (clave = 'total' or clave ~ '^[0-9a-f]{64}$'),
  n int not null default 0,
  primary key (dia, clave)
);

create table if not exists public.dona_ia_respuestas (
  id bigint generated always as identity primary key,
  creada timestamptz not null default now(),
  pregunta text not null check (char_length(pregunta) between 3 and 300),
  jornada text check (jornada in ('tech', 'diurno', 'vregular')),
  estado text not null check (estado in ('respondida', 'sin_base', 'fuera_de_tema', 'error')),
  respuesta text check (char_length(respuesta) <= 3000),
  citas text[] not null default '{}',
  util boolean,
  token uuid not null default gen_random_uuid(),
  ms int,
  modelo text,
  tokens_entrada int,
  tokens_salida int,
  cache_leidos int,
  cache_escritos int,
  error text check (char_length(error) <= 500)
);
create index if not exists dona_ia_respuestas_creada_idx on public.dona_ia_respuestas (creada desc);

alter table public.dona_articulos enable row level security;
alter table public.dona_ia_config enable row level security;
alter table public.dona_ia_uso enable row level security;
alter table public.dona_ia_respuestas enable row level security;
revoke all on public.dona_articulos, public.dona_ia_config, public.dona_ia_uso, public.dona_ia_respuestas from anon, authenticated;

-- ¿Puede este teléfono preguntar ahora? Suma la pregunta al conteo del día (hora de Chile) y revisa los topes.
-- p_telefono es un resumen SHA-256 que calcula la función «dona» con una sal secreta y la fecha.
create or replace function public.dona_ia_permitir(p_telefono text)
returns table(permitido boolean, motivo text)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  c dona_ia_config;
  hoy date := (now() at time zone 'America/Santiago')::date;
  n_tel int;
  n_total int;
begin
  if p_telefono is null or p_telefono !~ '^[0-9a-f]{64}$' then
    raise exception 'Teléfono no válido';
  end if;
  select * into c from dona_ia_config where id = 1;
  if not found or not c.activa then
    return query select false, 'apagada'::text; return;
  end if;
  insert into dona_ia_uso as u (dia, clave, n) values (hoy, p_telefono, 1)
    on conflict (dia, clave) do update set n = u.n + 1 returning u.n into n_tel;
  if n_tel > c.tope_telefono then
    return query select false, 'tope_telefono'::text; return;
  end if;
  insert into dona_ia_uso as u (dia, clave, n) values (hoy, 'total', 1)
    on conflict (dia, clave) do update set n = u.n + 1 returning u.n into n_total;
  if n_total > c.tope_dia then
    return query select false, 'tope_dia'::text; return;
  end if;
  return query select true, null::text;
end $$;

-- Todos los artículos, siempre en el mismo orden (así Claude reutiliza las instrucciones guardadas en caché).
create or replace function public.dona_ia_articulos()
returns setof public.dona_articulos
language sql stable security definer set search_path = public, pg_temp as $$
  select * from dona_articulos
  order by array_position(array['pregrado', 'convivencia', 'validacion', 'organizaciones', 'ia', 'biblioteca'], reglamento), articulo
$$;

-- Guarda una pregunta con su respuesta. Devuelve el número y la clave con que quien preguntó puede valorarla.
create or replace function public.dona_ia_guardar(
  p_pregunta text, p_jornada text, p_estado text, p_respuesta text, p_citas text[],
  p_ms int, p_modelo text, p_tokens_entrada int, p_tokens_salida int, p_cache_leidos int, p_cache_escritos int, p_error text)
returns table(id bigint, token uuid)
language sql security definer set search_path = public, pg_temp as $$
  insert into dona_ia_respuestas (pregunta, jornada, estado, respuesta, citas, ms, modelo,
                                  tokens_entrada, tokens_salida, cache_leidos, cache_escritos, error)
  values (left(p_pregunta, 300), case when p_jornada in ('tech', 'diurno', 'vregular') then p_jornada end, p_estado,
          left(p_respuesta, 3000), coalesce(p_citas, '{}'), p_ms, left(p_modelo, 60),
          p_tokens_entrada, p_tokens_salida, p_cache_leidos, p_cache_escritos, left(p_error, 500))
  returning dona_ia_respuestas.id, dona_ia_respuestas.token
$$;

-- «¿Te sirvió?»: solo con la clave que recibió quien preguntó, y solo durante el día.
create or replace function public.dona_ia_valorar(p_id bigint, p_token uuid, p_util boolean)
returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  update dona_ia_respuestas set util = p_util
  where id = p_id and token = p_token and creada > now() - interval '1 day';
  return found;
end $$;

revoke all on function public.dona_ia_permitir(text) from public, anon, authenticated;
revoke all on function public.dona_ia_articulos() from public, anon, authenticated;
revoke all on function public.dona_ia_guardar(text, text, text, text, text[], int, text, int, int, int, int, text) from public, anon, authenticated;
revoke all on function public.dona_ia_valorar(bigint, uuid, boolean) from public, anon, authenticated;
grant execute on function public.dona_ia_permitir(text) to service_role;
grant execute on function public.dona_ia_articulos() to service_role;
grant execute on function public.dona_ia_guardar(text, text, text, text, text[], int, text, int, int, int, int, text) to service_role;
grant execute on function public.dona_ia_valorar(bigint, uuid, boolean) to service_role;

-- Limpieza diaria: respuestas de más de 90 días y conteos de más de una semana
select cron.schedule('uapp-dona-limpieza', '23 7 * * *',
  'delete from public.dona_ia_respuestas where creada < now() - interval ''90 days''; delete from public.dona_ia_uso where dia < current_date - 7');
