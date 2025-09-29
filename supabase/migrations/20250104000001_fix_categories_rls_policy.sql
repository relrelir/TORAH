-- Fix RLS policy for categories table
-- This migration fixes the data security policy (RLS) for the categories table

-- Enable row level security on the categories table
alter table public.categories enable row level security;

-- Drop any existing policy to prevent conflicts
drop policy if exists "Enable all access for authenticated users" on public.categories;

-- Create new policy that allows full access for authenticated users
create policy "Enable all access for authenticated users"
on public.categories
for all
to authenticated
using (true);