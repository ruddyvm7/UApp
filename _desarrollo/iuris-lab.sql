-- UApp · Iuris Lab: puntaje, ranking del mes por apodo opcional e invitaciones de «Tres vidas» (v2.12)
-- Se ejecuta en Supabase › SQL Editor. No borra datos: se puede volver a ejecutar.
--
-- Qué guarda y por qué:
--   · lab_jugadores: un código al azar de cada teléfono (lab_yo_v1, sin nombre ni RUT) y, solo si la persona lo elige,
--     un apodo para aparecer en el ranking. Quitar el apodo la saca del ranking.
--   · lab_puntos: los puntos de cada teléfono por día (hora de Chile), con un tope de 400 al día. Se borran a los 400 días.
--   · lab_invitaciones: en «Tres vidas», quien se queda sin vidas invita a un amigo; la vida vuelve cuando el amigo
--     juega desde otro teléfono. Se borran a los 7 días.
-- La app no lee ni escribe estas tablas: solo llama las funciones lab_*, que revisan cada dato y ponen los topes.
-- El puntaje lo informa el teléfono: los topes limitan las trampas, pero no las impiden. El CCEE puede revisar y
-- corregir en Table Editor (por ejemplo, quitar un apodo ofensivo o los puntos de un día imposible).

create table if not exists public.lab_jugadores (
  yo text primary key check (yo ~ '^[0-9a-f-]{36}$'),
  apodo text check (apodo is null or char_length(apodo) between 3 and 16),
  creado timestamptz not null default now()
);
create unique index if not exists lab_jugadores_apodo_unico on public.lab_jugadores (lower(apodo)) where apodo is not null;

create table if not exists public.lab_puntos (
  yo text not null references public.lab_jugadores (yo) on delete cascade,
  dia date not null,
  puntos int not null default 0 check (puntos between 0 and 400),
  primary key (yo, dia)
);
create index if not exists lab_puntos_dia on public.lab_puntos (dia);

create table if not exists public.lab_invitaciones (
  codigo text primary key,
  invita text not null,
  mazo text not null,
  creada timestamptz not null default now(),
  amigo text,
  jugada timestamptz,
  cobrada timestamptz
);
create index if not exists lab_invitaciones_invita on public.lab_invitaciones (invita, creada);

alter table public.lab_jugadores enable row level security;
alter table public.lab_puntos enable row level security;
alter table public.lab_invitaciones enable row level security;
revoke all on table public.lab_jugadores, public.lab_puntos, public.lab_invitaciones from anon, authenticated;

-- Registra el teléfono la primera vez (con un tope de altas por minuto entre todos)
create or replace function public.lab_alta(p_yo text)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_yo is null or p_yo !~ '^[0-9a-f-]{36}$' then
    raise exception 'Teléfono no válido';
  end if;
  if not exists (select 1 from lab_jugadores where yo = p_yo) then
    if (select count(*) from lab_jugadores where creado > now() - interval '10 minutes') >= 300 then
      raise exception 'Hay muchos teléfonos nuevos en este momento. Intenta de nuevo en unos minutos.';
    end if;
    insert into lab_jugadores (yo) values (p_yo) on conflict (yo) do nothing;
  end if;
end $$;

-- Suma los puntos de una ronda (de 1 a 150) al día de hoy, con tope de 400 al día. Devuelve el total del día.
create or replace function public.lab_sumar(p_yo text, p_puntos int)
returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  hoy date := (now() at time zone 'America/Santiago')::date;
  total int;
begin
  if p_puntos is null or p_puntos not between 1 and 150 then
    raise exception 'Puntos no válidos';
  end if;
  perform lab_alta(p_yo);
  insert into lab_puntos as x (yo, dia, puntos) values (p_yo, hoy, p_puntos)
    on conflict (yo, dia) do update set puntos = least(400, x.puntos + excluded.puntos)
    returning x.puntos into total;
  return total;
end $$;

-- Pone, cambia o quita (vacío) el apodo del ranking. Devuelve 'ok', 'quitado', 'ocupado' o 'no_permitido'.
create or replace function public.lab_apodo(p_yo text, p_apodo text)
returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a text := nullif(btrim(regexp_replace(coalesce(p_apodo, ''), '\s+', ' ', 'g')), '');
begin
  perform lab_alta(p_yo);
  if a is null then
    update lab_jugadores set apodo = null where yo = p_yo;
    return 'quitado';
  end if;
  if a !~ '^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ _.-]{3,16}$'
     or lower(translate(a, 'ÁÉÍÓÚÜáéíóúü0134', 'AEIOUUaeiouuoiea')) ~ '(put[ao]|mierd|culi|verga|pic[ao]|zorr|marac|hue?v?[ou]n|weon|conchet|ctm|nazi|hitler|pene|porn|sexo|droga|admin|ccee|uapp|dona)' then
    return 'no_permitido';
  end if;
  if exists (select 1 from lab_jugadores where lower(apodo) = lower(a) and yo <> p_yo) then
    return 'ocupado';
  end if;
  update lab_jugadores set apodo = a where yo = p_yo;
  return 'ok';
end $$;

-- Los 10 primeros del mes (por defecto, el actual), solo de quienes eligieron apodo
create or replace function public.lab_ranking(p_mes date default null)
returns table (puesto int, apodo text, puntos int)
language sql stable security definer set search_path = public, pg_temp as $$
  with m as (select date_trunc('month', coalesce(p_mes, (now() at time zone 'America/Santiago')::date))::date as ini),
  t as (
    select j.apodo, sum(p.puntos)::int as puntos
    from lab_puntos p join lab_jugadores j on j.yo = p.yo, m
    where j.apodo is not null and p.dia >= m.ini and p.dia < (m.ini + interval '1 month')
    group by j.yo, j.apodo
  )
  select (rank() over (order by t.puntos desc))::int, t.apodo, t.puntos from t order by t.puntos desc, t.apodo limit 10
$$;

-- Lo propio del mes: puntos, apodo y puesto (el puesto solo con apodo)
create or replace function public.lab_mi_mes(p_yo text, p_mes date default null)
returns table (puntos int, apodo text, puesto int)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  ini date := date_trunc('month', coalesce(p_mes, (now() at time zone 'America/Santiago')::date))::date;
  mios int;
  mi_apodo text;
begin
  if p_yo is null or p_yo !~ '^[0-9a-f-]{36}$' then
    raise exception 'Teléfono no válido';
  end if;
  select coalesce(sum(x.puntos), 0)::int into mios from lab_puntos x where x.yo = p_yo and x.dia >= ini and x.dia < ini + interval '1 month';
  select j.apodo into mi_apodo from lab_jugadores j where j.yo = p_yo;
  return query select mios, mi_apodo,
    case when mi_apodo is null or mios = 0 then null else (
      select count(*)::int + 1 from (
        select sum(x.puntos) as s from lab_puntos x join lab_jugadores j on j.yo = x.yo
        where j.apodo is not null and x.dia >= ini and x.dia < ini + interval '1 month'
        group by x.yo) o
      where o.s > mios) end;
end $$;

-- «Tres vidas»: crea una invitación (hasta 3 por teléfono al día) y devuelve su código de 8 letras
create or replace function public.lab_invitar(p_yo text, p_mazo text)
returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v text;
  intento int := 0;
  k int;
begin
  if p_mazo is null or p_mazo !~ '^[a-z0-9-]{1,60}$' then
    raise exception 'Ramo no válido';
  end if;
  perform lab_alta(p_yo);
  delete from lab_invitaciones where creada < now() - interval '7 days';
  if (select count(*) from lab_invitaciones where invita = p_yo and creada > now() - interval '1 day') >= 3 then
    raise exception 'Ya enviaste 3 invitaciones hoy. Mañana puedes invitar de nuevo.';
  end if;
  if (select count(*) from lab_invitaciones where creada > now() - interval '10 minutes') >= 120 then
    raise exception 'Hay muchas invitaciones en este momento. Intenta de nuevo en unos minutos.';
  end if;
  loop
    v := '';
    for k in 1..8 loop
      v := v || substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1);
    end loop;
    exit when not exists (select 1 from lab_invitaciones i where i.codigo = v);
    intento := intento + 1;
    if intento > 20 then raise exception 'No hay códigos disponibles'; end if;
  end loop;
  insert into lab_invitaciones (codigo, invita, mazo) values (v, p_yo, p_mazo);
  return v;
end $$;

-- El amigo terminó su ronda: marca la invitación como jugada. Devuelve 'ok', 'ya', 'propia' o 'no'.
create or replace function public.lab_jugar(p_codigo text, p_amigo text)
returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  i lab_invitaciones;
begin
  if p_codigo is null or p_codigo !~ '^[A-Z2-9]{8}$' or p_amigo is null or p_amigo !~ '^[0-9a-f-]{36}$' then
    raise exception 'Invitación no válida';
  end if;
  select * into i from lab_invitaciones where codigo = p_codigo for update;
  if not found or i.creada < now() - interval '3 days' then return 'no'; end if;
  if i.invita = p_amigo then return 'propia'; end if;
  if i.jugada is not null then return 'ya'; end if;
  update lab_invitaciones set jugada = now(), amigo = p_amigo where codigo = p_codigo;
  return 'ok';
end $$;

-- Quien invitó pregunta por su vida. Devuelve 'lista' (la vida vuelve, una sola vez), 'pendiente', 'cobrada' o 'no'.
create or replace function public.lab_vida(p_yo text, p_codigo text)
returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  i lab_invitaciones;
begin
  if p_yo is null or p_yo !~ '^[0-9a-f-]{36}$' or p_codigo is null or p_codigo !~ '^[A-Z2-9]{8}$' then
    raise exception 'Invitación no válida';
  end if;
  select * into i from lab_invitaciones where codigo = p_codigo and invita = p_yo for update;
  if not found then return 'no'; end if;
  if i.cobrada is not null then return 'cobrada'; end if;
  if i.jugada is null then return 'pendiente'; end if;
  update lab_invitaciones set cobrada = now() where codigo = p_codigo;
  return 'lista';
end $$;

revoke all on function public.lab_alta(text) from public, anon, authenticated;
revoke all on function public.lab_sumar(text, int) from public;
revoke all on function public.lab_apodo(text, text) from public;
revoke all on function public.lab_ranking(date) from public;
revoke all on function public.lab_mi_mes(text, date) from public;
revoke all on function public.lab_invitar(text, text) from public;
revoke all on function public.lab_jugar(text, text) from public;
revoke all on function public.lab_vida(text, text) from public;
grant execute on function public.lab_sumar(text, int) to anon, authenticated;
grant execute on function public.lab_apodo(text, text) to anon, authenticated;
grant execute on function public.lab_ranking(date) to anon, authenticated;
grant execute on function public.lab_mi_mes(text, date) to anon, authenticated;
grant execute on function public.lab_invitar(text, text) to anon, authenticated;
grant execute on function public.lab_jugar(text, text) to anon, authenticated;
grant execute on function public.lab_vida(text, text) to anon, authenticated;

-- Limpieza diaria: invitaciones de más de 7 días, puntos de más de 400 días y teléfonos sin puntos desde entonces (pg_cron de Supabase)
select cron.schedule('uapp-lab-limpieza', '29 7 * * *',
  'delete from public.lab_invitaciones where creada < now() - interval ''7 days''; delete from public.lab_puntos where dia < current_date - 400; delete from public.lab_jugadores j where j.creado < now() - interval ''400 days'' and not exists (select 1 from public.lab_puntos p where p.yo = j.yo)');
