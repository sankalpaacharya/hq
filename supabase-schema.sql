-- Run this in your Supabase SQL editor to create the components table

create table if not exists components (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS (optional, disable for simplicity during dev)
-- alter table components enable row level security;
-- create policy "Allow all" on components for all using (true) with check (true);
