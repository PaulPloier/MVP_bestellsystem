create table if not exists public.menu_items (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  available_today boolean not null default false,
  category text
);

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default timezone('utc', now()),
  customer_name text not null,
  pickup_time text not null,
  status text not null default 'new',
  comment text,
  items jsonb not null default '[]'::jsonb,
  constraint orders_customer_name_check check (char_length(trim(customer_name)) > 0),
  constraint orders_pickup_time_check check (pickup_time in ('12:00', '12:30', '13:00')),
  constraint orders_status_check check (status in ('new', 'preparing', 'ready', 'picked_up'))
);

create index if not exists menu_items_available_today_idx
  on public.menu_items (available_today);

create index if not exists orders_created_at_idx
  on public.orders (created_at);

create index if not exists orders_pickup_time_idx
  on public.orders (pickup_time);

alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

grant usage on schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant select on public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_items to authenticated;
grant insert on public.orders to anon, authenticated;
grant select, update on public.orders to authenticated;

drop policy if exists "menu_items_public_select" on public.menu_items;
create policy "menu_items_public_select"
  on public.menu_items
  for select
  to anon, authenticated
  using (true);

drop policy if exists "menu_items_authenticated_insert" on public.menu_items;
create policy "menu_items_authenticated_insert"
  on public.menu_items
  for insert
  to authenticated
  with check (true);

drop policy if exists "menu_items_authenticated_update" on public.menu_items;
create policy "menu_items_authenticated_update"
  on public.menu_items
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "menu_items_authenticated_delete" on public.menu_items;
create policy "menu_items_authenticated_delete"
  on public.menu_items
  for delete
  to authenticated
  using (true);

drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    char_length(trim(customer_name)) > 0
    and
    status = 'new'
    and case
      when jsonb_typeof(items) = 'array' then jsonb_array_length(items) > 0
      else false
    end
  );

drop policy if exists "orders_authenticated_select" on public.orders;
create policy "orders_authenticated_select"
  on public.orders
  for select
  to authenticated
  using (true);

drop policy if exists "orders_authenticated_update" on public.orders;
create policy "orders_authenticated_update"
  on public.orders
  for update
  to authenticated
  using (true)
  with check (
    status in ('new', 'preparing', 'ready', 'picked_up')
  );

create or replace function public.create_public_order(
  p_customer_name text,
  p_pickup_time text,
  p_comment text,
  p_items jsonb
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_order_id bigint;
begin
  if nullif(trim(coalesce(p_customer_name, '')), '') is null then
    raise exception 'customer_name_required';
  end if;

  if case
    when jsonb_typeof(p_items) = 'array' then jsonb_array_length(p_items) = 0
    else true
  end then
    raise exception 'order_items_required';
  end if;

  insert into public.orders (
    customer_name,
    pickup_time,
    status,
    comment,
    items
  )
  values (
    trim(p_customer_name),
    p_pickup_time,
    'new',
    nullif(trim(coalesce(p_comment, '')), ''),
    p_items
  )
  returning id into new_order_id;

  return new_order_id;
end;
$$;

grant execute on function public.create_public_order(text, text, text, jsonb)
  to anon, authenticated;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null;
end $$;
