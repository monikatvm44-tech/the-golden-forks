
-- =============================================================================
-- The Golden Fork — Migration 002
-- RPC Functions, RLS & Storage Policies
--
-- EXECUTION ORDER:
-- 1. Migration 004
-- 2. Migration 002 (this file)
-- 3. Migration 003
--
-- Requires Migration 004 to have created:
--   public.admin_users
--   reservations.reference_code
--
-- Existing reservation columns:
--   full_name, email, phone, reservation_date,
--   reservation_time, guests, special_request, status
--
-- Reservation statuses:
--   pending, confirmed, seated, completed, cancelled
-- =============================================================================


-- =============================================================================
-- 1. ADMIN CHECK FUNCTION
-- =============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;

grant execute on function public.is_admin()
to anon, authenticated;


-- =============================================================================
-- 2. CREATE RESERVATION RPC
-- =============================================================================

create or replace function public.create_reservation(
  p_full_name text,
  p_email text,
  p_phone text,
  p_reservation_date date,
  p_reservation_time text,
  p_guests integer,
  p_special_request text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_allowed_slots text[] := array[
    '11:30 AM',
    '12:30 PM',
    '1:30 PM',
    '2:30 PM',
    '6:00 PM',
    '6:30 PM',
    '7:00 PM',
    '7:30 PM',
    '8:00 PM',
    '8:30 PM',
    '9:00 PM',
    '9:30 PM',
    '10:00 PM'
  ];

  v_slot_time time without time zone;
  v_max_per_slot constant integer := 40;
  v_existing_guests integer := 0;

  v_clean_name text :=
    trim(coalesce(p_full_name, ''));

  v_clean_email text :=
    lower(trim(coalesce(p_email, '')));

  v_clean_phone text :=
    trim(coalesce(p_phone, ''));

  v_phone_digits text;
  v_reference_code text;

  v_row public.reservations%rowtype;

begin

  -- Validate name
  if char_length(v_clean_name) < 2
     or char_length(v_clean_name) > 120 then
    raise exception 'Please enter your full name.'
      using errcode = '22023';
  end if;


  -- Validate email
  if v_clean_email !~*
    '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then
    raise exception 'Please enter a valid email address.'
      using errcode = '22023';
  end if;


  -- Validate phone
  v_phone_digits :=
    regexp_replace(v_clean_phone, '[^0-9]', '', 'g');

  if char_length(v_phone_digits) < 10
     or char_length(v_phone_digits) > 15 then
    raise exception 'Please enter a valid phone number.'
      using errcode = '22023';
  end if;


  -- Validate date
  if p_reservation_date is null
     or p_reservation_date < current_date then
    raise exception 'Please choose today or a future date.'
      using errcode = '22023';
  end if;


  -- Validate selected time
  if p_reservation_time is null
     or not (p_reservation_time = any(v_allowed_slots)) then
    raise exception 'Selected time slot is not available.'
      using errcode = '22023';
  end if;


  -- Convert frontend time label to PostgreSQL TIME
  select slots.slot_time
  into v_slot_time
  from (
    values
      ('11:30 AM', time '11:30'),
      ('12:30 PM', time '12:30'),
      ('1:30 PM',  time '13:30'),
      ('2:30 PM',  time '14:30'),
      ('6:00 PM',  time '18:00'),
      ('6:30 PM',  time '18:30'),
      ('7:00 PM',  time '19:00'),
      ('7:30 PM',  time '19:30'),
      ('8:00 PM',  time '20:00'),
      ('8:30 PM',  time '20:30'),
      ('9:00 PM',  time '21:00'),
      ('9:30 PM',  time '21:30'),
      ('10:00 PM', time '22:00')
  ) as slots(slot_label, slot_time)
  where slots.slot_label = p_reservation_time;


  -- Validate guest count
  if p_guests is null
     or p_guests < 1
     or p_guests > 20 then
    raise exception 'Please select between 1 and 20 guests.'
      using errcode = '22023';
  end if;


  -- Lock the selected date and time to prevent
  -- simultaneous bookings from exceeding capacity.
  perform pg_advisory_xact_lock(
    hashtext(p_reservation_date::text),
    hashtext(v_slot_time::text)
  );


  -- Calculate existing bookings.
  -- NULL status is treated as pending.
  select coalesce(sum(guests), 0)::integer
  into v_existing_guests
  from public.reservations
  where reservation_date = p_reservation_date
    and reservation_time = v_slot_time
    and coalesce(status, 'pending') <> 'cancelled';


  -- Enforce maximum capacity
  if v_existing_guests + p_guests > v_max_per_slot then
    raise exception
      'That time slot is nearly full. Please choose another time.'
      using errcode = 'P0001';
  end if;


  -- Generate a unique reservation reference
  loop
    v_reference_code :=
      'TGF-' ||
      upper(
        substr(
          replace(gen_random_uuid()::text, '-', ''),
          1,
          6
        )
      );

    exit when not exists (
      select 1
      from public.reservations
      where reference_code = v_reference_code
    );
  end loop;


  -- Insert reservation using existing column names
  insert into public.reservations (
    reference_code,
    full_name,
    email,
    phone,
    reservation_date,
    reservation_time,
    guests,
    special_request,
    status
  )
  values (
    v_reference_code,
    v_clean_name,
    v_clean_email,
    v_clean_phone,
    p_reservation_date,
    v_slot_time,
    p_guests,
    coalesce(trim(p_special_request), ''),
    'pending'
  )
  returning * into v_row;


  -- Return booking summary without exposing guest PII
  return jsonb_build_object(
    'id', v_row.id,
    'referenceCode', v_row.reference_code,
    'date', v_row.reservation_date,
    'time', p_reservation_time,
    'guests', v_row.guests,
    'status', v_row.status
  );

end;
$$;


revoke all on function public.create_reservation(
  text, text, text, date, text, integer, text
) from public;

grant execute on function public.create_reservation(
  text, text, text, date, text, integer, text
) to anon, authenticated;


-- =============================================================================
-- 3. GET SLOT AVAILABILITY RPC
-- =============================================================================

create or replace function public.get_slot_availability(
  p_date date
)
returns table (
  reservation_time text,
  booked_guests integer,
  remaining_seats integer,
  is_full boolean
)
language sql
stable
security definer
set search_path = public
as $$

  with slots as (
    select *
    from (
      values
        ('11:30 AM', time '11:30'),
        ('12:30 PM', time '12:30'),
        ('1:30 PM',  time '13:30'),
        ('2:30 PM',  time '14:30'),
        ('6:00 PM',  time '18:00'),
        ('6:30 PM',  time '18:30'),
        ('7:00 PM',  time '19:00'),
        ('7:30 PM',  time '19:30'),
        ('8:00 PM',  time '20:00'),
        ('8:30 PM',  time '20:30'),
        ('9:00 PM',  time '21:00'),
        ('9:30 PM',  time '21:30'),
        ('10:00 PM', time '22:00')
    ) as s(slot_label, slot_time)
  ),

  totals as (
    select
      r.reservation_time,
      coalesce(sum(r.guests), 0)::integer as guests
    from public.reservations r
    where r.reservation_date = p_date
      and coalesce(r.status, 'pending') <> 'cancelled'
    group by r.reservation_time
  )

  select
    s.slot_label::text,
    coalesce(t.guests, 0)::integer,
    greatest(0, 40 - coalesce(t.guests, 0))::integer,
    coalesce(t.guests, 0) >= 40
  from slots s
  left join totals t
    on t.reservation_time = s.slot_time
  order by s.slot_time;

$$;


revoke all on function public.get_slot_availability(date)
from public;

grant execute on function public.get_slot_availability(date)
to anon, authenticated;


-- =============================================================================
-- 4. ENABLE ROW LEVEL SECURITY
-- =============================================================================

alter table public.admin_users
enable row level security;

alter table public.menu_items
enable row level security;

alter table public.reservations
enable row level security;

alter table public.contact_messages
enable row level security;


-- =============================================================================
-- 5. ADMIN USERS POLICY
-- =============================================================================

drop policy if exists
  "Admins can view own admin record"
on public.admin_users;

create policy "Admins can view own admin record"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());


-- =============================================================================
-- 6. MENU ITEMS ADMIN POLICIES
-- Existing public menu-read policy is preserved.
-- =============================================================================

drop policy if exists
  "Admins can insert menu items"
on public.menu_items;

create policy "Admins can insert menu items"
on public.menu_items
for insert
to authenticated
with check (public.is_admin());


drop policy if exists
  "Admins can update menu items"
on public.menu_items;

create policy "Admins can update menu items"
on public.menu_items
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());


drop policy if exists
  "Admins can delete menu items"
on public.menu_items;

create policy "Admins can delete menu items"
on public.menu_items
for delete
to authenticated
using (public.is_admin());


-- =============================================================================
-- 7. RESERVATIONS ADMIN POLICIES
-- Public bookings must use the create_reservation RPC.
-- =============================================================================

drop policy if exists
  "Admins can view reservations"
on public.reservations;

create policy "Admins can view reservations"
on public.reservations
for select
to authenticated
using (public.is_admin());


drop policy if exists
  "Admins can update reservations"
on public.reservations;

create policy "Admins can update reservations"
on public.reservations
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());


drop policy if exists
  "Admins can delete reservations"
on public.reservations;

create policy "Admins can delete reservations"
on public.reservations
for delete
to authenticated
using (public.is_admin());


-- =============================================================================
-- 8. CONTACT MESSAGES ADMIN POLICIES
-- Existing public contact-insert policy is preserved.
-- =============================================================================

drop policy if exists
  "Admins can view contact messages"
on public.contact_messages;

create policy "Admins can view contact messages"
on public.contact_messages
for select
to authenticated
using (public.is_admin());


drop policy if exists
  "Admins can update contact messages"
on public.contact_messages;

create policy "Admins can update contact messages"
on public.contact_messages
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());


drop policy if exists
  "Admins can delete contact messages"
on public.contact_messages;

create policy "Admins can delete contact messages"
on public.contact_messages
for delete
to authenticated
using (public.is_admin());


-- =============================================================================
-- 9. STORAGE BUCKET
-- Create only if it does not already exist.
-- Preserve existing bucket settings.
-- =============================================================================

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'menu-images',
  'menu-images',
  true,
  5242880,
  array[
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
on conflict (id) do nothing;


-- =============================================================================
-- 10. STORAGE POLICIES
-- Public read, admin-only write.
-- =============================================================================

drop policy if exists
  "Public can read menu images"
on storage.objects;

create policy "Public can read menu images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'menu-images');


drop policy if exists
  "Admins can upload menu images"
on storage.objects;

create policy "Admins can upload menu images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'menu-images'
  and public.is_admin()
);


drop policy if exists
  "Admins can update menu images"
on storage.objects;

create policy "Admins can update menu images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'menu-images'
  and public.is_admin()
)
with check (
  bucket_id = 'menu-images'
  and public.is_admin()
);


drop policy if exists
  "Admins can delete menu images"
on storage.objects;

create policy "Admins can delete menu images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'menu-images'
  and public.is_admin()
);


-- =============================================================================
-- MIGRATION 002 COMPLETE
-- =============================================================================
