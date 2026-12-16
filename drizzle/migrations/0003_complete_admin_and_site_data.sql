create table public.admin_invites (
  email text primary key,
  created_at timestamptz not null default now()
);
revoke all on public.admin_invites from public, anon, authenticated;
grant all on public.admin_invites to service_role;
alter table public.admin_invites enable row level security;
insert into public.admin_invites (email) values ('csonrodrigo@gmail.com');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  company text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (full_name, company) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "admin profiles" on public.profiles for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create or replace function public.handle_new_sparx_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), nullif(coalesce(new.raw_user_meta_data ->> 'full_name', ''), ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (
    new.id,
    case when exists (select 1 from public.admin_invites where lower(email) = lower(coalesce(new.email, ''))) then 'admin'::public.app_role else 'client'::public.app_role end
  )
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_sparx_user() from public, anon, authenticated;
grant execute on function public.handle_new_sparx_user() to service_role;
create trigger on_auth_user_created_sparx after insert on auth.users for each row execute function public.handle_new_sparx_user();

insert into public.profiles (id, email)
select id, coalesce(email, '') from auth.users
on conflict (id) do nothing;
insert into public.user_roles (user_id, role)
select u.id, case when i.email is not null then 'admin'::public.app_role else 'client'::public.app_role end
from auth.users u
left join public.admin_invites i on lower(i.email) = lower(coalesce(u.email, ''))
on conflict (user_id, role) do nothing;

create table public.site_content (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "public site content" on public.site_content for select to anon, authenticated using (true);
create policy "admin site content" on public.site_content for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
insert into public.site_content (key) values
  ('contact_email'), ('contact_phone'), ('factory_address'), ('map_url'),
  ('linkedin_url'), ('instagram_url'), ('facebook_url');

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now()
);
create unique index newsletter_subscribers_email_lower_key on public.newsletter_subscribers (lower(email));
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
alter table public.newsletter_subscribers enable row level security;
create policy "newsletter subscribe" on public.newsletter_subscribers for insert to anon, authenticated with check (char_length(email) between 3 and 320 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');
create policy "admin newsletter read" on public.newsletter_subscribers for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin newsletter delete" on public.newsletter_subscribers for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

alter table public.orders add constraint orders_progress_range check (progress between 0 and 100) not valid;
alter table public.invoices add constraint invoices_amounts_valid check (amount >= 0 and amount_paid >= 0) not valid;