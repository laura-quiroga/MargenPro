-- ============================================================================
-- LÍNEA BASE DE PRODUCCIÓN — MargenPro (generada 2026-12-04)
-- ============================================================================
-- Este archivo es una FOTO de cómo está la base de datos real de producción hoy, leída en modo
-- de solo lectura directo de Supabase (tablas, columnas, funciones, triggers, políticas de
-- seguridad y la tarea programada). No se generó con `supabase db dump` porque la CLI de
-- Supabase no está instalada en esta máquina — se reconstruyó consultando los catálogos propios
-- de Postgres (information_schema / pg_catalog), que es exactamente la misma fuente que usa esa
-- herramienta por dentro.
--
-- Por qué existe: supabase/schema.sql, schema_admin.sql y schema_escaneo_factura.sql quedaron
-- desactualizados — con el tiempo se hicieron cambios directo en producción que nunca se
-- guardaron en esos archivos. Esta migración es la referencia real a partir de ahora: si hay que
-- recrear la base de datos desde cero, este es el archivo que hay que correr (en orden, después
-- de los otros schema*.sql si se decide mantenerlos, o reemplazándolos — ver la nota al inicio de
-- cada uno de ellos).
--
-- No contiene ningún dato de clientes, contraseña ni clave — solo la FORMA de la base de datos
-- (tablas, columnas, funciones, reglas). Revisado a mano antes de guardarse.
-- ============================================================================

-- ── Extensiones y esquemas ───────────────────────────────────────────────────
create extension if not exists pgcrypto;
create extension if not exists pg_cron;
create schema if not exists private;

-- ── Buckets de almacenamiento (Supabase Storage) ─────────────────────────────
insert into storage.buckets (id, name, public) values ('facturas-temporales', 'facturas-temporales', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('logos-negocio', 'logos-negocio', true) on conflict (id) do nothing;

-- ============================================================================
-- TABLAS
-- ============================================================================

-- ── profiles — una fila por usuario, es la base del panel de administración ──
create table if not exists public.profiles (
  id                    uuid primary key references auth.users(id) on delete cascade,
  email                 text not null,
  name                  text,
  role                  text not null default 'user' check (role in ('user', 'admin')),
  source                text,
  access_status         text not null default 'active' check (access_status in ('active', 'disabled')),
  plan                  text not null default 'gratis' check (plan in ('gratis', 'pro')),
  hotmart_evento_en     timestamptz,
  acceso_temporal_desde timestamptz,
  acceso_temporal_hasta timestamptz,
  created_at            timestamptz not null default now()
);
create index if not exists profiles_role_idx on public.profiles using btree (role);

-- ── insumos ───────────────────────────────────────────────────────────────────
create table if not exists public.insumos (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  nombre               text not null check (length(nombre) between 1 and 120),
  unidad               text not null check (unidad in ('kg', 'g', 'L', 'ml', 'libra', 'unidad', 'docena', 'paquete', 'cm', 'm')),
  precio               numeric not null check (precio >= 0),
  unidades_que_trae    numeric not null default 1 check (unidades_que_trae > 0),
  categoria            text not null check (categoria in ('ingrediente', 'empaque', 'adicional')),
  stock_disponible     numeric,
  ultima_compra_cantidad numeric,
  ultima_compra_total  numeric,
  ultima_compra_medida text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index if not exists insumos_user_idx on public.insumos using btree (user_id);

-- ── recetas ───────────────────────────────────────────────────────────────────
create table if not exists public.recetas (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid not null references auth.users(id) on delete cascade,
  nombre                    text not null check (length(nombre) between 1 and 160),
  margen                    integer not null default 50 check (margen between 0 and 95),
  horas                     numeric not null default 0 check (horas >= 0),
  unidades                  integer not null default 1 check (unidades >= 1),
  es_subreceta              boolean not null default false,
  incluir_mano_de_obra      boolean not null default false,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);
create index if not exists recetas_user_idx on public.recetas using btree (user_id);

-- ── receta_insumos — tabla intermedia N:M: qué usa cada receta, insumos y/o subrecetas ──
create table if not exists public.receta_insumos (
  id             uuid primary key default gen_random_uuid(),
  receta_id      uuid not null references public.recetas(id) on delete cascade,
  insumo_id      uuid references public.insumos(id) on delete restrict,
  subreceta_id   uuid references public.recetas(id) on delete cascade,
  cantidad_base  numeric not null check (cantidad_base > 0),
  created_at     timestamptz not null default now(),
  constraint receta_insumos_uno_u_otro check (
    (insumo_id is not null and subreceta_id is null) or (insumo_id is null and subreceta_id is not null)
  )
);
create index if not exists receta_insumos_receta_idx on public.receta_insumos using btree (receta_id);
create index if not exists receta_insumos_insumo_idx on public.receta_insumos using btree (insumo_id);
create index if not exists receta_insumos_subreceta_id_idx on public.receta_insumos using btree (subreceta_id);

-- ── cotizaciones ──────────────────────────────────────────────────────────────
create table if not exists public.cotizaciones (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  receta_id           uuid references public.recetas(id) on delete set null,
  cliente             text not null check (length(cliente) between 1 and 120),
  producto            text not null,
  telefono            text,
  monto               numeric not null check (monto >= 0),
  estado              text not null default 'pendiente' check (estado in ('pendiente', 'vendida', 'rechazada')),
  unidades_cotizadas  numeric,
  vendida_en          timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists cotizaciones_user_idx on public.cotizaciones using btree (user_id);
create index if not exists cotizaciones_receta_id_idx on public.cotizaciones using btree (receta_id);
create index if not exists cotizaciones_user_created_idx on public.cotizaciones using btree (user_id, created_at desc);

-- ── cotizacion_items — una cotización puede tener varios productos ───────────
create table if not exists public.cotizacion_items (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  cotizacion_id  uuid not null references public.cotizaciones(id) on delete cascade,
  receta_id      uuid references public.recetas(id) on delete set null,
  producto       text not null,
  cantidad       numeric not null check (cantidad > 0),
  monto          numeric not null check (monto >= 0),
  created_at     timestamptz not null default now()
);
create index if not exists cotizacion_items_user_idx on public.cotizacion_items using btree (user_id);
create index if not exists cotizacion_items_cotizacion_idx on public.cotizacion_items using btree (cotizacion_id);
create index if not exists cotizacion_items_receta_id_idx on public.cotizacion_items using btree (receta_id);

-- ── config_negocio — una fila por usuario ────────────────────────────────────
create table if not exists public.config_negocio (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  fijo_pct          integer not null default 20 check (fijo_pct between 0 and 100),
  variable_pct      integer not null default 0 check (variable_pct between 0 and 100),
  valor_hora        numeric not null default 8000 check (valor_hora >= 0),
  modo_calculo      text not null default 'simple' check (modo_calculo in ('simple', 'real')),
  moneda            text not null default 'COP' check (moneda in ('COP', 'MXN', 'PEN', 'USD')),
  nombre_negocio    text not null default 'MargenPro',
  linea_atencion    text not null default '',
  logo_negocio_url  text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ── facturas_escaneadas — escaneo de facturas con IA ─────────────────────────
create table if not exists public.facturas_escaneadas (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  estado        text not null default 'procesando' check (estado in ('procesando', 'revision', 'confirmada', 'descartada')),
  modo          text not null default 'manual' check (modo in ('manual', 'automatico')),
  items         jsonb not null default '[]'::jsonb,
  imagen_path   text,
  error         text,
  deshecho_en   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists facturas_escaneadas_user_idx on public.facturas_escaneadas using btree (user_id);

-- ── compras_insumo — historial de compras registradas ────────────────────────
create table if not exists public.compras_insumo (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  insumo_id   uuid references public.insumos(id) on delete set null,
  cantidad    numeric not null check (cantidad > 0),
  total       numeric not null check (total >= 0),
  origen      text not null default 'manual' check (origen in ('manual', 'factura')),
  factura_id  uuid references public.facturas_escaneadas(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists compras_insumo_user_created_idx on public.compras_insumo using btree (user_id, created_at desc);
create index if not exists compras_insumo_insumo_id_idx on public.compras_insumo using btree (insumo_id);
create index if not exists compras_insumo_factura_id_idx on public.compras_insumo using btree (factura_id);

-- ── insumo_alias — qué texto de factura corresponde a qué insumo ya creado ───
create table if not exists public.insumo_alias (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  insumo_id      uuid not null references public.insumos(id) on delete cascade,
  texto_factura  text not null check (length(texto_factura) between 1 and 160),
  created_at     timestamptz not null default now(),
  unique (user_id, texto_factura)
);
create index if not exists insumo_alias_user_idx on public.insumo_alias using btree (user_id);
create index if not exists insumo_alias_insumo_idx on public.insumo_alias using btree (insumo_id);

-- ── insumo_precio_historial — qué cambió cada vez que se tocó un precio ──────
create table if not exists public.insumo_precio_historial (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  insumo_id        uuid not null references public.insumos(id) on delete cascade,
  precio_anterior  numeric not null,
  precio_nuevo     numeric not null,
  origen           text not null check (origen in ('manual', 'factura')),
  factura_id       uuid references public.facturas_escaneadas(id) on delete set null,
  stock_sumado     numeric,
  insumo_creado    boolean not null default false,
  created_at       timestamptz not null default now()
);
create index if not exists insumo_precio_historial_user_idx on public.insumo_precio_historial using btree (user_id);
create index if not exists insumo_precio_historial_insumo_idx on public.insumo_precio_historial using btree (insumo_id);
create index if not exists insumo_precio_historial_factura_idx on public.insumo_precio_historial using btree (factura_id);

-- ── ai_calls — costo real de cada llamada a IA (escaneo de factura, etc.) ────
create table if not exists public.ai_calls (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  tipo        text not null,
  tokens_in   integer not null default 0,
  tokens_out  integer not null default 0,
  costo_usd   numeric not null default 0,
  factura_id  uuid references public.facturas_escaneadas(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists ai_calls_user_idx on public.ai_calls using btree (user_id);
create index if not exists ai_calls_user_created_idx on public.ai_calls using btree (user_id, created_at desc);
create index if not exists ai_calls_factura_id_idx on public.ai_calls using btree (factura_id);

-- ── event_log — taxonomía recortada de eventos núcleo del producto ──────────
create table if not exists public.event_log (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  evento      text not null check (evento in ('sesion_iniciada', 'receta_creada', 'cotizacion_creada', 'insumo_agregado', 'factura_escaneada')),
  metadata    jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists event_log_user_idx on public.event_log using btree (user_id);
create index if not exists event_log_user_created_idx on public.event_log using btree (user_id, created_at desc);
create index if not exists event_log_evento_idx on public.event_log using btree (evento);

-- ── error_log — lo que falló de verdad, capturado por el Error Boundary ──────
create table if not exists public.error_log (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  mensaje     text not null check (length(mensaje) <= 2000),
  stack       text check (stack is null or length(stack) <= 8000),
  pantalla    text,
  created_at  timestamptz not null default now()
);
create index if not exists error_log_user_id_idx on public.error_log using btree (user_id);
create index if not exists error_log_created_idx on public.error_log using btree (created_at desc);

-- ── acquisition_spend — gasto de adquisición cargado a mano por el admin ─────
create table if not exists public.acquisition_spend (
  id          uuid primary key default gen_random_uuid(),
  canal       text not null check (length(canal) between 1 and 60),
  monto_usd   numeric not null check (monto_usd >= 0),
  mes         date not null,
  created_at  timestamptz not null default now()
);
create index if not exists acquisition_spend_mes_idx on public.acquisition_spend using btree (mes);

-- ── hotmart_pagos_sin_cuenta — pagos aprobados sin cuenta correspondiente ────
create table if not exists public.hotmart_pagos_sin_cuenta (
  id           uuid primary key default gen_random_uuid(),
  correo       text not null,
  evento       text not null,
  transaccion  text,
  created_at   timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.insumos enable row level security;
alter table public.recetas enable row level security;
alter table public.receta_insumos enable row level security;
alter table public.cotizaciones enable row level security;
alter table public.cotizacion_items enable row level security;
alter table public.config_negocio enable row level security;
alter table public.facturas_escaneadas enable row level security;
alter table public.compras_insumo enable row level security;
alter table public.insumo_alias enable row level security;
alter table public.insumo_precio_historial enable row level security;
alter table public.ai_calls enable row level security;
alter table public.event_log enable row level security;
alter table public.error_log enable row level security;
alter table public.acquisition_spend enable row level security;
alter table public.hotmart_pagos_sin_cuenta enable row level security;

-- private.is_admin() se define más abajo, antes de las políticas que la usan.

-- ============================================================================
-- FUNCIONES (esquema private — internas, no llamables desde el cliente)
-- ============================================================================

create or replace function private.is_admin()
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$function$;

create or replace function private.set_updated_at()
 returns trigger
 language plpgsql
 set search_path to 'public'
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

create or replace function private.bloquea_autoescalada_de_perfil()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if (new.role is distinct from old.role
      or new.plan is distinct from old.plan
      or new.access_status is distinct from old.access_status)
     and coalesce(current_setting('app.rpc_admin_en_curso', true), 'false') <> 'true' then
    raise exception 'No puedes cambiar tu rol, tu plan o tu estado de acceso directamente.';
  end if;
  return new;
end;
$function$;

create or replace function private.blindaje_tope_recetas_gratis()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  plan_usuario text;
  usadas int;
begin
  -- Solo cuenta hacia el tope las recetas de verdad (no subrecetas, que son componentes
  -- internos sin tope propio) — mismo criterio que ya usa el frontend para mostrar el aviso.
  if coalesce(new.es_subreceta, false) then
    return new;
  end if;

  select plan into plan_usuario from public.profiles where id = new.user_id;
  if plan_usuario is distinct from 'gratis' then
    return new;
  end if;

  select count(*) into usadas from public.recetas
    where user_id = new.user_id and coalesce(es_subreceta, false) = false;

  if usadas >= 3 then
    raise exception 'El plan gratis permite hasta 3 recetas activas. Pásate a Pro para agregar recetas ilimitadas.';
  end if;

  return new;
end;
$function$;

create or replace function private.limpiar_facturas_abandonadas()
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  delete from storage.objects
  where bucket_id = 'facturas-temporales'
    and name in (
      select imagen_path from public.facturas_escaneadas
      where estado in ('procesando', 'revision')
        and created_at < now() - interval '48 hours'
        and imagen_path is not null
    );
  update public.facturas_escaneadas
  set estado = 'descartada', error = 'Abandonada automáticamente a las 48 horas sin confirmar.', imagen_path = null
  where estado in ('procesando', 'revision')
    and created_at < now() - interval '48 hours';
end;
$function$;

-- ============================================================================
-- FUNCIONES (esquema public — llamadas por el frontend o por funciones de Edge)
-- ============================================================================

create or replace function public.handle_new_user()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$function$;

-- Se mantienen las DOS versiones de hotmart_actualizar_plan tal como existen hoy en producción
-- (misma firma distinta por el número de argumentos — Postgres permite sobrecarga): la de 2
-- argumentos es la versión original, la de 3 (con p_evento_en) es la que usa el webhook
-- actualmente para ignorar avisos desordenados. No se borra la de 2 porque no es parte de este
-- arreglo tocar/limpiar código que no se pidió tocar.
create or replace function public.hotmart_actualizar_plan(correo_comprador text, nuevo_plan text)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  uid uuid;
begin
  if auth.role() <> 'service_role' then
    raise exception 'No autorizado: esta función es solo para el webhook de Hotmart.';
  end if;

  if nuevo_plan not in ('gratis', 'pro') then
    raise exception 'Plan inválido: %', nuevo_plan;
  end if;

  select u.id into uid from auth.users u where lower(u.email) = lower(correo_comprador) limit 1;
  if uid is null then
    return false;
  end if;

  perform set_config('app.rpc_admin_en_curso', 'true', true);
  update public.profiles set plan = nuevo_plan where id = uid;
  perform set_config('app.rpc_admin_en_curso', 'false', true);
  return true;
end;
$function$;

create or replace function public.hotmart_actualizar_plan(correo_comprador text, nuevo_plan text, p_evento_en timestamptz default null)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  uid uuid;
  evento_guardado timestamptz;
begin
  if auth.role() <> 'service_role' then
    raise exception 'No autorizado: esta función es solo para el webhook de Hotmart.';
  end if;

  if nuevo_plan not in ('gratis', 'pro') then
    raise exception 'Plan inválido: %', nuevo_plan;
  end if;

  select u.id into uid from auth.users u where lower(u.email) = lower(correo_comprador) limit 1;
  if uid is null then
    return false;
  end if;

  -- Si Hotmart reenvía o reordena un aviso más viejo que el último ya aplicado (reintento de
  -- red, cola fuera de orden), se ignora el cambio de plan para no reactivar una cuenta que ya
  -- se canceló después, o viceversa — pero igual se responde "cuenta encontrada" (true) para que
  -- Hotmart no siga reintentando algo que sí llegó.
  if p_evento_en is not null then
    select hotmart_evento_en into evento_guardado from public.profiles where id = uid;
    if evento_guardado is not null and evento_guardado >= p_evento_en then
      return true;
    end if;
  end if;

  perform set_config('app.rpc_admin_en_curso', 'true', true);
  update public.profiles set plan = nuevo_plan, hotmart_evento_en = coalesce(p_evento_en, hotmart_evento_en) where id = uid;
  perform set_config('app.rpc_admin_en_curso', 'false', true);
  return true;
end;
$function$;

create or replace function public.admin_actualizar_usuario(target_user_id uuid, nuevo_role text default null, nuevo_access_status text default null, nuevo_plan text default null, nuevo_source text default null)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not private.is_admin() then
    raise exception 'No autorizado';
  end if;
  if target_user_id = auth.uid() and (nuevo_role is not null or nuevo_access_status is not null or nuevo_plan is not null or nuevo_source is not null) then
    raise exception 'No puedes cambiar tu propio rol, estado, plan o categoría desde aquí.';
  end if;
  if nuevo_role is not null and nuevo_role not in ('user', 'admin') then raise exception 'Rol inválido'; end if;
  if nuevo_access_status is not null and nuevo_access_status not in ('active', 'disabled') then raise exception 'Estado inválido'; end if;
  if nuevo_plan is not null and nuevo_plan not in ('gratis', 'pro') then raise exception 'Plan inválido'; end if;
  if nuevo_source is not null and length(nuevo_source) > 40 then raise exception 'Categoría demasiado larga'; end if;

  perform set_config('app.rpc_admin_en_curso', 'true', true);
  if nuevo_role is not null then update public.profiles set role = nuevo_role where id = target_user_id; end if;
  if nuevo_access_status is not null then update public.profiles set access_status = nuevo_access_status where id = target_user_id; end if;
  if nuevo_plan is not null then
    update public.profiles set plan = nuevo_plan where id = target_user_id;
    if nuevo_plan = 'gratis' then
      update public.profiles set acceso_temporal_desde = null, acceso_temporal_hasta = null where id = target_user_id;
    end if;
  end if;
  if nuevo_source is not null then update public.profiles set source = nullif(nuevo_source, '') where id = target_user_id; end if;
  perform set_config('app.rpc_admin_en_curso', 'false', true);
end;
$function$;

create or replace function public.admin_dar_acceso_temporal(target_user_id uuid, meses integer)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not private.is_admin() then
    raise exception 'No autorizado';
  end if;
  if target_user_id = auth.uid() then
    raise exception 'No puedes darte acceso a ti misma desde aquí.';
  end if;
  if meses not in (1, 2) then
    raise exception 'Solo se puede dar acceso por 1 o 2 meses.';
  end if;
  perform set_config('app.rpc_admin_en_curso', 'true', true);
  update public.profiles
    set plan = 'pro', acceso_temporal_desde = now(), acceso_temporal_hasta = now() + (meses || ' months')::interval
    where id = target_user_id;
  perform set_config('app.rpc_admin_en_curso', 'false', true);
end;
$function$;

create or replace function public.admin_resumen_usuarios()
 returns table(user_id uuid, email text, name text, role text, access_status text, plan text, source text, acceso_temporal_desde timestamptz, acceso_temporal_hasta timestamptz, created_at timestamptz, insumos_count bigint, recetas_count bigint, cotizaciones_count bigint)
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
begin
  if not private.is_admin() then
    raise exception 'No autorizado';
  end if;
  return query
    select p.id, p.email, p.name, p.role, p.access_status, p.plan, p.source,
      p.acceso_temporal_desde, p.acceso_temporal_hasta, p.created_at,
      (select count(*) from public.insumos i where i.user_id = p.id),
      (select count(*) from public.recetas r where r.user_id = p.id),
      (select count(*) from public.cotizaciones c where c.user_id = p.id)
    from public.profiles p
    order by p.created_at desc;
end;
$function$;

create or replace function public.ajustar_inventario_por_venta(p_user_id uuid, p_ajustes jsonb)
 returns void
 language plpgsql
 set search_path to 'public'
as $function$
declare
  item jsonb;
begin
  -- Aplica cada ajuste como un DELTA sobre el valor que la base de datos tenga EN ESE INSTANTE
  -- (update ... set stock = stock + delta), nunca como un valor absoluto calculado en el cliente
  -- con un snapshot que puede estar viejo — así dos ventas casi simultáneas no se pisan entre sí.
  for item in select * from jsonb_array_elements(p_ajustes) loop
    update public.insumos
    set stock_disponible = stock_disponible + (item->>'delta')::numeric
    where id = (item->>'insumo_id')::uuid
      and user_id = p_user_id
      and stock_disponible is not null;
  end loop;
end;
$function$;

create or replace function public.crear_cotizacion_atomica(p_user_id uuid, p_receta_id uuid, p_cliente text, p_producto text, p_telefono text, p_monto numeric, p_unidades_cotizadas numeric, p_items jsonb)
 returns cotizaciones
 language plpgsql
 set search_path to 'public'
as $function$
declare
  nueva public.cotizaciones;
begin
  insert into public.cotizaciones (user_id, receta_id, cliente, producto, telefono, monto, estado, unidades_cotizadas)
  values (p_user_id, p_receta_id, p_cliente, p_producto, p_telefono, p_monto, 'pendiente', p_unidades_cotizadas)
  returning * into nueva;

  insert into public.cotizacion_items (user_id, cotizacion_id, receta_id, producto, cantidad, monto)
  select
    p_user_id,
    nueva.id,
    nullif(item->>'recetaId', '')::uuid,
    item->>'producto',
    (item->>'cantidad')::numeric,
    (item->>'monto')::numeric
  from jsonb_array_elements(p_items) as item;

  return nueva;
end;
$function$;

create or replace function public.registrar_compra_insumo_atomica(p_id uuid, p_delta_stock numeric, p_precio_nuevo numeric default null, p_ultima_compra_cantidad numeric default null, p_ultima_compra_total numeric default null, p_ultima_compra_medida text default null)
 returns insumos
 language sql
 set search_path to 'public'
as $function$
  update public.insumos
  set
    stock_disponible = coalesce(stock_disponible, 0) + p_delta_stock,
    precio = case when p_precio_nuevo is not null and p_precio_nuevo > 0 then p_precio_nuevo else precio end,
    ultima_compra_cantidad = coalesce(p_ultima_compra_cantidad, ultima_compra_cantidad),
    ultima_compra_total = coalesce(p_ultima_compra_total, ultima_compra_total),
    ultima_compra_medida = coalesce(p_ultima_compra_medida, ultima_compra_medida)
  where id = p_id
  returning *;
$function$;

create or replace function public.deshacer_factura_atomica(p_factura_id uuid)
 returns void
 language plpgsql
 set search_path to 'public'
as $function$
declare
  fila record;
begin
  for fila in select * from public.insumo_precio_historial where factura_id = p_factura_id loop
    if fila.insumo_creado then
      -- Nació de este escaneo: se borra entero. Si ya está en uso en una receta, el borrado
      -- falla por su propia restricción de llave foránea y queda tal cual (mejor eso que romper
      -- una receta existente) — se captura la excepción puntual de ESE insumo y se sigue con
      -- el resto, sin abortar todo el deshacer por un solo insumo en uso.
      begin
        delete from public.insumos where id = fila.insumo_id;
      exception when foreign_key_violation then
        null;
      end;
    else
      update public.insumos
      set
        precio = fila.precio_anterior,
        stock_disponible = coalesce(stock_disponible, 0) - coalesce(fila.stock_sumado, 0)
      where id = fila.insumo_id;
    end if;
  end loop;

  delete from public.compras_insumo where factura_id = p_factura_id;
  update public.facturas_escaneadas set deshecho_en = now() where id = p_factura_id;
end;
$function$;

create or replace function public.reservar_escaneo_factura(p_user_id uuid, p_factura_id uuid, p_tope integer default 30)
 returns uuid
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  usados int;
  nuevo_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext(p_user_id::text));

  select count(*) into usados from public.ai_calls
    where user_id = p_user_id and tipo = 'escaneo_factura'
      and created_at >= date_trunc('month', now());

  if usados >= p_tope then
    return null;
  end if;

  insert into public.ai_calls (user_id, tipo, tokens_in, tokens_out, costo_usd, factura_id)
    values (p_user_id, 'escaneo_factura', 0, 0, 0, p_factura_id)
    returning id into nuevo_id;

  return nuevo_id;
end;
$function$;

-- ============================================================================
-- TRIGGERS
-- ============================================================================
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists blindaje_rol_plan_estado on public.profiles;
create trigger blindaje_rol_plan_estado before update on public.profiles
  for each row execute function private.bloquea_autoescalada_de_perfil();

drop trigger if exists blindaje_tope_recetas_gratis on public.recetas;
create trigger blindaje_tope_recetas_gratis before insert on public.recetas
  for each row execute function private.blindaje_tope_recetas_gratis();

drop trigger if exists recetas_set_updated_at on public.recetas;
create trigger recetas_set_updated_at before update on public.recetas
  for each row execute function private.set_updated_at();

drop trigger if exists insumos_set_updated_at on public.insumos;
create trigger insumos_set_updated_at before update on public.insumos
  for each row execute function private.set_updated_at();

drop trigger if exists cotizaciones_set_updated_at on public.cotizaciones;
create trigger cotizaciones_set_updated_at before update on public.cotizaciones
  for each row execute function private.set_updated_at();

drop trigger if exists config_negocio_set_updated_at on public.config_negocio;
create trigger config_negocio_set_updated_at before update on public.config_negocio
  for each row execute function private.set_updated_at();

drop trigger if exists facturas_escaneadas_set_updated_at on public.facturas_escaneadas;
create trigger facturas_escaneadas_set_updated_at before update on public.facturas_escaneadas
  for each row execute function private.set_updated_at();

-- ============================================================================
-- POLÍTICAS DE SEGURIDAD (RLS)
-- ============================================================================
create policy select_own on public.profiles for select using ((select auth.uid()) = id);
create policy update_own on public.profiles for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy admin_lee_todo on public.profiles for select using (private.is_admin());

create policy select_own on public.insumos for select using ((select auth.uid()) = user_id);
create policy insert_own on public.insumos for insert with check ((select auth.uid()) = user_id);
create policy update_own on public.insumos for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy delete_own on public.insumos for delete using ((select auth.uid()) = user_id);

create policy select_own on public.recetas for select using ((select auth.uid()) = user_id);
create policy insert_own on public.recetas for insert with check ((select auth.uid()) = user_id);
create policy update_own on public.recetas for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy delete_own on public.recetas for delete using ((select auth.uid()) = user_id);

create policy select_own on public.receta_insumos for select using (
  receta_id in (select id from public.recetas where user_id = (select auth.uid()))
);
create policy insert_own on public.receta_insumos for insert with check (
  receta_id in (select id from public.recetas where user_id = (select auth.uid()))
  and (
    (insumo_id is not null and insumo_id in (select id from public.insumos where user_id = (select auth.uid())))
    or (subreceta_id is not null and subreceta_id in (select id from public.recetas where user_id = (select auth.uid()) and es_subreceta = true))
  )
);
create policy update_own on public.receta_insumos for update using (
  receta_id in (select id from public.recetas where user_id = (select auth.uid()))
) with check (
  receta_id in (select id from public.recetas where user_id = (select auth.uid()))
  and (
    (insumo_id is not null and insumo_id in (select id from public.insumos where user_id = (select auth.uid())))
    or (subreceta_id is not null and subreceta_id in (select id from public.recetas where user_id = (select auth.uid()) and es_subreceta = true))
  )
);
create policy delete_own on public.receta_insumos for delete using (
  receta_id in (select id from public.recetas where user_id = (select auth.uid()))
);

create policy select_own on public.cotizaciones for select using ((select auth.uid()) = user_id);
create policy insert_own on public.cotizaciones for insert with check ((select auth.uid()) = user_id);
create policy update_own on public.cotizaciones for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy delete_own on public.cotizaciones for delete using ((select auth.uid()) = user_id);

create policy select_own on public.cotizacion_items for select using ((select auth.uid()) = user_id);
create policy insert_own on public.cotizacion_items for insert with check ((select auth.uid()) = user_id);

create policy select_own on public.config_negocio for select using ((select auth.uid()) = user_id);
create policy insert_own on public.config_negocio for insert with check ((select auth.uid()) = user_id);
create policy update_own on public.config_negocio for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy select_own on public.facturas_escaneadas for select using ((select auth.uid()) = user_id);
create policy insert_own on public.facturas_escaneadas for insert with check ((select auth.uid()) = user_id);
create policy update_own on public.facturas_escaneadas for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy delete_own on public.facturas_escaneadas for delete using ((select auth.uid()) = user_id);

create policy select_own on public.compras_insumo for select using ((select auth.uid()) = user_id);
create policy insert_own on public.compras_insumo for insert with check ((select auth.uid()) = user_id);
create policy delete_own on public.compras_insumo for delete using ((select auth.uid()) = user_id);

create policy select_own on public.insumo_alias for select using ((select auth.uid()) = user_id);
create policy insert_own on public.insumo_alias for insert with check ((select auth.uid()) = user_id);
create policy delete_own on public.insumo_alias for delete using ((select auth.uid()) = user_id);

create policy select_own on public.insumo_precio_historial for select using ((select auth.uid()) = user_id);
create policy insert_own on public.insumo_precio_historial for insert with check ((select auth.uid()) = user_id);

create policy select_own on public.ai_calls for select using ((select auth.uid()) = user_id);
create policy admin_lee_todo on public.ai_calls for select using (private.is_admin());

create policy select_own on public.event_log for select using ((select auth.uid()) = user_id);
create policy insert_own on public.event_log for insert with check ((select auth.uid()) = user_id);
create policy admin_lee_todo on public.event_log for select using (private.is_admin());

create policy insert_own_or_anonimo on public.error_log for insert with check (user_id is null or (select auth.uid()) = user_id);
create policy admin_lee_todo on public.error_log for select using (private.is_admin());

create policy admin_lee_todo on public.acquisition_spend for select using (private.is_admin());
create policy admin_escribe on public.acquisition_spend for insert with check (private.is_admin());

create policy admin_lee_todo on public.hotmart_pagos_sin_cuenta for select using (private.is_admin());

-- ── Storage: logo del negocio (bucket público) y facturas temporales (privado) ──
create policy logos_lectura_publica on storage.objects for select using (bucket_id = 'logos-negocio');
create policy logos_subida_propia on storage.objects for insert with check (bucket_id = 'logos-negocio' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy logos_actualiza_propia on storage.objects for update using (bucket_id = 'logos-negocio' and (select auth.uid())::text = (storage.foldername(name))[1]) with check (bucket_id = 'logos-negocio' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy logos_borra_propia on storage.objects for delete using (bucket_id = 'logos-negocio' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy facturas_select_own on storage.objects for select using (bucket_id = 'facturas-temporales' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy facturas_insert_own on storage.objects for insert with check (bucket_id = 'facturas-temporales' and (select auth.uid())::text = (storage.foldername(name))[1]);
create policy facturas_delete_own on storage.objects for delete using (bucket_id = 'facturas-temporales' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- ============================================================================
-- TAREAS PROGRAMADAS (pg_cron)
-- ============================================================================
-- Job 1: borra facturas escaneadas abandonadas (48h sin confirmar), cada hora.
select cron.schedule('limpiar-facturas-abandonadas', '0 * * * *', $$select private.limpiar_facturas_abandonadas();$$);

-- Job 2: quita el acceso temporal (regalo de 1-2 meses a afiliados) apenas vence, todos los días
-- a las 9am — sin esto, el acceso "temporal" nunca se quitaría solo.
select cron.schedule(
  'desactivar-acceso-temporal-vencido',
  '0 9 * * *',
  $$ update public.profiles set plan = 'gratis', acceso_temporal_desde = null, acceso_temporal_hasta = null
     where plan = 'pro' and acceso_temporal_hasta is not null and acceso_temporal_hasta < now(); $$
);
