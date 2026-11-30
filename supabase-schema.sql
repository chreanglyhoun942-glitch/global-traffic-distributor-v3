-- Run this in Supabase SQL Editor.
-- Access to these tables is server-only; do not grant anon/authenticated access.
create table if not exists public.gtd_campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  title text not null,
  article_url text not null,
  description text default '',
  image_url text default '',
  hashtags text default '',
  countries text[] not null default '{}',
  platforms text[] not null default '{}',
  status text not null default 'draft'
    check (status in ('draft','scheduled','publishing','published','partial','failed')),
  scheduled_at timestamptz,
  results jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.gtd_connections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  platform text not null check (platform in ('facebook','pinterest','reddit','linkedin')),
  account_label text default '',
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, platform)
);
create index if not exists gtd_campaigns_due_idx
  on public.gtd_campaigns(status, scheduled_at);
create index if not exists gtd_campaigns_owner_idx
  on public.gtd_campaigns(owner_id, created_at desc);
alter table public.gtd_campaigns enable row level security;
alter table public.gtd_connections enable row level security;
revoke all on public.gtd_campaigns from anon, authenticated;
revoke all on public.gtd_connections from anon, authenticated;
-- Server functions use the service-role key after verifying the Supabase user JWT.
