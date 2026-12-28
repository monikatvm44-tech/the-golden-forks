-- =============================================================================
-- The Golden Fork — Migration 001: Database Schema
-- Tables: admin_users, menu_items, reservations, contact_messages
-- Run this FIRST in Supabase Dashboard -> SQL Editor
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Shared updated_at trigger helper
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'menu_category') then
    create type public.menu_category as enum (
      'Starters',
      'Main Course',
      'Desserts',
      'Beverages'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'reservation_status') then
    create type public.reservation_status as enum (
      'pending',
      'confirmed',
      'seated',
      'completed',
      'cancelled'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'contact_status') then
    create type public.contact_status as enum (
      'unread',
      'read',
      'replied',
      'archived'
    );
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 1. admin_users
-- Authorized staff accounts linked to auth.users.
-- Public signups cannot insert into this table; provision manually in Dashboard.
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null check (char_length(trim(display_name)) between 2 and 120),
  role text not null default 'admin' check (role in ('owner', 'admin', 'staff')),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. menu_items
-- Mirrors src/types/index.ts MenuItem + dynamic management columns.
-- -----------------------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null check (char_length(trim(description)) between 2 and 300),
  price integer not null check (price > 0 and price <= 100000),
  category public.menu_category not null,
  is_veg boolean not null default true,
  image_url text,
  image_path text,
  is_featured boolean not null default false,
  is_chef_special boolean not null default false,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_items_category_sort
  on public.menu_items (category, sort_order)
  where is_available = true;

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. reservations
-- Matches ReservationForm.tsx fields with server-generated reference_code.
-- -----------------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone text not null check (char_length(regexp_replace(phone, '\D', '', 'g')) between 10 and 15),
  reservation_date date not null,
  reservation_time text not null,
  guest_count smallint not null check (guest_count between 1 and 20),
  guests_label text not null,
  special_requests text not null default '',
  status public.reservation_status not null default 'pending',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reservations_date_time_status
  on public.reservations (reservation_date, reservation_time, status);

create index if not exists idx_reservations_created_at
  on public.reservations (created_at desc);

drop trigger if exists trg_reservations_updated_at on public.reservations;
create trigger trg_reservations_updated_at
  before update on public.reservations
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. contact_messages
-- Matches Contact.tsx (optional name & email, required message >= 10 chars).
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text check (name is null or char_length(trim(name)) between 2 and 120),
  email text check (email is null or email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  message text not null check (char_length(trim(message)) between 10 and 3000),
  status public.contact_status not null default 'unread',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_status_created
  on public.contact_messages (status, created_at desc);

drop trigger if exists trg_contact_messages_updated_at on public.contact_messages;
create trigger trg_contact_messages_updated_at
  before update on public.contact_messages
  for each row execute function public.handle_updated_at();
