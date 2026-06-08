-- =============================================================================
-- EcoTrueque — Esquema completo para Supabase
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query → Run
-- =============================================================================
-- Requisitos: proyecto con Auth habilitado (auth.users).
-- Si ya ejecutaste una versión anterior con tabla `profiles`, al final del
-- archivo hay un bloque opcional de migración.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Extensiones
-- -----------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Tipos enumerados (estados controlados)
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.rol_usuario as enum ('usuario', 'admin');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.estado_producto as enum ('nuevo', 'bueno', 'usado');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.estado_solicitud as enum (
    'pendiente', 'aceptada', 'rechazada', 'completada', 'cancelada'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.tipo_notificacion as enum (
    'solicitud', 'mensaje', 'valoracion', 'trueque', 'sistema'
  );
exception
  when duplicate_object then null;
end $$;

-- -----------------------------------------------------------------------------
-- Función: actualizar updated_at automáticamente
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- USUARIOS (perfil público vinculado a auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nombre_completo text not null,
  avatar_url text,
  bio text,
  ciudad text,
  telefono text,
  rol public.rol_usuario not null default 'usuario',
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.usuarios is 'Perfil extendido de cada usuario de auth.users';

create index if not exists idx_usuarios_rol on public.usuarios (rol);
create index if not exists idx_usuarios_activo on public.usuarios (activo);
create index if not exists idx_usuarios_created_at on public.usuarios (created_at desc);

drop trigger if exists trg_usuarios_updated_at on public.usuarios;
create trigger trg_usuarios_updated_at
  before update on public.usuarios
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- PRODUCTOS
-- -----------------------------------------------------------------------------
create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  titulo text not null,
  descripcion text not null,
  categoria text not null,
  estado public.estado_producto not null default 'bueno',
  imagen_url text,
  disponible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint productos_titulo_min check (char_length(trim(titulo)) >= 3),
  constraint productos_descripcion_min check (char_length(trim(descripcion)) >= 10)
);

comment on table public.productos is 'Artículos publicados para trueque';

create index if not exists idx_productos_usuario_id on public.productos (usuario_id);
create index if not exists idx_productos_categoria on public.productos (categoria);
create index if not exists idx_productos_disponible on public.productos (disponible);
create index if not exists idx_productos_created_at on public.productos (created_at desc);
create index if not exists idx_productos_usuario_disponible on public.productos (usuario_id, disponible);

drop trigger if exists trg_productos_updated_at on public.productos;
create trigger trg_productos_updated_at
  before update on public.productos
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- SOLICITUDES DE TRUEQUE
-- -----------------------------------------------------------------------------
create table if not exists public.solicitudes_trueque (
  id uuid primary key default gen_random_uuid(),
  producto_solicitado_id uuid not null references public.productos (id) on delete restrict,
  producto_ofrecido_id uuid references public.productos (id) on delete set null,
  solicitante_id uuid not null references public.usuarios (id) on delete cascade,
  propietario_id uuid not null references public.usuarios (id) on delete cascade,
  mensaje text,
  estado public.estado_solicitud not null default 'pendiente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint solicitudes_participantes_distintos check (solicitante_id <> propietario_id),
  constraint solicitudes_mensaje_max check (mensaje is null or char_length(mensaje) <= 1000)
);

comment on table public.solicitudes_trueque is 'Peticiones de intercambio entre usuarios';

create index if not exists idx_solicitudes_solicitante on public.solicitudes_trueque (solicitante_id);
create index if not exists idx_solicitudes_propietario on public.solicitudes_trueque (propietario_id);
create index if not exists idx_solicitudes_estado on public.solicitudes_trueque (estado);
create index if not exists idx_solicitudes_producto_solicitado on public.solicitudes_trueque (producto_solicitado_id);
create index if not exists idx_solicitudes_created_at on public.solicitudes_trueque (created_at desc);

drop trigger if exists trg_solicitudes_updated_at on public.solicitudes_trueque;
create trigger trg_solicitudes_updated_at
  before update on public.solicitudes_trueque
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- MENSAJES (hilo vinculado a una solicitud de trueque)
-- -----------------------------------------------------------------------------
create table if not exists public.mensajes (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes_trueque (id) on delete cascade,
  remitente_id uuid not null references public.usuarios (id) on delete cascade,
  contenido text not null,
  leido boolean not null default false,
  created_at timestamptz not null default now(),
  constraint mensajes_contenido_min check (char_length(trim(contenido)) >= 1),
  constraint mensajes_contenido_max check (char_length(contenido) <= 2000)
);

comment on table public.mensajes is 'Chat asociado a una solicitud de trueque';

create index if not exists idx_mensajes_solicitud_id on public.mensajes (solicitud_id);
create index if not exists idx_mensajes_remitente_id on public.mensajes (remitente_id);
create index if not exists idx_mensajes_solicitud_created on public.mensajes (solicitud_id, created_at);
create index if not exists idx_mensajes_no_leidos on public.mensajes (solicitud_id, leido) where leido = false;

-- -----------------------------------------------------------------------------
-- NOTIFICACIONES
-- -----------------------------------------------------------------------------
create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  tipo public.tipo_notificacion not null,
  titulo text not null,
  mensaje text not null,
  referencia_id uuid,
  referencia_tipo text,
  leida boolean not null default false,
  created_at timestamptz not null default now(),
  constraint notificaciones_titulo_min check (char_length(trim(titulo)) >= 1)
);

comment on table public.notificaciones is 'Alertas in-app por usuario';

create index if not exists idx_notificaciones_usuario_id on public.notificaciones (usuario_id);
create index if not exists idx_notificaciones_usuario_leida on public.notificaciones (usuario_id, leida);
create index if not exists idx_notificaciones_created_at on public.notificaciones (created_at desc);
create index if not exists idx_notificaciones_tipo on public.notificaciones (tipo);

-- -----------------------------------------------------------------------------
-- VALORACIONES (tras trueque completado)
-- -----------------------------------------------------------------------------
create table if not exists public.valoraciones (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes_trueque (id) on delete cascade,
  evaluador_id uuid not null references public.usuarios (id) on delete cascade,
  evaluado_id uuid not null references public.usuarios (id) on delete cascade,
  puntuacion smallint not null,
  comentario text,
  created_at timestamptz not null default now(),
  constraint valoraciones_puntuacion_rango check (puntuacion between 1 and 5),
  constraint valoraciones_evaluador_distinto check (evaluador_id <> evaluado_id),
  constraint valoraciones_unica_por_solicitud unique (solicitud_id, evaluador_id)
);

comment on table public.valoraciones is 'Reseñas entre participantes de un trueque';

create index if not exists idx_valoraciones_evaluado_id on public.valoraciones (evaluado_id);
create index if not exists idx_valoraciones_evaluador_id on public.valoraciones (evaluador_id);
create index if not exists idx_valoraciones_solicitud_id on public.valoraciones (solicitud_id);
create index if not exists idx_valoraciones_created_at on public.valoraciones (created_at desc);

-- -----------------------------------------------------------------------------
-- Función: validar participantes en solicitud (reutilizable en RLS)
-- -----------------------------------------------------------------------------
create or replace function public.es_participante_solicitud(p_solicitud_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.solicitudes_trueque s
    where s.id = p_solicitud_id
      and (s.solicitante_id = auth.uid() or s.propietario_id = auth.uid())
  );
$$;

-- -----------------------------------------------------------------------------
-- Función: propietario del producto solicitado
-- -----------------------------------------------------------------------------
create or replace function public.obtener_propietario_producto(p_producto_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.usuario_id from public.productos p where p.id = p_producto_id;
$$;

-- -----------------------------------------------------------------------------
-- Trigger: crear fila en usuarios al registrarse en Auth
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.usuarios (id, email, nombre_completo)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'nombre_completo',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do update
    set email = excluded.email,
        nombre_completo = excluded.nombre_completo,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Trigger: notificación al crear solicitud de trueque
-- -----------------------------------------------------------------------------
create or replace function public.notificar_nueva_solicitud()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notificaciones (
    usuario_id, tipo, titulo, mensaje, referencia_id, referencia_tipo
  )
  values (
    new.propietario_id,
    'solicitud',
    'Nueva solicitud de trueque',
    'Tienes una nueva solicitud para uno de tus productos.',
    new.id,
    'solicitudes_trueque'
  );
  return new;
end;
$$;

drop trigger if exists trg_notificar_nueva_solicitud on public.solicitudes_trueque;
create trigger trg_notificar_nueva_solicitud
  after insert on public.solicitudes_trueque
  for each row execute function public.notificar_nueva_solicitud();

-- -----------------------------------------------------------------------------
-- Trigger: notificación al recibir mensaje
-- -----------------------------------------------------------------------------
create or replace function public.notificar_nuevo_mensaje()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_destinatario uuid;
begin
  select case
    when new.remitente_id = s.solicitante_id then s.propietario_id
    else s.solicitante_id
  end
  into v_destinatario
  from public.solicitudes_trueque s
  where s.id = new.solicitud_id;

  if v_destinatario is not null then
    insert into public.notificaciones (
      usuario_id, tipo, titulo, mensaje, referencia_id, referencia_tipo
    )
    values (
      v_destinatario,
      'mensaje',
      'Nuevo mensaje',
      left(new.contenido, 120),
      new.solicitud_id,
      'mensajes'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_notificar_nuevo_mensaje on public.mensajes;
create trigger trg_notificar_nuevo_mensaje
  after insert on public.mensajes
  for each row execute function public.notificar_nuevo_mensaje();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

alter table public.usuarios enable row level security;
alter table public.productos enable row level security;
alter table public.solicitudes_trueque enable row level security;
alter table public.mensajes enable row level security;
alter table public.notificaciones enable row level security;
alter table public.valoraciones enable row level security;

-- -----------------------------------------------------------------------------
-- Políticas: USUARIOS
-- -----------------------------------------------------------------------------
drop policy if exists "usuarios_select_autenticados" on public.usuarios;
create policy "usuarios_select_autenticados"
  on public.usuarios for select
  to authenticated
  using (activo = true or id = auth.uid());

drop policy if exists "usuarios_update_propios" on public.usuarios;
create policy "usuarios_update_propios"
  on public.usuarios for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "usuarios_select_anon_catalogo" on public.usuarios;
create policy "usuarios_select_anon_catalogo"
  on public.usuarios for select
  to anon
  using (activo = true);

-- -----------------------------------------------------------------------------
-- Políticas: PRODUCTOS
-- -----------------------------------------------------------------------------
drop policy if exists "productos_select_publico" on public.productos;
create policy "productos_select_publico"
  on public.productos for select
  using (disponible = true or usuario_id = auth.uid());

drop policy if exists "productos_insert_propios" on public.productos;
create policy "productos_insert_propios"
  on public.productos for insert
  to authenticated
  with check (usuario_id = auth.uid());

drop policy if exists "productos_update_propios" on public.productos;
create policy "productos_update_propios"
  on public.productos for update
  to authenticated
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

drop policy if exists "productos_delete_propios" on public.productos;
create policy "productos_delete_propios"
  on public.productos for delete
  to authenticated
  using (usuario_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Políticas: SOLICITUDES_TRUEQUE
-- -----------------------------------------------------------------------------
drop policy if exists "solicitudes_select_participantes" on public.solicitudes_trueque;
create policy "solicitudes_select_participantes"
  on public.solicitudes_trueque for select
  to authenticated
  using (
    solicitante_id = auth.uid()
    or propietario_id = auth.uid()
  );

drop policy if exists "solicitudes_insert_solicitante" on public.solicitudes_trueque;
create policy "solicitudes_insert_solicitante"
  on public.solicitudes_trueque for insert
  to authenticated
  with check (
    solicitante_id = auth.uid()
    and propietario_id = public.obtener_propietario_producto(producto_solicitado_id)
    and solicitante_id <> propietario_id
    and exists (
      select 1 from public.productos p
      where p.id = producto_solicitado_id and p.disponible = true
    )
    and (
      producto_ofrecido_id is null
      or exists (
        select 1 from public.productos p2
        where p2.id = producto_ofrecido_id and p2.usuario_id = auth.uid()
      )
    )
  );

drop policy if exists "solicitudes_update_participantes" on public.solicitudes_trueque;
create policy "solicitudes_update_participantes"
  on public.solicitudes_trueque for update
  to authenticated
  using (
    solicitante_id = auth.uid()
    or propietario_id = auth.uid()
  )
  with check (
    solicitante_id = auth.uid()
    or propietario_id = auth.uid()
  );

-- -----------------------------------------------------------------------------
-- Políticas: MENSAJES
-- -----------------------------------------------------------------------------
drop policy if exists "mensajes_select_participantes" on public.mensajes;
create policy "mensajes_select_participantes"
  on public.mensajes for select
  to authenticated
  using (public.es_participante_solicitud(solicitud_id));

drop policy if exists "mensajes_insert_participantes" on public.mensajes;
create policy "mensajes_insert_participantes"
  on public.mensajes for insert
  to authenticated
  with check (
    remitente_id = auth.uid()
    and public.es_participante_solicitud(solicitud_id)
  );

drop policy if exists "mensajes_update_marcar_leido" on public.mensajes;
create policy "mensajes_update_marcar_leido"
  on public.mensajes for update
  to authenticated
  using (public.es_participante_solicitud(solicitud_id))
  with check (public.es_participante_solicitud(solicitud_id));

-- -----------------------------------------------------------------------------
-- Políticas: NOTIFICACIONES
-- -----------------------------------------------------------------------------
drop policy if exists "notificaciones_select_propias" on public.notificaciones;
create policy "notificaciones_select_propias"
  on public.notificaciones for select
  to authenticated
  using (usuario_id = auth.uid());

drop policy if exists "notificaciones_update_propias" on public.notificaciones;
create policy "notificaciones_update_propias"
  on public.notificaciones for update
  to authenticated
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

drop policy if exists "notificaciones_delete_propias" on public.notificaciones;
create policy "notificaciones_delete_propias"
  on public.notificaciones for delete
  to authenticated
  using (usuario_id = auth.uid());

-- Las notificaciones de sistema/triggers usan security definer en funciones.
-- Inserción directa por usuario (opcional, p. ej. pruebas):
drop policy if exists "notificaciones_insert_propias" on public.notificaciones;
create policy "notificaciones_insert_propias"
  on public.notificaciones for insert
  to authenticated
  with check (usuario_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Políticas: VALORACIONES
-- -----------------------------------------------------------------------------
drop policy if exists "valoraciones_select_autenticados" on public.valoraciones;
create policy "valoraciones_select_autenticados"
  on public.valoraciones for select
  to authenticated
  using (true);

drop policy if exists "valoraciones_insert_participante_completado" on public.valoraciones;
create policy "valoraciones_insert_participante_completado"
  on public.valoraciones for insert
  to authenticated
  with check (
    evaluador_id = auth.uid()
    and evaluador_id <> evaluado_id
    and exists (
      select 1
      from public.solicitudes_trueque s
      where s.id = solicitud_id
        and s.estado = 'completada'
        and (s.solicitante_id = auth.uid() or s.propietario_id = auth.uid())
        and (
          (s.solicitante_id = evaluador_id and s.propietario_id = evaluado_id)
          or (s.propietario_id = evaluador_id and s.solicitante_id = evaluado_id)
        )
    )
  );

-- =============================================================================
-- Permisos para roles de API (Supabase)
-- =============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.usuarios to anon, authenticated;
grant all on public.usuarios to authenticated;
grant all on public.productos to authenticated;
grant select on public.productos to anon;
grant all on public.solicitudes_trueque to authenticated;
grant all on public.mensajes to authenticated;
grant all on public.notificaciones to authenticated;
grant all on public.valoraciones to authenticated;

-- =============================================================================
-- MIGRACIÓN OPCIONAL (solo si tenías el esquema anterior con `profiles`)
-- =============================================================================
-- Descomenta y ejecuta manualmente si aplica:
--
-- insert into public.usuarios (id, email, nombre_completo, rol, created_at, updated_at)
-- select
--   p.id,
--   u.email,
--   coalesce(p.nombre_completo, split_part(u.email, '@', 1)),
--   case when p.rol = 'admin' then 'admin'::public.rol_usuario else 'usuario'::public.rol_usuario end,
--   coalesce(p.created_at, now()),
--   now()
-- from public.profiles p
-- join auth.users u on u.id = p.id
-- on conflict (id) do nothing;
--
-- drop table if exists public.profiles cascade;

-- =============================================================================
-- Datos de admin de ejemplo (reemplaza el UUID tras registrarte)
-- =============================================================================
-- update public.usuarios set rol = 'admin' where email = 'tu@email.com';
