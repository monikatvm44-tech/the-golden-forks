
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  UserRound,
  Store,
  Clock,
  Save,
  Loader2,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

import { supabase, isSupabaseConfigured } from '@/lib/supabase';

type AdminProfile = {
  email: string;
  display_name: string | null;
  role: string;
};

type OpeningHour = {
  day: string;
  open: string;
  close: string;
  closed: boolean;
};

const initialHours: OpeningHour[] = [
  { day: 'Monday', open: '11:00', close: '22:00', closed: false },
  { day: 'Tuesday', open: '11:00', close: '22:00', closed: false },
  { day: 'Wednesday', open: '11:00', close: '22:00', closed: false },
  { day: 'Thursday', open: '11:00', close: '22:00', closed: false },
  { day: 'Friday', open: '11:00', close: '23:00', closed: false },
  { day: 'Saturday', open: '10:00', close: '23:00', closed: false },
  { day: 'Sunday', open: '10:00', close: '22:00', closed: false },
];

const inputClass =
  'w-full rounded-xl border border-[#E9DFCE] bg-[#FFFEFC] px-4 py-3 text-sm text-[#30291F] outline-none transition focus:border-[#A68145] focus:ring-2 focus:ring-[#A68145]/10 disabled:cursor-not-allowed disabled:opacity-50';

export default function AdminSettings() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [restaurant, setRestaurant] = useState({
    name: 'The Golden Fork',
    email: '',
    phone: '',
    address: '',
  });

  const [hours, setHours] = useState<OpeningHour[]>(initialHours);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!isSupabaseConfigured || !supabase) {
        setError('Supabase is not configured.');
        setLoading(false);
        return;
      }

      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        if (!authData.user) {
          throw new Error('Please log in to view admin settings.');
        }

        const { data: profileData, error: profileError } = await supabase
          .from('admin_users')
          .select('email, display_name, role')
          .eq('user_id', authData.user.id)
          .single();

        if (profileError) throw profileError;

        setProfile(profileData as AdminProfile);

        // Load saved restaurant settings.
        // Cast is used because this table may not yet be in generated DB types.
        const db = supabase as any;

        const { data: settingsData, error: settingsError } = await db
          .from('restaurant_settings')
          .select('*')
          .eq('singleton', true)
          .maybeSingle();

        if (settingsError) throw settingsError;

        if (settingsData) {
          setRestaurant({
            name: settingsData.restaurant_name ?? 'The Golden Fork',
            email: settingsData.contact_email ?? profileData.email ?? '',
            phone: settingsData.phone ?? '',
            address: settingsData.address ?? '',
          });

          if (
            Array.isArray(settingsData.opening_hours) &&
            settingsData.opening_hours.length === 7
          ) {
            setHours(settingsData.opening_hours);
          }
        } else {
          setRestaurant((current) => ({
            ...current,
            email: profileData.email ?? '',
          }));
        }
      } catch (err) {
        console.error('Admin settings loading error:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load admin settings.',
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchSettings();
  }, []);

  const updateRestaurant = (
    field: keyof typeof restaurant,
    value: string,
  ) => {
    setRestaurant((current) => ({
      ...current,
      [field]: value,
    }));
    setSaved(false);
    setError('');
  };

  const updateHours = (
    index: number,
    field: keyof OpeningHour,
    value: string | boolean,
  ) => {
    setHours((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
    setSaved(false);
    setError('');
  };

  const handleSave = async () => {
    if (!supabase || !isSupabaseConfigured) {
      setError('Supabase is not configured.');
      return;
    }

    if (!restaurant.name.trim()) {
      setError('Please enter a restaurant name.');
      return;
    }

    if (
      restaurant.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(restaurant.email.trim())
    ) {
      setError('Please enter a valid contact email.');
      return;
    }

    setSaving(true);
    setSaved(false);
    setError('');

    try {
      const db = supabase as any;

      const payload = {
        singleton: true,
        restaurant_name: restaurant.name.trim(),
        contact_email: restaurant.email.trim(),
        phone: restaurant.phone.trim(),
        address: restaurant.address.trim(),
        opening_hours: hours,
        updated_at: new Date().toISOString(),
      };

      const { error: saveError } = await db
        .from('restaurant_settings')
        .upsert(payload, { onConflict: 'singleton' });

      if (saveError) throw saveError;

      setSaved(true);
    } catch (err) {
      console.error('Restaurant settings save error:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save restaurant settings.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#A68145]" />
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-2 flex items-center gap-2 text-sm text-[#A68145]">
          <Settings size={16} />
          <span>Administration</span>
        </div>

        <h1 className="font-serif text-3xl font-semibold text-[#30291F]">
          Settings
        </h1>

        <p className="mt-2 text-sm text-[#8D8170]">
          Manage your admin profile and restaurant information.
        </p>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Admin Profile */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="overflow-hidden rounded-2xl border border-[#E9DFCE] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[#F0E9DE] p-6">
          <div className="rounded-xl bg-[#F7F0E5] p-3 text-[#A68145]">
            <UserRound size={21} />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#30291F]">
              Admin Profile
            </h2>
            <p className="mt-1 text-xs text-[#8D8170]">
              Your administrator account information
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Display Name
            </label>
            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B86]"
              />
              <input
                className={`${inputClass} pl-11`}
                value={profile?.display_name ?? ''}
                readOnly
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B86]"
              />
              <input
                className={`${inputClass} pl-11`}
                value={profile?.email ?? ''}
                readOnly
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Admin Role
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#E9DFCE] bg-[#FFFEFC] px-4 py-3">
              <ShieldCheck size={18} className="text-[#A68145]" />
              <span className="text-sm capitalize text-[#30291F]">
                {profile?.role ?? 'Admin'}
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Restaurant Information */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="overflow-hidden rounded-2xl border border-[#E9DFCE] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[#F0E9DE] p-6">
          <div className="rounded-xl bg-[#F7F0E5] p-3 text-[#A68145]">
            <Store size={21} />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#30291F]">
              Restaurant Information
            </h2>
            <p className="mt-1 text-xs text-[#8D8170]">
              Basic details about your restaurant
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Restaurant Name
            </label>
            <input
              className={inputClass}
              value={restaurant.name}
              onChange={(e) => updateRestaurant('name', e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Contact Email
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B86]"
              />
              <input
                type="email"
                className={`${inputClass} pl-11`}
                value={restaurant.email}
                onChange={(e) => updateRestaurant('email', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Phone Number
            </label>
            <div className="relative">
              <Phone
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B86]"
              />
              <input
                className={`${inputClass} pl-11`}
                value={restaurant.phone}
                onChange={(e) => updateRestaurant('phone', e.target.value)}
                placeholder="Enter restaurant phone"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#625747]">
              Restaurant Address
            </label>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99B86]"
              />
              <input
                className={`${inputClass} pl-11`}
                value={restaurant.address}
                onChange={(e) => updateRestaurant('address', e.target.value)}
                placeholder="Enter restaurant address"
              />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Opening Hours */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="overflow-hidden rounded-2xl border border-[#E9DFCE] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[#F0E9DE] p-6">
          <div className="rounded-xl bg-[#F7F0E5] p-3 text-[#A68145]">
            <Clock size={21} />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#30291F]">
              Opening Hours
            </h2>
            <p className="mt-1 text-xs text-[#8D8170]">
              Set your restaurant's weekly schedule
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#F2EDE5] px-6">
          {hours.map((item, index) => (
            <div
              key={item.day}
              className="grid items-center gap-4 py-4 sm:grid-cols-[1fr_1fr_1fr_auto]"
            >
              <span className="text-sm font-medium text-[#30291F]">
                {item.day}
              </span>

              <input
                type="time"
                className={inputClass}
                value={item.open}
                disabled={item.closed}
                onChange={(e) => updateHours(index, 'open', e.target.value)}
              />

              <input
                type="time"
                className={inputClass}
                value={item.close}
                disabled={item.closed}
                onChange={(e) => updateHours(index, 'close', e.target.value)}
              />

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#8D8170]">
                <input
                  type="checkbox"
                  checked={item.closed}
                  onChange={(e) =>
                    updateHours(index, 'closed', e.target.checked)
                  }
                  className="accent-[#A68145]"
                />
                Closed
              </label>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Save */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm text-[#8D8170]">
          {saved && (
            <span className="flex items-center gap-2 text-green-700">
              <CheckCircle2 size={17} />
              Settings saved successfully!
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#A68145] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8E6C3A] disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
