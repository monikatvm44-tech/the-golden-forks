
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock,
  Users,
  Phone,
  Mail,
  RefreshCw,
  Search,
  CheckCircle2,
  CalendarCheck,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import type {
  ReservationRow,
  ReservationStatus,
} from '@/types/database';

const statusStyles: Record<ReservationStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  seated: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':');
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export default function AdminTodayBookings() {
  const [bookings, setBookings] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const today = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }, []);

  const fetchBookings = useCallback(async (refresh = false) => {
    if (!supabase) {
      setError('Supabase connection is not configured.');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('reservations')
        .select('*')
        .eq('reservation_date', today)
        .order('reservation_time', { ascending: true });

      if (fetchError) throw fetchError;

      setBookings((data ?? []) as ReservationRow[]);
    } catch (err) {
      console.error('Today bookings error:', err);
      setError('Unable to load today bookings. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [today]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = bookings.filter((booking) => {
    const term = search.toLowerCase().trim();

    if (!term) return true;

    return (
      booking.full_name.toLowerCase().includes(term) ||
      booking.email.toLowerCase().includes(term) ||
      booking.phone.includes(term) ||
      (booking.reference_code ?? '').toLowerCase().includes(term)
    );
  });

  const totalGuests = bookings
    .filter((booking) => booking.status !== 'cancelled')
    .reduce((sum, booking) => sum + booking.guests, 0);

  const confirmed = bookings.filter(
    (booking) => booking.status === 'confirmed',
  ).length;

  const pending = bookings.filter(
    (booking) => booking.status === 'pending',
  ).length;

  const updateStatus = async (
    id: string,
    status: ReservationStatus,
  ) => {
    if (!supabase) return;

    const { error: updateError } = await supabase
      .from('reservations')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      console.error('Status update error:', updateError);
      setError('Could not update booking status.');
      return;
    }

    setBookings((current) =>
      current.map((booking) =>
        booking.id === id ? { ...booking, status } : booking,
      ),
    );
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[3px] text-[#A68145] font-semibold mb-2">
            DAILY SCHEDULE
          </p>
          <h1 className="font-serif text-3xl text-[#30291F]">
            Today's Bookings
          </h1>
          <p className="text-sm text-[#8D8170] mt-2">
            Manage all reservations scheduled for today.
          </p>
        </div>

        <button
          onClick={() => void fetchBookings(true)}
          disabled={refreshing || loading}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#E9DFCE] text-[#80643D] hover:bg-[#F5EFE5] transition disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={CalendarDays}
          label="Today's Bookings"
          value={bookings.length}
        />
        <StatCard
          icon={Users}
          label="Expected Guests"
          value={totalGuests}
        />
        <StatCard
          icon={CheckCircle2}
          label="Confirmed"
          value={confirmed}
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={pending}
        />
      </div>

      <div className="bg-white rounded-2xl border border-[#E9DFCE] p-4 md:p-5">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A69A88]"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer, phone or reference..."
            className="w-full pl-11 pr-4 py-3 bg-[#FAF8F4] rounded-xl border border-[#E9DFCE] outline-none focus:border-[#A68145] text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="bg-white rounded-2xl border border-[#E9DFCE] overflow-hidden">
        <div className="flex items-center gap-3 p-5 border-b border-[#EEE7DC]">
          <div className="w-10 h-10 rounded-xl bg-[#F5EFE5] flex items-center justify-center">
            <CalendarCheck className="text-[#A68145]" size={20} />
          </div>
          <div>
            <h2 className="font-serif text-xl text-[#30291F]">
              Reservation Schedule
            </h2>
            <p className="text-xs text-[#A69A88] mt-1">
              {new Date(`${today}T12:00:00`).toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#A68145]">
            Loading today's bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays
              size={38}
              className="mx-auto text-[#C6B9A5] mb-4"
            />
            <h3 className="font-serif text-xl text-[#30291F]">
              No bookings found
            </h3>
            <p className="text-sm text-[#A69A88] mt-2">
              {search
                ? 'Try another search term.'
                : "There are no reservations scheduled for today."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0EAE0]">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="p-5 md:p-6 hover:bg-[#FCFAF6] transition-colors"
              >
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="min-w-[76px] text-center bg-[#F5EFE5] rounded-xl px-3 py-3">
                      <Clock
                        size={18}
                        className="mx-auto text-[#A68145] mb-2"
                      />
                      <p className="font-semibold text-sm text-[#30291F]">
                        {formatTime(booking.reservation_time)}
                      </p>
                    </div>

                    <div>
                      <h3 className="font-serif text-lg text-[#30291F]">
                        {booking.full_name}
                      </h3>
                      <p className="text-xs text-[#A68145] mt-1">
                        Ref: {booking.reference_code || 'Not assigned'}
                      </p>

                      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs text-[#8D8170]">
                        <span className="flex items-center gap-1">
                          <Users size={14} />
                          {booking.guests} Guests
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone size={14} />
                          {booking.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail size={14} />
                          {booking.email}
                        </span>
                      </div>

                      {booking.special_request && (
                        <p className="mt-3 text-sm text-[#8D8170]">
                          <strong>Request:</strong>{' '}
                          {booking.special_request}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`px-3 py-2 rounded-full text-xs font-semibold capitalize ${
                        statusStyles[
                          booking.status ?? 'pending'
                        ]
                      }`}
                    >
                      {booking.status ?? 'pending'}
                    </span>

                    <select
                      value={booking.status ?? 'pending'}
                      onChange={(event) =>
                        void updateStatus(
                          booking.id,
                          event.target.value as ReservationStatus,
                        )
                      }
                      className="px-3 py-2.5 rounded-lg border border-[#E9DFCE] bg-white text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="seated">Seated</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#E9DFCE] p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-[#8D8170]">{label}</p>
        <div className="w-10 h-10 rounded-xl bg-[#F5EFE5] flex items-center justify-center">
          <Icon size={19} className="text-[#A68145]" />
        </div>
      </div>
      <p className="text-3xl font-semibold text-[#30291F]">
        {value}
      </p>
    </div>
  );
}
