
-- =============================================================================
-- The Golden Fork — Migration 004
-- Non-Destructive Existing Schema Reconciliation
--
-- PURPOSE:
-- Prepare existing tables for the application.
--
-- This migration:
-- 1. Preserves existing tables and rows.
-- 2. Adds only missing columns.
-- 3. Creates required indexes.
-- 4. Adds the five reservation statuses.
-- 5. Creates updated_at triggers.
-- 6. Creates admin_users if it does not exist.
--
-- RPC, RLS and Storage are handled separately by Migration 002.
-- Menu seed data is handled separately by Migration 003.
-- =============================================================================


-- =============================================================================
-- 1. UPDATED TIMESTAMP HELPER
-- =============================================================================

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- =============================================================================
-- 2. ADMIN USERS TABLE
-- =============================================================================

create table if not exists public.admin_users (
  user_id uuid primary key
    references auth.users(id) on delete cascade,

  email text not null unique,

  display_name text not null
    check (
      char_length(trim(display_name)) between 2 and 120
    ),

  role text not null default 'admin'
    check (
      role in ('owner', 'admin', 'staff')
    ),

  created_at timestamptz not null default now()
);


-- =============================================================================
-- 3. MENU ITEMS: ADD MISSING COLUMNS
-- =============================================================================

alter table public.menu_items
  add column if not exists slug text,
  add column if not exists is_veg boolean not null default true,
  add column if not exists image_path text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists is_chef_special boolean not null default false,
  add column if not exists sort_order integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();


-- Unique slug index.
-- Allows multiple NULL values but prevents duplicate non-NULL slugs.

create unique index if not exists idx_menu_items_slug_unique
  on public.menu_items (slug)
  where slug is not null;


-- Category and sorting index.

create index if not exists idx_menu_items_category_sort
  on public.menu_items (category, sort_order)
  where is_available = true;


-- Updated timestamp trigger.

drop trigger if exists trg_menu_items_updated_at
  on public.menu_items;

create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row
  execute function public.handle_updated_at();


-- =============================================================================
-- 4. RESERVATIONS: ADD MISSING COLUMNS
-- =============================================================================

alter table public.reservations
  add column if not exists reference_code text,
  add column if not exists admin_notes text not null default '',
  add column if not exists updated_at timestamptz not null default now();


-- =============================================================================
-- 5. RESERVATION STATUS CONSTRAINT
-- =============================================================================

-- Supported statuses:
-- pending
-- confirmed
-- seated
-- completed
-- cancelled

alter table public.reservations
  drop constraint if exists reservations_status_check;

alter table public.reservations
  add constraint reservations_status_check
  check (
    status in (
      'pending',
      'confirmed',
      'seated',
      'completed',
      'cancelled'
    )
  );


-- Unique reference code index.

create unique index if not exists
  idx_reservations_reference_code_unique
  on public.reservations (reference_code)
  where reference_code is not null;


-- Reservation date, time and status index.

create index if not exists
  idx_reservations_date_time_status
  on public.reservations (
    reservation_date,
    reservation_time,
    status
  );


-- Reservation creation date index.

create index if not exists idx_reservations_created_at
  on public.reservations (created_at desc);


-- Updated timestamp trigger.

drop trigger if exists trg_reservations_updated_at
  on public.reservations;

create trigger trg_reservations_updated_at
  before update on public.reservations
  for each row
  execute function public.handle_updated_at();


-- =============================================================================
-- 6. CONTACT MESSAGES: ADD MISSING COLUMNS
-- =============================================================================

alter table public.contact_messages
  add column if not exists status text not null default 'unread',
  add column if not exists admin_notes text not null default '',
  add column if not exists updated_at timestamptz not null default now();


-- =============================================================================
-- 7. CONTACT MESSAGE STATUS CONSTRAINT
-- =============================================================================

do $$
begin

  if not exists (
    select 1
    from pg_constraint
    where conname = 'chk_contact_messages_status'
      and conrelid = 'public.contact_messages'::regclass
  ) then

    alter table public.contact_messages
      add constraint chk_contact_messages_status
      check (
        status in (
          'unread',
          'read',
          'replied',
          'archived'
        )
      );

  end if;

end;
$$;


-- Contact message status and creation date index.

create index if not exists
  idx_contact_messages_status_created
  on public.contact_messages (
    status,
    created_at desc
  );


-- Updated timestamp trigger.

drop trigger if exists trg_contact_messages_updated_at
  on public.contact_messages;

create trigger trg_contact_messages_updated_at
  before update on public.contact_messages
  for each row
  execute function public.handle_updated_at();


-- =============================================================================
-- 8. MIGRATION COMPLETION
-- =============================================================================

-- Migration 004 creates the schema required by:
--
-- Migration 002:
--   is_admin()
--   create_reservation()
--   get_slot_availability()
--   RLS policies
--   Storage policies
--
-- Migration 003:
--   Initial 16 menu items
--
-- No existing rows are intentionally deleted or overwritten.
-- No existing columns are renamed or dropped.
--
-- =============================================================================
-- END OF MIGRATION 004
-- =============================================================================
