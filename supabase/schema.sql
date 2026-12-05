-- ============================================================================
-- Lead Management System — Supabase PostgreSQL Schema
-- Run this script in the Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- Enable trigram extension for fast case-insensitive ILIKE search
create extension if not exists pg_trgm;

-- 1. Enum for lead status
do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'lead_status' and n.nspname = 'public'
  ) then
    create type public.lead_status as enum (
      'New',
      'Contacted',
      'Follow-up',
      'Converted',
      'Lost'
    );
  end if;
end
$$;

-- 2. Leads table
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  contact_number text not null,
  company_name text,
  lead_source text,
  status public.lead_status not null default 'New',
  follow_up_date date,
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Indexes
create index if not exists idx_leads_user_created_at
  on public.leads (user_id, created_at desc);

create index if not exists idx_leads_user_status
  on public.leads (user_id, status);

-- Search-friendly trigram indexes for ILIKE across name, email, and contact_number
create index if not exists idx_leads_full_name_trgm
  on public.leads using gin (full_name gin_trgm_ops);

create index if not exists idx_leads_email_trgm
  on public.leads using gin (email gin_trgm_ops);

create index if not exists idx_leads_contact_number_trgm
  on public.leads using gin (contact_number gin_trgm_ops);

-- 4. Auto-update updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_leads_set_updated_at on public.leads;

create trigger trg_leads_set_updated_at
  before update on public.leads
  for each row
  execute function public.set_updated_at();

-- 5. Row Level Security (RLS)
alter table public.leads enable row level security;

drop policy if exists "Users can view their own leads" on public.leads;
create policy "Users can view their own leads"
  on public.leads
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own leads" on public.leads;
create policy "Users can insert their own leads"
  on public.leads
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own leads" on public.leads;
create policy "Users can update their own leads"
  on public.leads
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own leads" on public.leads;
create policy "Users can delete their own leads"
  on public.leads
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- OPTIONAL SEED DATA (for local testing only)
-- Replace '00000000-0000-0000-0000-000000000000' with an existing auth.users id
-- before uncommenting and running.
-- ============================================================================
/*
insert into public.leads (
  user_id, full_name, email, contact_number, company_name, lead_source, status, follow_up_date, remarks
) values
  ('00000000-0000-0000-0000-000000000000', 'Aarav Sharma', 'aarav@acme.example', '+91 9876543210', 'Acme Corp', 'Website', 'New', current_date + 2, 'Requested product demo.'),
  ('00000000-0000-0000-0000-000000000000', 'Maya Patel', 'maya@brightlabs.example', '+91 9823456789', 'Bright Labs', 'LinkedIn', 'Contacted', current_date + 4, 'Intro call completed.'),
  ('00000000-0000-0000-0000-000000000000', 'Liam Johnson', 'liam@northstar.example', '+1 4155550192', 'Northstar Inc', 'Referral', 'Follow-up', current_date + 1, 'Send revised pricing sheet.'),
  ('00000000-0000-0000-0000-000000000000', 'Sofia Chen', 'sofia@vanguard.example', '+1 6505550148', 'Vanguard Co', 'Event', 'Converted', null, 'Signed annual subscription.'),
  ('00000000-0000-0000-0000-000000000000', 'Noah Williams', 'noah@horizon.example', '+44 7700900123', 'Horizon Ltd', 'Cold Call', 'Lost', null, 'Chose internal spreadsheet workflow.');
*/
