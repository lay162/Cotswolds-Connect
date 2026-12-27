-- Cotswolds Connect — initial marketplace schema (Stage 2)
-- Apply in Supabase SQL editor or via CLI: supabase db push

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Geography
-- ---------------------------------------------------------------------------
create table public.regions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  country_code text not null default 'GB',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.towns (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id) on delete cascade,
  slug text not null,
  name text not null,
  seo_title text,
  seo_description text,
  latitude double precision,
  longitude double precision,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (region_id, slug)
);

create table public.launch_areas (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id) on delete cascade,
  slug text not null unique,
  name text not null,
  accepts_signups boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.launch_area_towns (
  launch_area_id uuid not null references public.launch_areas (id) on delete cascade,
  town_id uuid not null references public.towns (id) on delete cascade,
  primary key (launch_area_id, town_id)
);

-- ---------------------------------------------------------------------------
-- Taxonomy
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  parent_id uuid references public.categories (id) on delete set null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

create table public.interest_topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

-- ---------------------------------------------------------------------------
-- Profiles & roles (roles never self-granted)
-- ---------------------------------------------------------------------------
create type public.app_role as enum (
  'resident',
  'business_owner',
  'contributor',
  'moderator',
  'admin',
  'regional_admin'
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  home_town_id uuid references public.towns (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  region_id uuid references public.regions (id) on delete cascade,
  granted_by uuid references auth.users (id),
  granted_at timestamptz not null default now(),
  unique (user_id, role, region_id)
);

create or replace function public.prevent_self_role_grant()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role in ('admin', 'moderator', 'regional_admin') then
  if coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    = coalesce(new.user_id, '00000000-0000-0000-0000-000000000001'::uuid)
    and current_setting('role', true) is distinct from 'service_role' then
    raise exception 'cannot grant elevated roles to yourself';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_prevent_self_role_grant
before insert or update on public.user_roles
for each row execute function public.prevent_self_role_grant();

create or replace function public.has_role(check_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = check_role
  );
$$;

-- ---------------------------------------------------------------------------
-- Membership plans (prices nullable until validated)
-- ---------------------------------------------------------------------------
create table public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  price_monthly_pence int check (price_monthly_pence is null or price_monthly_pence >= 0),
  price_annual_pence int check (price_annual_pence is null or price_annual_pence >= 0),
  stripe_price_id_monthly text,
  stripe_price_id_annual text,
  features jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.founding_programmes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  max_members int not null default 50,
  promo_days int not null default 90,
  intro_plan_id uuid references public.membership_plans (id),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.founding_invites (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.founding_programmes (id) on delete cascade,
  email text not null,
  invite_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by uuid references auth.users (id),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Businesses
-- ---------------------------------------------------------------------------
create type public.business_status as enum (
  'draft',
  'pending',
  'approved',
  'rejected',
  'suspended'
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  primary_town_id uuid references public.towns (id),
  slug text not null,
  name text not null,
  description text,
  status public.business_status not null default 'draft',
  website_url text,
  phone text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (region_id, slug)
);

create table public.business_owners (
  business_id uuid not null references public.businesses (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  is_primary boolean not null default false,
  verified_at timestamptz,
  primary key (business_id, profile_id)
);

create table public.business_categories (
  business_id uuid not null references public.businesses (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (business_id, category_id)
);

create table public.business_town_coverage (
  business_id uuid not null references public.businesses (id) on delete cascade,
  town_id uuid not null references public.towns (id) on delete cascade,
  primary key (business_id, town_id)
);

create type public.membership_status as enum (
  'interest',
  'founding_pending',
  'founding_active',
  'trial',
  'active',
  'cancelled'
);

create table public.business_memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  plan_id uuid references public.membership_plans (id),
  status public.membership_status not null default 'interest',
  founding_programme_id uuid references public.founding_programmes (id),
  promotional_until timestamptz,
  stripe_subscription_id text,
  activated_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Acquisition funnels
-- ---------------------------------------------------------------------------
create table public.business_interest_submissions (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  town_id uuid references public.towns (id),
  category_id uuid references public.categories (id),
  message text,
  wants_founding boolean not null default false,
  launch_area_id uuid references public.launch_areas (id),
  created_at timestamptz not null default now()
);

create table public.business_callback_requests (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null,
  email text not null,
  phone text not null,
  preferred_times text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.founding_applications (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.founding_programmes (id),
  business_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  town_id uuid references public.towns (id),
  website text,
  pitch text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.resident_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  display_name text,
  town_id uuid references public.towns (id),
  interest_topic_ids uuid[] default '{}',
  newsletter_opt_in boolean not null default false,
  consent_version text not null,
  profile_id uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.newsletter_consents (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  opted_in boolean not null,
  consent_version text not null,
  lawful_basis text not null default 'consent',
  source text not null,
  resident_signup_id uuid references public.resident_signups (id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Admin / commercial
-- ---------------------------------------------------------------------------
create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  payload jsonb,
  created_at timestamptz not null default now()
);

create table public.featured_placements (
  id uuid primary key default gen_random_uuid(),
  slot_key text not null,
  entity_type text not null,
  entity_id uuid not null,
  region_id uuid references public.regions (id),
  town_id uuid references public.towns (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.business_profile_views (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  viewer_profile_id uuid references public.profiles (id)
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.regions enable row level security;
alter table public.towns enable row level security;
alter table public.launch_areas enable row level security;
alter table public.launch_area_towns enable row level security;

alter table public.founding_programmes enable row level security;
create policy "founding_programmes_public_read" on public.founding_programmes
  for select using (is_active = true);
alter table public.categories enable row level security;
alter table public.interest_topics enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.membership_plans enable row level security;
alter table public.businesses enable row level security;
alter table public.business_interest_submissions enable row level security;
alter table public.business_callback_requests enable row level security;
alter table public.founding_applications enable row level security;
alter table public.resident_signups enable row level security;
alter table public.newsletter_consents enable row level security;

create policy "regions_public_read" on public.regions
  for select using (is_active = true);

create policy "towns_public_read" on public.towns
  for select using (is_active = true);

create policy "launch_areas_public_read" on public.launch_areas
  for select using (true);

create policy "launch_area_towns_public_read" on public.launch_area_towns
  for select using (true);

create policy "categories_public_read" on public.categories
  for select using (is_active = true);

create policy "interest_topics_public_read" on public.interest_topics
  for select using (is_active = true);

create policy "membership_plans_public_read" on public.membership_plans
  for select using (is_active = true);

create policy "businesses_public_approved" on public.businesses
  for select using (status = 'approved');

create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "user_roles_select_own" on public.user_roles
  for select using (auth.uid() = user_id);

-- No insert/update/delete policies on user_roles for authenticated → service role only

create policy "business_interest_insert" on public.business_interest_submissions
  for insert with check (true);

create policy "callback_insert" on public.business_callback_requests
  for insert with check (true);

create policy "founding_apply_insert" on public.founding_applications
  for insert with check (true);

create policy "resident_signup_insert" on public.resident_signups
  for insert with check (true);

create policy "newsletter_consent_insert" on public.newsletter_consents
  for insert with check (true);

-- ---------------------------------------------------------------------------
-- Seed (pilot + taxonomy skeleton)
-- ---------------------------------------------------------------------------
insert into public.regions (slug, name) values ('cotswolds', 'The Cotswolds');

insert into public.towns (region_id, slug, name, seo_title, seo_description)
select r.id, v.slug, v.name, v.seo_title, v.seo_desc
from public.regions r
cross join (values
  ('bourton-on-the-water', 'Bourton-on-the-Water', 'Bourton-on-the-Water local businesses & community', 'Discover local businesses, events and services in Bourton-on-the-Water.'),
  ('stow-on-the-wold', 'Stow-on-the-Wold', 'Stow-on-the-Wold local businesses & community', 'Discover local businesses, events and services in Stow-on-the-Wold.'),
  ('moreton-in-marsh', 'Moreton-in-Marsh', 'Moreton-in-Marsh local businesses & community', 'Discover local businesses, events and services in Moreton-in-Marsh.'),
  ('cirencester', 'Cirencester', 'Cirencester local businesses & community', 'Discover local businesses, events and services in Cirencester.'),
  ('chipping-campden', 'Chipping Campden', 'Chipping Campden local businesses & community', 'Discover local businesses, events and services in Chipping Campden.')
) as v(slug, name, seo_title, seo_desc)
where r.slug = 'cotswolds';

insert into public.launch_areas (region_id, slug, name, accepts_signups)
select id, 'north-cotswolds', 'North Cotswolds pilot', true from public.regions where slug = 'cotswolds';

insert into public.launch_area_towns (launch_area_id, town_id)
select la.id, t.id
from public.launch_areas la
join public.towns t on t.slug in ('bourton-on-the-water', 'stow-on-the-wold', 'moreton-in-marsh')
where la.slug = 'north-cotswolds';

insert into public.membership_plans (code, name, description, sort_order, features) values
  ('free', 'Free', 'Basic listing and contact details', 1, '["Basic listing","Contact details","Limited profile"]'::jsonb),
  ('local', 'Local Business', 'Enhanced presence', 2, '["Enhanced profile","Website link","Photos","Offers"]'::jsonb),
  ('growth', 'Growth Partner', 'Growth toolkit', 3, '["Featured positioning","Promotions","Enquiry access","Analytics"]'::jsonb),
  ('premium', 'Premium Partner', 'Premium visibility', 4, '["Premium placement","Priority enquiries","Reporting","Enhanced promos"]'::jsonb);

insert into public.founding_programmes (slug, name, description, max_members, promo_days)
values ('founding-2026', 'Founding business programme', 'Introductory founding member cohort for the North Cotswolds pilot.', 50, 90);

insert into public.categories (slug, name, sort_order) values
  ('builders', 'Builders', 1),
  ('plumbers', 'Plumbers', 2),
  ('electricians', 'Electricians', 3),
  ('landscaping', 'Landscaping', 4),
  ('restaurants', 'Restaurants', 5),
  ('hair-beauty', 'Hair & Beauty', 6),
  ('professional-services', 'Professional services', 7);

insert into public.interest_topics (slug, label, sort_order) values
  ('local-news', 'Local news', 1),
  ('events', 'Events', 2),
  ('offers', 'Offers & deals', 3),
  ('community', 'Community', 4),
  ('home-services', 'Home services', 5);