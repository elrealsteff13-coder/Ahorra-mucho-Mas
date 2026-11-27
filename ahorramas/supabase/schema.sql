-- Ejecutar en Supabase: SQL Editor > New query
create table public.movimientos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tipo text not null check (tipo in ('ingreso','gasto')),
  monto numeric(12,2) not null check (monto > 0),
  categoria text not null,
  fecha date not null default current_date,
  descripcion text,
  metodo_pago text,
  created_at timestamptz not null default now()
);
create table public.presupuestos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  categoria text not null, limite numeric(12,2) not null check (limite >= 0),
  unique (user_id, categoria)
);
create table public.metas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null, objetivo numeric(12,2) not null check (objetivo > 0),
  ahorrado numeric(12,2) not null default 0 check (ahorrado >= 0), fecha_meta date
);
create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null, monto numeric(12,2), vence date not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','pagado'))
);
do $$ declare t text; begin
  foreach t in array array['movimientos','presupuestos','metas','pagos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "solo_propios" on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
