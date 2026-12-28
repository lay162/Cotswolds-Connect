-- Phase 1 platform extension — REVIEW ONLY
-- Apply after geography migrations, on a NEW Supabase project when approved.
-- Does not modify existing tables destructively.

-- ---------------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------------
create type public.service_request_status as enum (
  'new',
  'assigned',
  'contacted',
  'quoted',
  'won',
  'lost',
  'closed'
);

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  service_category_id uuid references public.categories (id),
  resident_user_id uuid references auth.users (id),
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  description text not null,
  shared_distribution boolean not null default true,
  consent_version text not null,
  status public.service_request_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lead_assignments (
  service_request_id uuid not null references public.service_requests (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  status public.service_request_status not null default 'new',
  assigned_at timestamptz not null default now(),
  primary key (service_request_id, business_id)
);

create index idx_service_requests_town on public.service_requests (town_id, status);
create index idx_lead_assignments_business on public.lead_assignments (business_id, status);

-- ---------------------------------------------------------------------------
-- Community
-- ---------------------------------------------------------------------------
create type public.content_moderation_status as enum (
  'draft',
  'pending',
  'approved',
  'rejected',
  'reported'
);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  author_id uuid not null references auth.users (id),
  category text not null,
  title text not null,
  body text not null,
  status public.content_moderation_status not null default 'pending',
  is_sample boolean not null default false,
  reaction_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts (id) on delete cascade,
  author_id uuid not null references auth.users (id),
  body text not null,
  status public.content_moderation_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.post_reactions (
  post_id uuid not null references public.community_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id),
  kind text not null default 'like',
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind)
);

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id),
  entity_type text not null,
  entity_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewed', 'actioned', 'dismissed')),
  created_at timestamptz not null default now()
);

-- Interest groups & polls
create table public.interest_groups (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  slug text not null,
  name text not null,
  description text,
  created_by uuid not null references auth.users (id),
  unique (region_id, slug)
);

create table public.interest_group_members (
  group_id uuid not null references public.interest_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id),
  role text not null default 'member' check (role in ('member', 'moderator', 'owner')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table public.polls (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  author_id uuid not null references auth.users (id),
  question text not null,
  closes_at timestamptz,
  status public.content_moderation_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls (id) on delete cascade,
  label text not null,
  sort_order int not null default 0
);

create table public.poll_votes (
  poll_id uuid not null references public.polls (id) on delete cascade,
  option_id uuid not null references public.poll_options (id) on delete cascade,
  user_id uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Editorial & listings (shared moderation pattern)
-- ---------------------------------------------------------------------------
create table public.news_articles (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  slug text not null,
  title text not null,
  excerpt text,
  body text not null,
  author_id uuid references auth.users (id),
  status public.content_moderation_status not null default 'pending',
  is_sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (region_id, slug)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  business_id uuid references public.businesses (id),
  slug text not null,
  title text not null,
  description text not null,
  venue text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  status public.content_moderation_status not null default 'pending',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (region_id, slug)
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  business_id uuid references public.businesses (id),
  slug text not null,
  title text not null,
  description text not null,
  expires_at timestamptz,
  status public.content_moderation_status not null default 'pending',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (region_id, slug)
);

create table public.job_listings (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  business_id uuid references public.businesses (id),
  slug text not null,
  title text not null,
  description text not null,
  status public.content_moderation_status not null default 'pending',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (region_id, slug)
);

create table public.property_listings (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  town_id uuid references public.towns (id),
  slug text not null,
  title text not null,
  listing_kind text not null check (listing_kind in ('sale', 'rent')),
  price_label text,
  description text,
  status public.content_moderation_status not null default 'pending',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (region_id, slug)
);

-- ---------------------------------------------------------------------------
-- Reviews & messaging
-- ---------------------------------------------------------------------------
create table public.business_reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  author_id uuid not null references auth.users (id),
  rating int not null check (rating between 1 and 5),
  body text,
  status public.content_moderation_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (business_id, author_id)
);

create table public.review_responses (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.business_reviews (id) on delete cascade,
  responder_id uuid not null references auth.users (id),
  body text not null,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  created_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id),
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id),
  body text not null,
  created_at timestamptz not null default now()
);

create index idx_messages_conversation on public.messages (conversation_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Notifications & commercial
-- ---------------------------------------------------------------------------
create table public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email_leads boolean not null default true,
  email_community boolean not null default false,
  email_marketing boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on public.notifications (user_id, created_at desc);

create table public.featured_placements (
  id uuid primary key default gen_random_uuid(),
  region_id uuid not null references public.regions (id),
  business_id uuid references public.businesses (id),
  placement_kind text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  approved_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table public.stripe_customers (
  business_id uuid primary key references public.businesses (id) on delete cascade,
  stripe_customer_id text unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Analytics, audit, safety
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users (id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  detail text,
  created_at timestamptz not null default now()
);

create index idx_audit_log_created on public.audit_log (created_at desc);

create table public.spam_signals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id),
  ip_hash text,
  signal text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS enable (policies applied in follow-up migration or same file tail)
-- ---------------------------------------------------------------------------
alter table public.service_requests enable row level security;
alter table public.lead_assignments enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.business_reviews enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- Public read approved community posts
create policy "community_posts_public_read" on public.community_posts
  for select using (status = 'approved');

-- Authors read own posts
create policy "community_posts_author_read" on public.community_posts
  for select using (author_id = auth.uid());

-- Residents insert pending posts
create policy "community_posts_insert" on public.community_posts
  for insert with check (auth.uid() = author_id and status = 'pending');

-- Moderators moderate
create policy "community_posts_moderator" on public.community_posts
  for update using (public.has_role('moderator') or public.has_role('admin'));

-- Service requests: resident sees own; business sees assignments; staff all
create policy "service_requests_resident" on public.service_requests
  for select using (resident_user_id = auth.uid());

create policy "service_requests_insert" on public.service_requests
  for insert with check (auth.uid() = resident_user_id or resident_user_id is null);

-- (Additional policies for leads, messages, reviews — extend before production)