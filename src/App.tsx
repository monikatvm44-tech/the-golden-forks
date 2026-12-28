
import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { MotionConfig } from 'framer-motion';

import MainLayout from '@/layouts/MainLayout';
import ScrollToTop from '@/components/ScrollToTop';

import Home from '@/pages/Home';
import Menu from '@/pages/Menu';
import About from '@/pages/About';
import Reservations from '@/pages/Reservations';
import Contact from '@/pages/Contact';

// Admin pages
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminReservations from '@/pages/admin/AdminReservations';
import AdminLayout from '@/components/admin/AdminLayout';

// New admin pages
import AdminTodayBookings from '@/pages/admin/AdminTodayBookings';
import AdminMenu from '@/pages/admin/AdminMenu';
import AdminMessages from '@/pages/admin/AdminMessages';
import AdminAnalytics from '@/pages/admin/AdminAnalytics';
import AdminSettings from '@/pages/admin/AdminSettings';

import { testSupabaseConnection } from '@/lib/testSupabase';

export default function App() {
  useEffect(() => {
    testSupabaseConnection();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />

        <Routes>
          {/* Admin Login */}
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* Protected Admin Panel */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="reservations"
              element={<AdminReservations />}
            />

            <Route
              path="today-bookings"
              element={<AdminTodayBookings />}
            />

            <Route
              path="menu"
              element={<AdminMenu />}
            />

            <Route
              path="messages"
              element={<AdminMessages />}
            />

            <Route
              path="analytics"
              element={<AdminAnalytics />}
            />

            <Route
              path="settings"
              element={<AdminSettings />}
            />
          </Route>

          {/* Public Website */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/about" element={<About />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Fallback */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
