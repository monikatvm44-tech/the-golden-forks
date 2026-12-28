
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock,
  Users,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Save,
  ClipboardList,
  AlertCircle,
  X,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import type {
  ReservationRow,
  ReservationStatus,
} from '@/types/database';

const statuses: ReservationStatus[] = [
  'pending',
  'confirmed',
  'seated',
  'completed',
  'cancelled',
];

const statusStyles: Record<ReservationStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  seated: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatStatus(status: ReservationStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AdminReservations() {
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  // Fetch reservations
  const fetchReservations = useCallback(async (isRefresh = false) => {
    if (!supabase) {
      setError('Supabase is not configured.');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('reservations')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      const rows: ReservationRow[] = data ?? [];

      setReservations(rows);

      const notes: Record<string, string> = {};

      rows.forEach((reservation) => {
        notes[reservation.id] = reservation.admin_notes ?? '';
      });

      setDraftNotes(notes);
    } catch (err) {
      console.error('Fetch reservations error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load reservations.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchReservations();
  }, [fetchReservations]);

  // Update reservation status
  const updateStatus = async (
    id: string,
    status: ReservationStatus
  ) => {
    if (!supabase) return;

    setSavingId(id);
    setError('');

    try {
      const { error: updateError } = await supabase
        .from('reservations')
        .update({
          status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;

      setReservations((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );
    } catch (err) {
      console.error('Status update error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update reservation status.'
      );
    } finally {
      setSavingId(null);
    }
  };

  // Save admin notes
  const saveNotes = async (id: string) => {
    if (!supabase) return;

    setSavingId(id);
    setError('');

    try {
      const notes = draftNotes[id] ?? '';

      const { error: updateError } = await supabase
        .from('reservations')
        .update({
          admin_notes: notes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;

      setReservations((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, admin_notes: notes }
            : item
        )
      );
    } catch (err) {
      console.error('Admin notes update error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save admin notes.'
      );
    } finally {
      setSavingId(null);
    }
  };

  // Search filtering
  const filteredReservations = useMemo(() => {
    const searchText = appliedSearch.trim().toLowerCase();

    if (!searchText) return reservations;

    return reservations.filter((item) => {
      const searchableValues = [
        item.full_name,
        item.email,
        item.phone,
        item.reference_code ?? '',
        item.id,
        item.reservation_date,
        item.reservation_time,
        item.status ?? '',
      ];

      return searchableValues.some((value) =>
        String(value).toLowerCase().includes(searchText)
      );
    });
  }, [reservations, appliedSearch]);

  // Summary calculations
  const totalBookings = reservations.length;

  const pendingBookings = reservations.filter(
    (r) => r.status === 'pending'
  ).length;

  const confirmedBookings = reservations.filter(
    (r) => r.status === 'confirmed'
  ).length;

  const totalGuests = reservations
    .filter((r) => r.status !== 'cancelled')
    .reduce((total, r) => total + r.guests, 0);

  // Search submit
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(search);
  };

  const clearSearch = () => {
    setSearch('');
    setAppliedSearch('');
  };

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-amber-700">
            MANAGEMENT
          </p>

          <h1 className="mt-1 text-3xl font-semibold text-stone-900">
            Reservations
          </h1>

          <p className="mt-2 text-sm text-stone-500">
            Manage customer bookings and reservation requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchReservations(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm text-stone-500">Total Bookings</p>
          <p className="mt-2 text-3xl font-semibold text-stone-900">
            {totalBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm text-stone-500">Pending</p>
          <p className="mt-2 text-3xl font-semibold text-amber-600">
            {pendingBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm text-stone-500">Confirmed</p>
          <p className="mt-2 text-3xl font-semibold text-blue-600">
            {confirmedBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-sm text-stone-500">Total Guests</p>
          <p className="mt-2 text-3xl font-semibold text-stone-900">
            {totalGuests}
          </p>
        </div>
      </div>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="relative z-20 flex w-full items-center gap-2"
      >
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => {
              const value = e.target.value;
              setSearch(value);
              setAppliedSearch(value);
            }}
            placeholder="Search customer, email, phone or booking ID..."
            autoComplete="off"
            className="relative z-10 block w-full rounded-xl border border-stone-200 bg-white py-3 pl-11 pr-11 text-sm text-stone-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />

          {search && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="shrink-0 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-amber-700"
        >
          Search
        </button>
      </form>

      {appliedSearch && !loading && (
        <p className="text-sm text-stone-500">
          Showing {filteredReservations.length} result(s) for "{appliedSearch}"
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white py-20 text-center">
          <RefreshCw
            className="mx-auto animate-spin text-amber-600"
            size={28}
          />
          <p className="mt-4 text-sm text-stone-500">
            Loading reservations...
          </p>
        </div>
      ) : filteredReservations.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-stone-200 bg-white py-20 text-center">
          <ClipboardList
            size={38}
            className="mx-auto text-stone-300"
          />

          <h3 className="mt-4 font-semibold text-stone-800">
            No reservations found
          </h3>

          <p className="mt-2 text-sm text-stone-500">
            {appliedSearch
              ? 'No matching bookings. Try another search term.'
              : 'Customer bookings will appear here.'}
          </p>

          {appliedSearch && (
            <button
              type="button"
              onClick={clearSearch}
              className="mt-4 text-sm font-semibold text-amber-700 hover:underline"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        /* Reservation Cards */
        <div className="space-y-5">
          {filteredReservations.map((reservation) => {
            const currentStatus: ReservationStatus =
              reservation.status ?? 'pending';

            return (
              <div
                key={reservation.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
              >
                {/* Customer Heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold text-stone-900">
                        {reservation.full_name}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[currentStatus]}`}
                      >
                        {formatStatus(currentStatus)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-stone-400">
                      Booking ID: {reservation.reference_code ?? reservation.id}
                    </p>
                  </div>

                  {/* Status Update */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-medium text-stone-500">
                      Update booking status
                    </label>

                    <select
                      value={currentStatus}
                      disabled={savingId === reservation.id}
                      onChange={(e) =>
                        void updateStatus(
                          reservation.id,
                          e.target.value as ReservationStatus
                        )
                      }
                      className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-500 disabled:opacity-50"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {formatStatus(status)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="mt-6 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-3">
                    <Mail size={17} className="shrink-0 text-amber-700" />
                    <div className="min-w-0">
                      <p className="text-xs text-stone-400">Email</p>
                      <p className="break-all text-sm text-stone-700">
                        {reservation.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone size={17} className="shrink-0 text-amber-700" />
                    <div>
                      <p className="text-xs text-stone-400">Phone</p>
                      <p className="text-sm text-stone-700">
                        {reservation.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays size={17} className="shrink-0 text-amber-700" />
                    <div>
                      <p className="text-xs text-stone-400">Date</p>
                      <p className="text-sm text-stone-700">
                        {formatDate(reservation.reservation_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock size={17} className="shrink-0 text-amber-700" />
                    <div>
                      <p className="text-xs text-stone-400">Time</p>
                      <p className="text-sm text-stone-700">
                        {reservation.reservation_time}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Guests */}
                <div className="mt-5 flex items-center gap-3">
                  <Users size={17} className="text-amber-700" />
                  <p className="text-sm text-stone-700">
                    <span className="font-semibold">
                      {reservation.guests}
                    </span>{' '}
                    Guests
                  </p>
                </div>

                {/* Special Request */}
                {reservation.special_request && (
                  <div className="mt-5 rounded-xl bg-stone-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Customer Special Request
                    </p>
                    <p className="mt-2 text-sm leading-6 text-stone-700">
                      {reservation.special_request}
                    </p>
                  </div>
                )}

                {/* Admin Notes */}
                <div className="mt-5 border-t border-stone-100 pt-5">
                  <label
                    htmlFor={`notes-${reservation.id}`}
                    className="text-sm font-semibold text-stone-800"
                  >
                    Internal Admin Notes
                  </label>

                  <textarea
                    id={`notes-${reservation.id}`}
                    rows={3}
                    value={draftNotes[reservation.id] ?? ''}
                    onChange={(e) =>
                      setDraftNotes((current) => ({
                        ...current,
                        [reservation.id]: e.target.value,
                      }))
                    }
                    placeholder="Add internal notes about this reservation..."
                    className="mt-3 w-full resize-y rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm outline-none transition focus:border-amber-500"
                  />

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => void saveNotes(reservation.id)}
                      disabled={savingId === reservation.id}
                      className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Save size={16} />
                      {savingId === reservation.id
                        ? 'Saving...'
                        : 'Save Notes'}
                    </button>
                  </div>
                </div>

                {/* Created Date */}
                <p className="mt-4 text-right text-xs text-stone-400">
                  Created:{' '}
                  {new Date(reservation.created_at).toLocaleString('en-IN')}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
