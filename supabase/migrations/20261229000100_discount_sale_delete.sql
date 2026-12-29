-- A discount for one product, one sale for the shop, and deleting a product for good.
-- Run it once, after the two files before it. It works completely or not at all:
-- an error leaves the database as it was. The way back is in supabase/README.md.
begin;

-- The discount of a product --------------------------------------------------

-- The price itself never changes, so the old price is back when the discount goes.
alter table public.products
  add column discount_percent integer
  constraint discount_from_1_to_90 check (discount_percent between 1 and 90);

-- Visitors may already read every column of the products they see.
grant insert (discount_percent) on public.products to authenticated;
grant update (discount_percent) on public.products to authenticated;

-- The sale -------------------------------------------------------------------

create table public.sale (
  -- Only "true" is possible, so there is never more than one row.
  id boolean primary key default true check (id),
  name text not null check (btrim(name) <> '' and char_length(name) <= 40),
  percent integer not null check (percent between 1 and 90),
  departments text[] not null check (
    cardinality(departments) > 0
    and departments <@ array['couture', 'jewellery', 'accessories']
  ),
  starts_at timestamptz not null default now(),
  -- The first moment without the sale. Empty when an admin will end it.
  ends_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint sale_ends_after_its_start check (ends_at > starts_at)
);

create trigger sale_updated_at before update on public.sale
  for each row execute function private.set_updated_at();

revoke all on public.sale from anon, authenticated;

grant select on public.sale to anon, authenticated;
grant insert (name, percent, departments, starts_at, ends_at) on public.sale to authenticated;
grant update (name, percent, departments, starts_at, ends_at) on public.sale to authenticated;
grant delete on public.sale to authenticated;

alter table public.sale enable row level security;

-- A planned sale stays a secret until it starts.
create policy "Visitors read a running sale" on public.sale
  for select to anon
  using (starts_at <= now() and (ends_at is null or ends_at > now()));

create policy "Users read a running sale, admins read every sale" on public.sale
  for select to authenticated
  using ((starts_at <= now() and (ends_at is null or ends_at > now())) or (select private.is_admin()));

create policy "Admins add the sale" on public.sale
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins change the sale" on public.sale
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins end the sale" on public.sale
  for delete to authenticated
  using ((select private.is_admin()));

-- Starts a sale, or changes the one that is there. Without a start it begins now, by the
-- clock of the database, so a wrong clock in the computer of the admin does no harm.
-- It runs with the rights of the caller, so the policies above still decide.
create function public.save_sale(
  sale_name text,
  sale_percent integer,
  sale_departments text[],
  sale_starts_at timestamptz,
  sale_ends_at timestamptz
)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.sale (name, percent, departments, starts_at, ends_at)
  values (sale_name, sale_percent, sale_departments, coalesce(sale_starts_at, now()), sale_ends_at)
  on conflict (id)
  do update set
    name = excluded.name,
    percent = excluded.percent,
    departments = excluded.departments,
    starts_at = excluded.starts_at,
    ends_at = excluded.ends_at;
$$;

revoke execute on function public.save_sale(text, integer, text[], timestamptz, timestamptz) from public, anon;
grant execute on function public.save_sale(text, integer, text[], timestamptz, timestamptz) to authenticated;

-- Deleting a product for good ------------------------------------------------

-- Only a hidden product: a product that customers can see is never deleted by one wrong click.
grant delete on public.products to authenticated;

create policy "Admins delete hidden products" on public.products
  for delete to authenticated
  using (hidden and (select private.is_admin()));

-- The same rule as before. New is only the end of it: the stock goes together with its product.
alter table public.stock
  drop constraint size_fits_department,
  add constraint size_fits_department foreign key (product_id, sizing) references public.products (id, sizing)
    on delete cascade;

-- Tells the web API about the new column, table and function.
notify pgrst, 'reload schema';

commit;
