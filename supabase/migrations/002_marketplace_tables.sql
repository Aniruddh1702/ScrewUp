-- LineUp Marketplace Relational Tables (Wishlists, Buyer Requests, Orders)
-- Run after 001_profiles.sql in Supabase SQL Editor.

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  part_code text not null,
  product_name text not null,
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

alter table public.wishlists enable row level security;

create policy "Users can view own wishlist"
  on public.wishlists for select using (auth.uid() = user_id);

create policy "Users can insert own wishlist"
  on public.wishlists for insert with check (auth.uid() = user_id);

create policy "Users can delete own wishlist"
  on public.wishlists for delete using (auth.uid() = user_id);

create table if not exists public.buyer_requests (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete cascade,
  query text not null,
  quantity integer not null default 1,
  status text not null default 'open' check (status in ('open', 'quoted', 'fulfilled', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.buyer_requests enable row level security;

create policy "Users can view own buyer requests"
  on public.buyer_requests for select using (auth.uid() = buyer_id);

create policy "Users can create own buyer requests"
  on public.buyer_requests for insert with check (auth.uid() = buyer_id);

create policy "Users can update own buyer requests"
  on public.buyer_requests for update using (auth.uid() = buyer_id);
