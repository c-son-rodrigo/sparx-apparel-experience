create type public.app_role as enum ('admin','client');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.products (id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, category text not null, description text not null default '', sizes text[] not null default '{}', colours text[] not null default '{}', images text[] not null default '{}', active boolean not null default true, sort_order int not null default 0, created_at timestamptz not null default now());
grant select on public.products to anon, authenticated; grant insert, update, delete on public.products to authenticated; grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read active" on public.products for select to anon, authenticated using (active);
create policy "admin read all" on public.products for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.quote_requests (id uuid primary key default gen_random_uuid(), full_name text not null, company text, email text not null, phone text, country text, product_category text, quantity text, services text[] not null default '{}', description text, delivery_date date, attachment_path text, status text not null default 'new', created_at timestamptz not null default now());
grant insert on public.quote_requests to anon, authenticated; grant select, update, delete on public.quote_requests to authenticated; grant all on public.quote_requests to service_role;
alter table public.quote_requests enable row level security;
create policy "anyone submit" on public.quote_requests for insert to anon, authenticated with check (status = 'new');
create policy "admin manage" on public.quote_requests for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.contact_messages (id uuid primary key default gen_random_uuid(), name text not null, email text not null, subject text, message text not null, created_at timestamptz not null default now());
grant insert on public.contact_messages to anon, authenticated; grant select, delete on public.contact_messages to authenticated; grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "anyone send" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "admin read" on public.contact_messages for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.contact_messages for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.orders (id uuid primary key default gen_random_uuid(), client_id uuid not null, reference text not null, title text not null, status text not null default 'confirmed', progress int not null default 0, created_at timestamptz not null default now());
create table public.invoices (id uuid primary key default gen_random_uuid(), client_id uuid not null, order_id uuid references public.orders(id) on delete set null, number text not null unique, amount numeric(12,2) not null, amount_paid numeric(12,2) not null default 0, currency text not null default 'LKR', status text not null default 'unpaid', due_date date, created_at timestamptz not null default now());
create table public.payments (id uuid primary key default gen_random_uuid(), client_id uuid not null, invoice_id uuid references public.invoices(id) on delete set null, provider text not null, amount numeric(12,2) not null, currency text not null, status text not null default 'pending', transaction_ref text, created_at timestamptz not null default now());
grant select, insert, update, delete on public.orders, public.invoices, public.payments to authenticated; grant all on public.orders, public.invoices, public.payments to service_role;
alter table public.orders enable row level security; alter table public.invoices enable row level security; alter table public.payments enable row level security;
create policy "client read" on public.orders for select to authenticated using (client_id = auth.uid());
create policy "admin all" on public.orders for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "client read" on public.invoices for select to authenticated using (client_id = auth.uid());
create policy "admin all" on public.invoices for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "client read" on public.payments for select to authenticated using (client_id = auth.uid());
create policy "admin all" on public.payments for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.products (slug,name,category,description,sizes,colours,images,sort_order) values
('classic-crew-tee','Classic Crew T-Shirt','T-shirts','Combed cotton jersey tee with a clean, durable finish.','{XS,S,M,L,XL,XXL}','{White,Navy,Black,Heather Grey}','{https://images.unsplash.com/photo-1521572163474-6864f9cf17ab,https://images.unsplash.com/photo-1583743814966-8936f5b7be1a}',1),
('pique-polo','Piqué Polo Shirt','Polo shirts','Breathable piqué knit with a structured collar and placket.','{S,M,L,XL,XXL}','{White,Navy,Red}','{https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99,https://images.unsplash.com/photo-1625910513413-5fc4e5e40687}',2),
('heavyweight-hoodie','Heavyweight Hoodie','Hoodies','Brushed fleece interior, double-lined hood and rib trims.','{S,M,L,XL,XXL}','{Black,Grey,Navy}','{https://images.unsplash.com/photo-1556821840-3a63f95609a7,https://images.unsplash.com/photo-1620799140408-edc6dcb6d633}',3),
('crew-sweatshirt','Crew Sweatshirt','Sweatshirts','Loopback cotton crew with a relaxed, modern fit.','{S,M,L,XL}','{Oatmeal,Navy,Forest}','{https://images.unsplash.com/photo-1578587018452-892bacefd3f2,https://images.unsplash.com/photo-1572495641004-28421ae52e52}',4),
('performance-tee','Performance Training Tee','Sportswear','Moisture-wicking technical knit for active use.','{S,M,L,XL}','{Black,Red,White}','{https://images.unsplash.com/photo-1517836357463-d25dfeac3438,https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b}',5),
('custom-program','Custom Apparel Program','Custom Apparel','Developed to your specification: fabric, fit, trims and branding.','{Custom}','{Custom}','{https://images.unsplash.com/photo-1558171813-4c088753af8f,https://images.unsplash.com/photo-1490481651871-ab68de25d43d}',6);

create policy "anyone upload quote files" on storage.objects for insert to anon, authenticated with check (bucket_id = 'quote-files');
create policy "admin read quote files" on storage.objects for select to authenticated using (bucket_id = 'quote-files' and public.has_role(auth.uid(),'admin'));