# Supabase Setup Guide — The Golden Fork

> **IMPORTANT (Existing Database):** You already created `reservations`, `contact_messages`, and `menu_items` manually with RLS and initial public policies.
> **Do NOT run `001_schema.sql`, `002_rpc_and_rls.sql`, or `003_seed_menu.sql`** on that database.
> Instead, review and approve `supabase/migrations/004_reconcile_existing_schema.sql`, which adds only missing additive objects without renaming, dropping, duplicating policies, or altering existing menu rows.

Follow these steps once to connect the frontend to your Supabase backend.

## 1. Create a Supabase Project (skip if already created)
1. Go to https://supabase.com and create a new project.
2. Wait for the database to finish provisioning.

## 2. Run the SQL Migration
- **If using your existing manually-created tables:** review and run **only** `supabase/migrations/004_reconcile_existing_schema.sql` in **SQL Editor → New Query**.
- **Only for a brand-new empty database:** run `001_schema.sql`, `002_rpc_and_rls.sql`, and `003_seed_menu.sql` in order.

## 3. Configure Admin Authentication
1. Go to **Authentication → Sign In / Providers → Email**.
2. Disable **"Allow new users to sign up"** so only manually created staff accounts can sign in.
3. Go to **Authentication → Users → Add user → Create new user** and create your admin account (enable *Auto Confirm User*).
4. Copy the new user's **UUID**, then run this in **SQL Editor**:

```sql
insert into public.admin_users (user_id, email, display_name, role)
values ('<PASTE_USER_UUID_HERE>', 'admin@thegoldenfork.com', 'Restaurant Manager', 'owner');
```

## 4. Configure Local Environment Variables
1. In your Supabase Dashboard, open **Project Settings → API**.
2. Copy the **Project URL** and **anon / public key**.
   - **NEVER copy or expose the `service_role` key in frontend code!**
3. Create `.env.local` in the `Golden forks` project root (already ignored by `.gitignore`):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

4. Restart `npm run dev` so Vite loads the new environment variables.

## 5. Verify Phase 1
- In **Table Editor → `menu_items`**, confirm all **16** dishes are present.
- In **Storage**, confirm the public **`menu-images`** bucket exists (5 MB limit, JPEG/PNG/WebP).
- When `.env.local` is absent or blank, the app automatically runs in **Local Demo Mode**.
