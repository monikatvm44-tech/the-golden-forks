
import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Users,
  RefreshCw,
  Loader2,
  TrendingUp,
  BarChart3,
  CalendarCheck,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import type {
  ReservationRow,
  ReservationStatus,
} from '@/types/database';

const STATUS_LIST: ReservationStatus[] = [
  'pending',
  'confirmed',
  'seated',
  'completed',
  'cancelled',
];

const STATUS_COLORS: Record<ReservationStatus, string> = {
  pending: 'bg-amber-400',
  confirmed: 'bg-blue-500',
  seated: 'bg-purple-500',
  completed: 'bg-green-500',
  cancelled: 'bg-red-400',
};

const STATUS_TEXT: Record<ReservationStatus, string> = {
  pending: 'text-amber-700 bg-amber-50',
  confirmed: 'text-blue-700 bg-blue-50',
  seated: 'text-purple-700 bg-purple-50',
  completed: 'text-green-700 bg-green-50',
  cancelled: 'text-red-700 bg-red-50',
};

function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatShortDate(date: Date) {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

function formatMonth(date: Date) {
  return date.toLocaleDateString('en-IN', {
    month: 'short',
  });
}

function getStatus(status: ReservationStatus | null): ReservationStatus {
  return status ?? 'pending';
}

export default function AdminAnalytics() {
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReservations = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('reservations')
      .select('*')
      .order('reservation_date', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setReservations([]);
    } else {
      setReservations(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchReservations();
  }, [fetchReservations]);

  const analytics = useMemo(() => {
    const today = new Date();
    const todayString = getLocalDateString(today);

    const total = reservations.length;

    const totalGuests = reservations.reduce(
      (sum, item) => sum + (item.guests || 0),
      0,
    );

    const countByStatus = (status: ReservationStatus) =>
      reservations.filter(
        (item) => getStatus(item.status) === status,
      ).length;

    const activeReservations = reservations.filter(
      (item) => getStatus(item.status) !== 'cancelled',
    );

    const todayReservations = reservations.filter(
      (item) => item.reservation_date === todayString,
    );

    const todayGuests = todayReservations
      .filter((item) => getStatus(item.status) !== 'cancelled')
      .reduce((sum, item) => sum + (item.guests || 0), 0);

    const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));

      const dateString = getLocalDateString(date);

      const bookings = reservations.filter(
        (item) =>
          item.reservation_date === dateString &&
          getStatus(item.status) !== 'cancelled',
      );

      return {
        label: formatShortDate(date),
        value: bookings.length,
        guests: bookings.reduce(
          (sum, item) => sum + (item.guests || 0),
          0,
        ),
      };
    });

    const monthlyData = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (5 - index),
        1,
      );

      const year = date.getFullYear();
      const month = date.getMonth();

      const bookings = reservations.filter((item) => {
        const bookingDate = new Date(
          `${item.reservation_date}T12:00:00`,
        );

        return (
          bookingDate.getFullYear() === year &&
          bookingDate.getMonth() === month &&
          getStatus(item.status) !== 'cancelled'
        );
      });

      return {
        label: formatMonth(date),
        value: bookings.length,
      };
    });

    const maxDaily = Math.max(
      1,
      ...lastSevenDays.map((day) => day.value),
    );

    const maxMonthly = Math.max(
      1,
      ...monthlyData.map((month) => month.value),
    );

    const statusData = STATUS_LIST.map((status) => ({
      status,
      count: countByStatus(status),
    }));

    const recentReservations = [...reservations]
      .sort((a, b) => {
        const dateA = `${a.reservation_date} ${a.reservation_time}`;
        const dateB = `${b.reservation_date} ${b.reservation_time}`;
        return dateB.localeCompare(dateA);
      })
      .slice(0, 6);

    return {
      total,
      totalGuests,
      activeReservations: activeReservations.length,
      todayReservations: todayReservations.length,
      todayGuests,
      pending: countByStatus('pending'),
      confirmed: countByStatus('confirmed'),
      completed: countByStatus('completed'),
      cancelled: countByStatus('cancelled'),
      seated: countByStatus('seated'),
      lastSevenDays,
      monthlyData,
      maxDaily,
      maxMonthly,
      statusData,
      recentReservations,
    };
  }, [reservations]);

  return (
    <div className="min-h-screen space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A68145]">
            Business Insights
          </p>

          <h1 className="font-serif text-3xl font-semibold text-[#30291F] sm:text-4xl">
            Analytics Overview
          </h1>

          <p className="mt-2 text-sm text-[#8D8170]">
            Track reservations, guest activity and restaurant performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchReservations()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm font-medium text-[#665744] transition hover:bg-[#F8F5EF] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#E9DFCE] bg-white">
          <div className="text-center">
            <Loader2
              size={30}
              className="mx-auto animate-spin text-[#A68145]"
            />
            <p className="mt-3 text-sm text-[#8D8170]">
              Loading analytics...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Main statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Reservations',
                value: analytics.total,
                icon: CalendarDays,
                detail: 'All booking records',
              },
              {
                label: 'Total Guests',
                value: analytics.totalGuests,
                icon: Users,
                detail: 'Guests across all bookings',
              },
              {
                label: "Today's Reservations",
                value: analytics.todayReservations,
                icon: CalendarCheck,
                detail: `${analytics.todayGuests} expected guests`,
              },
              {
                label: 'Active Reservations',
                value: analytics.activeReservations,
                icon: TrendingUp,
                detail: 'Excluding cancelled bookings',
              },
            ].map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-2xl border border-[#E9DFCE] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#8D8170]">
                        {stat.label}
                      </p>

                      <p className="mt-2 text-3xl font-semibold text-[#30291F]">
                        {stat.value}
                      </p>

                      <p className="mt-2 text-[11px] text-[#A99A85]">
                        {stat.detail}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8F2E7] p-3 text-[#A68145]">
                      <Icon size={21} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Status summary */}
          <section>
            <div className="mb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#30291F]">
                Reservation Status
              </h2>
              <p className="mt-1 text-sm text-[#8D8170]">
                Current distribution of all booking statuses.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {analytics.statusData.map((item, index) => (
                <motion.div
                  key={item.status}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-2xl border border-[#E9DFCE] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${STATUS_COLORS[item.status]}`}
                    />
                    <p className="text-xs font-medium capitalize text-[#8D8170]">
                      {item.status}
                    </p>
                  </div>

                  <p className="mt-3 text-3xl font-semibold text-[#30291F]">
                    {item.count}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Booking trends */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* Seven-day chart */}
            <section className="rounded-2xl border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#F8F2E7] p-2.5 text-[#A68145]">
                  <BarChart3 size={20} />
                </div>

                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#30291F]">
                    Weekly Booking Trends
                  </h2>
                  <p className="text-xs text-[#8D8170]">
                    Last 7 days · Excluding cancellations
                  </p>
                </div>
              </div>

              <div className="mt-8 flex h-52 items-end justify-between gap-3">
                {analytics.lastSevenDays.map((day, index) => (
                  <div
                    key={`${day.label}-${index}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-semibold text-[#665744]">
                      {day.value}
                    </span>

                    <div className="flex h-36 w-full items-end justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{
                          height: `${Math.max(
                            5,
                            (day.value / analytics.maxDaily) * 100,
                          )}%`,
                        }}
                        transition={{ duration: 0.6, delay: index * 0.06 }}
                        className="w-full max-w-10 rounded-t-lg bg-[#C6A36A]"
                      />
                    </div>

                    <span className="whitespace-nowrap text-[10px] text-[#8D8170]">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Monthly chart */}
            <section className="rounded-2xl border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#F8F2E7] p-2.5 text-[#A68145]">
                  <TrendingUp size={20} />
                </div>

                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#30291F]">
                    Monthly Overview
                  </h2>
                  <p className="text-xs text-[#8D8170]">
                    Last 6 months · Active reservations
                  </p>
                </div>
              </div>

              <div className="mt-8 flex h-52 items-end justify-between gap-3">
                {analytics.monthlyData.map((month, index) => (
                  <div
                    key={`${month.label}-${index}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-semibold text-[#665744]">
                      {month.value}
                    </span>

                    <div className="flex h-36 w-full items-end justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{
                          height: `${Math.max(
                            5,
                            (month.value / analytics.maxMonthly) * 100,
                          )}%`,
                        }}
                        transition={{ duration: 0.6, delay: index * 0.06 }}
                        className="w-full max-w-10 rounded-t-lg bg-[#A68145]"
                      />
                    </div>

                    <span className="text-xs text-[#8D8170]">
                      {month.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Weekly guest summary */}
          <section className="rounded-2xl border border-[#E9DFCE] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-[#30291F]">
              Weekly Guest Summary
            </h2>

            <p className="mt-1 text-xs text-[#8D8170]">
              Number of guests expected each day over the last 7 days.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {analytics.lastSevenDays.map((day, index) => (
                <div
                  key={`${day.label}-guests-${index}`}
                  className="rounded-xl bg-[#F8F5EF] p-4"
                >
                  <p className="text-xs text-[#8D8170]">{day.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-[#30291F]">
                    {day.guests}
                  </p>
                  <p className="mt-1 text-[10px] text-[#A99A85]">
                    {day.value} bookings
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Recent reservations */}
          <section className="overflow-hidden rounded-2xl border border-[#E9DFCE] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-2 border-b border-[#F0EADF] p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#30291F]">
                  Recent Reservations
                </h2>
                <p className="mt-1 text-xs text-[#8D8170]">
                  Latest booking records from your restaurant.
                </p>
              </div>

              <span className="text-xs font-medium text-[#A68145]">
                Showing {analytics.recentReservations.length} records
              </span>
            </div>

            {analytics.recentReservations.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <CalendarDays
                  size={32}
                  className="mx-auto text-[#B6A78F]"
                />
                <p className="mt-3 text-sm text-[#8D8170]">
                  No reservations available yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-[#FAF8F3]">
                    <tr>
                      <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#8D8170]">
                        Customer
                      </th>
                      <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#8D8170]">
                        Date
                      </th>
                      <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#8D8170]">
                        Time
                      </th>
                      <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#8D8170]">
                        Guests
                      </th>
                      <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-[#8D8170]">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0EADF]">
                    {analytics.recentReservations.map((reservation) => {
                      const status = getStatus(reservation.status);

                      return (
                        <tr
                          key={reservation.id}
                          className="transition hover:bg-[#FDFBF7]"
                        >
                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold text-[#30291F]">
                              {reservation.full_name}
                            </p>
                            <p className="mt-1 text-xs text-[#A99A85]">
                              {reservation.reference_code || 'No reference'}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-[#665744]">
                            {reservation.reservation_date}
                          </td>

                          <td className="px-5 py-4 text-sm text-[#665744]">
                            {reservation.reservation_time}
                          </td>

                          <td className="px-5 py-4 text-sm text-[#665744]">
                            {reservation.guests}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-bold capitalize ${STATUS_TEXT[status]}`}
                            >
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
