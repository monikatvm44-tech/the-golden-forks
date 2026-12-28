
import { useEffect, useState } from 'react';
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from 'react-router-dom';

import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck,
  UtensilsCrossed,
  MessageSquare,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';

const navGroups = [
  {
    title: 'OVERVIEW',
    items: [
      {
        name: 'Dashboard',
        path: '/admin/dashboard',
        icon: LayoutDashboard,
      },
      {
        name: 'Analytics',
        path: '/admin/analytics',
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      {
        name: 'Reservations',
        path: '/admin/reservations',
        icon: CalendarDays,
      },
      {
        name: "Today's Bookings",
        path: '/admin/today-bookings',
        icon: CalendarCheck,
      },
      {
        name: 'Menu Management',
        path: '/admin/menu',
        icon: UtensilsCrossed,
      },
      {
        name: 'Messages',
        path: '/admin/messages',
        icon: MessageSquare,
      },
    ],
  },
  {
    title: 'PREFERENCES',
    items: [
      {
        name: 'Settings',
        path: '/admin/settings',
        icon: Settings,
      },
    ],
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!supabase) {
      navigate('/admin/login', { replace: true });
      setChecking(false);
      return;
    }

    let active = true;

    const verifyAdmin = async () => {
      try {
        const {
          data: { session },
        } = await supabase!.auth.getSession();

        if (!session) {
          navigate('/admin/login', { replace: true });
          return;
        }

        const { data, error } = await supabase!.rpc('is_admin');

        if (error || !data) {
          await supabase!.auth.signOut();
          navigate('/admin/login', { replace: true });
          return;
        }

        if (active) setAuthorized(true);
      } catch (error) {
        console.error('Admin verification failed:', error);
        navigate('/admin/login', { replace: true });
      } finally {
        if (active) setChecking(false);
      }
    };

    void verifyAdmin();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthorized(false);
        navigate('/admin/login', { replace: true });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    if (!supabase) return;

    await supabase.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center">
        <div className="text-center">
          <UtensilsCrossed
            size={34}
            className="mx-auto mb-4 text-[#A68145] animate-pulse"
          />
          <p className="font-serif text-lg text-[#30291F]">
            Verifying administrator access...
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  const SidebarContent = () => (
    <>
      <div className="px-7 pt-8 pb-9">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#A68145] flex items-center justify-center">
            <UtensilsCrossed size={23} className="text-white" />
          </div>

          <div>
            <h1 className="font-serif text-xl text-white">
              The Golden Fork
            </h1>
            <p className="text-[10px] tracking-[3px] text-[#C6A36A] mt-1">
              ADMIN PANEL
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 overflow-y-auto pb-6">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-8">
            <p className="px-4 mb-3 text-[10px] tracking-[2px] font-semibold text-[#9F927F]">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${
                        isActive
                          ? 'bg-[#A68145] text-white shadow-lg shadow-black/10'
                          : 'text-[#D7CCBB] hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon size={18} />
                          <span className="text-sm font-medium">
                            {item.name}
                          </span>
                        </span>

                        {isActive && (
                          <ChevronRight size={16} />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-3 mb-3 rounded-xl bg-white/5">
          <div className="w-9 h-9 rounded-full bg-[#A68145] flex items-center justify-center">
            <ShieldCheck size={18} />
          </div>

          <div>
            <p className="text-sm text-white font-medium">
              Administrator
            </p>
            <p className="text-[11px] text-[#B5A993]">
              Management Access
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#D7CCBB] hover:bg-red-500/10 hover:text-red-300 transition-all"
        >
          <LogOut size={18} />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F8F5EF]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[270px] bg-[#30291F] flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="relative w-[280px] h-full bg-[#30291F] flex flex-col shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-5 right-4 text-white"
              aria-label="Close menu"
            >
              <X size={22} />
            </button>

            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:ml-[270px] min-h-screen flex flex-col">
        <header className="h-[76px] bg-white border-b border-[#E9DFCE] sticky top-0 z-30 flex items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[#F8F5EF]"
              aria-label="Open menu"
            >
              <Menu size={23} className="text-[#30291F]" />
            </button>

            <div>
              <h2 className="font-serif text-lg md:text-xl text-[#30291F]">
                Restaurant Management
              </h2>
              <p className="hidden sm:block text-xs text-[#A69A88] mt-1">
                Manage your restaurant operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[#A68145]">
            <ShieldCheck size={18} />
            <span className="hidden sm:block text-sm font-medium">
              Administrator
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-7 lg:p-8">
          <Outlet />
        </main>

        <footer className="px-6 py-4 border-t border-[#E9DFCE] text-center text-xs text-[#A69A88]">
          © {new Date().getFullYear()} The Golden Fork. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
