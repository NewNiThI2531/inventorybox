-- InventoryBox production schema.
-- Run this in Supabase SQL Editor or with the Supabase CLI before using production mode.

create table if not exists public.items (
  id text primary key,
  name text not null,
  category text not null,
  quantity numeric not null default 1,
  unit text not null default 'piece',
  units_per_pack numeric,
  pack_unit text,
  size_value numeric,
  size_unit text,
  price numeric,
  paid_price numeric,
  price_note text,
  rating int4 check (rating is null or (rating >= 1 and rating <= 5)),
  status text not null default 'available',
  barcode text,
  image_url text,
  image_file_id text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.running_records (
  id text primary key,
  title text not null,
  date date not null,
  run_type text not null,
  distance_km numeric not null,
  duration_minutes numeric not null,
  zone text,
  route text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notes (
  id text primary key,
  title text not null,
  content text,
  category text not null default 'general',
  priority text not null default 'normal',
  due_date date,
  due_time time,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id text primary key,
  title text not null,
  amount numeric not null,
  category text not null,
  payment_method text not null default 'cash',
  merchant text,
  date date not null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bills (
  id text primary key,
  name text not null,
  amount numeric not null,
  category text not null,
  due_date date not null,
  status text not null default 'unpaid',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id text primary key,
  title text not null,
  date date not null,
  workout_type text not null,
  duration_minutes numeric not null,
  status text not null default 'planned',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_items_updated_at on public.items;
create trigger set_items_updated_at
before update on public.items
for each row execute function public.set_updated_at();

drop trigger if exists set_running_records_updated_at on public.running_records;
create trigger set_running_records_updated_at
before update on public.running_records
for each row execute function public.set_updated_at();

drop trigger if exists set_notes_updated_at on public.notes;
create trigger set_notes_updated_at
before update on public.notes
for each row execute function public.set_updated_at();

drop trigger if exists set_expenses_updated_at on public.expenses;
create trigger set_expenses_updated_at
before update on public.expenses
for each row execute function public.set_updated_at();

drop trigger if exists set_bills_updated_at on public.bills;
create trigger set_bills_updated_at
before update on public.bills
for each row execute function public.set_updated_at();

drop trigger if exists set_workouts_updated_at on public.workouts;
create trigger set_workouts_updated_at
before update on public.workouts
for each row execute function public.set_updated_at();
