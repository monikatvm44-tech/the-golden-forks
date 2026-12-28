
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Users,
  RefreshCw,
  AlertCircle,
  ClipboardList,
  ArrowRight,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import type { ReservationRow } from '@/types/database';

interface DashboardStats {
  totalReservations: number;
  pending: number;
  confirmed: number;
  totalGuests: number;
}

const initialStats: DashboardStats = {
  totalReservations: 0,
  pending: 0,
  confirmed: 0,
  totalGuests: 0,
};

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  seated: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number);

  if (!year || !month || !day) return dateString;

  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [recentReservations, setRecentReservations] = useState<ReservationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    if (!supabase) {
      setError('Supabase is not configured.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const [statsResult, recentResult] = await Promise.all([
        supabase
          .from('reservations')
          .select('id, status, guests'),

        supabase
          .from('reservations')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      if (statsResult.error) throw statsResult.error;
      if (recentResult.error) throw recentResult.error;

      const reservations = statsResult.data ?? [];
      const recent = (recentResult.data ?? []) as ReservationRow[];

      const newStats: DashboardStats = {
        totalReservations: reservations.length,

        pending: reservations.filter(
          (reservation) => reservation.status === 'pending'
        ).length,

        confirmed: reservations.filter(
          (reservation) => reservation.status === 'confirmed'
        ).length,

        totalGuests: reservations.reduce((total, reservation) => {
          if (reservation.status === 'cancelled') return total;
          return total + (Number(reservation.guests) || 0);
        }, 0),
      };

      setStats(newStats);
      setRecentReservations(recent);
    } catch (err) {
      console.error('Dashboard data error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  const statCards = [
    {
      label: 'Total Reservations',
      value: stats.totalReservations,
      icon: CalendarDays,
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
    },
    {
      label: 'Confirmed',
      value: stats.confirmed,
      icon: CheckCircle2,
    },
    {
      label: 'Total Guests',
      value: stats.totalGuests,
      icon: Users,
    },
  ];

  return (
    <div>
      {/* Dashboard Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-[#A68145] mb-2">OVERVIEW</p>

          <h1 className="text-3xl font-serif text-[#30291F]">
            Dashboard
          </h1>

          <p className="text-[#918575] mt-2">
            Welcome to The Golden Fork management panel.
          </p>
        </div>

        <button
          onClick={() => void fetchDashboardData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9DFCE] bg-white text-[#80643D] hover:bg-[#F8F3EB] transition disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-medium">Unable to load dashboard</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="bg-white border border-[#E9DFCE] rounded-2xl p-6 shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F5EBDD] flex items-center justify-center mb-5">
                <Icon className="text-[#A68145]" size={21} />
              </div>

              <p className="text-sm text-[#918575]">
                {stat.label}
              </p>

              <h2 className="text-3xl font-serif text-[#30291F] mt-2">
                {loading ? '...' : stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Recent Reservations */}
      <div className="mt-8 bg-white border border-[#E9DFCE] rounded-2xl overflow-hidden shadow-sm">

        {/* Section Header + View All Button */}
        <div className="p-6 sm:p-8 border-b border-[#E9DFCE] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F5EBDD] flex items-center justify-center">
              <ClipboardList className="text-[#A68145]" size={21} />
            </div>

            <div>
              <h2 className="text-xl font-serif text-[#30291F]">
                Recent Reservations
              </h2>

              <p className="text-sm text-[#918575] mt-1">
                Latest 5 customer bookings
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/admin/reservations')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#A68145] text-white text-sm font-medium hover:bg-[#8E6F3C] transition-colors"
          >
            View All Reservations
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Reservations List */}
        <div className="divide-y divide-[#F0E9DE]">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#918575]">
              Loading recent reservations...
            </div>
          ) : recentReservations.length === 0 ? (
            <div className="p-10 text-center">
              <CalendarDays
                size={32}
                className="mx-auto mb-3 text-[#C4B59D]"
              />

              <p className="text-[#30291F] font-medium">
                No reservations yet
              </p>

              <p className="text-sm text-[#918575] mt-1">
                New customer bookings will appear here.
              </p>
            </div>
          ) : (
            recentReservations.map((reservation) => {
              const status = reservation.status ?? 'pending';

              return (
                <div
                  key={reservation.id}
                  className="p-5 sm:px-8 hover:bg-[#FCFAF6] transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-medium text-[#30291F] text-base">
                        {reservation.full_name}
                      </h3>

                      <p className="text-xs text-[#A68145] mt-1">
                        Ref: {reservation.reference_code || reservation.id.slice(0, 8)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#918575]">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-[#A68145]" />
                        {formatDate(reservation.reservation_date)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock size={15} className="text-[#A68145]" />
                        {reservation.reservation_time}
                      </span>

                      <span className="flex items-center gap-2">
                        <Users size={15} className="text-[#A68145]" />
                        {reservation.guests} Guests
                      </span>
                    </div>

                    <div>
                      <span
                        className={`inline-flex px-3 py-1.5 rounded-full text-xs font-medium ${
                          statusStyles[status] ?? 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {formatStatus(status)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Dashboard Footer */}
      <div className="mt-8 bg-white border border-[#E9DFCE] rounded-2xl p-8">
        <h2 className="text-xl font-serif text-[#30291F]">
          Welcome to your restaurant dashboard
        </h2>

        <p className="text-sm text-[#918575] mt-2">
          Manage your reservations and monitor your restaurant
          activity from one place.
        </p>
      </div>
    </div>
  );
}
