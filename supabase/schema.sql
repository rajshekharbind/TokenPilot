-- TokenPilot PostgreSQL Schema (Supabase)
-- Run this migration in the Supabase SQL Editor before deploying to production.

create extension if not exists "pgcrypto";

create table if not exists public.pricing_catalog (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  model_id text not null unique,
  input_price numeric(12, 6) not null,
  output_price numeric(12, 6) not null,
  cache_read_price numeric(12, 6) not null,
  cache_write_price numeric(12, 6) not null,
  batch_discount numeric(5, 4) not null default 0.5,
  source_url text not null,
  checked_at date not null
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  current_spend numeric(14, 2) not null,
  optimized_spend numeric(14, 2) not null,
  annual_savings numeric(14, 2) not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_public_id on public.reports (public_id);

create table if not exists public.workloads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  provider text not null,
  model text not null,
  requests bigint not null,
  input_tokens integer not null,
  output_tokens integer not null,
  task_type text not null,
  quality_tier text not null,
  cache_share numeric(5, 4) not null default 0,
  batch_share numeric(5, 4) not null default 0
);

create table if not exists public.optimization_results (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  workload_id uuid references public.workloads(id) on delete cascade,
  recommended_model text not null,
  downgrade_savings numeric(14, 2) not null default 0,
  caching_savings numeric(14, 2) not null default 0,
  batch_savings numeric(14, 2) not null default 0,
  routing_savings numeric(14, 2) not null default 0,
  meterline_savings numeric(14, 2) not null default 0
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  subscribe_price_alerts boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_report_id on public.leads (report_id);

-- Lock down tables so only the server-side SUPABASE_SERVICE_ROLE_KEY can read/write (protects leads PII)
alter table public.pricing_catalog enable row level security;
alter table public.reports enable row level security;
alter table public.workloads enable row level security;
alter table public.optimization_results enable row level security;
alter table public.leads enable row level security;

-- Grant explicit table & sequence permissions to service_role (required on new Supabase projects)
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- Refresh PostgREST schema cache so API routes immediately see new tables
notify pgrst, 'reload schema';
