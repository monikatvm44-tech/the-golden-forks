
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Menu, X, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import Button from './Button';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'About', to: '/about' },
  { label: 'Reservations', to: '/reservations' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isHome = pathname === '/';
  const solidHeader = scrolled || !isHome || mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        solidHeader
          ? 'bg-[#0B0B0B]/95 backdrop-blur-md border-b border-[#38332B]/70'
          : 'bg-gradient-to-b from-[#0B0B0B]/85 via-[#0B0B0B]/40 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-20 flex items-center justify-between gap-4">
        <Logo />

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-8 xl:gap-10"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative py-2 text-[14px] tracking-wide transition-colors duration-300 ${
                  isActive
                    ? 'text-[#F5BD63] font-medium'
                    : 'text-[#E5E5E5] hover:text-[#F5BD63]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}

                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#D4A853] rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}

          {/* Admin Login Link */}
          <NavLink
            to="/admin/login"
            className={({ isActive }) =>
              `flex items-center gap-1.5 text-[13px] tracking-wide transition-colors ${
                isActive
                  ? 'text-[#F5BD63]'
                  : 'text-[#BFA77D] hover:text-[#F5BD63]'
              }`
            }
          >
            <ShieldCheck size={15} />
            Admin
          </NavLink>
        </nav>

        {/* Right: CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <Button
              to="/reservations"
              size="sm"
              className="px-5 py-2.5 text-[13px]"
            >
              Reserve Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#38332B] text-[#F5BD63] hover:border-[#D4A853] transition-colors cursor-pointer"
            aria-label={
              mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{
              duration: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:hidden overflow-hidden bg-[#0B0B0B]/98 border-b border-[#D4A853]/25"
          >
            <nav
              aria-label="Mobile navigation"
              className="px-6 py-6 flex flex-col gap-2 max-w-7xl mx-auto"
            >
              {NAV_LINKS.map((link, index) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.25 }}
                >
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block py-3 px-4 rounded-xl text-base font-serif tracking-wide transition-colors ${
                        isActive
                          ? 'text-[#F5BD63] bg-[#D4A853]/10 border border-[#D4A853]/30'
                          : 'text-white/90 hover:text-[#F5BD63] hover:bg-white/5 border border-transparent'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </motion.div>
              ))}

              {/* Mobile Admin Link */}
              <NavLink
                to="/admin/login"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 py-3 px-4 rounded-xl text-base font-serif transition-colors ${
                    isActive
                      ? 'text-[#F5BD63] bg-[#D4A853]/10 border border-[#D4A853]/30'
                      : 'text-[#BFA77D] hover:text-[#F5BD63] hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <ShieldCheck size={18} />
                Admin Login
              </NavLink>

              <div className="pt-4 mt-2 border-t border-[#38332B]/70">
                <Button
                  to="/reservations"
                  fullWidth
                  size="md"
                  onClick={() => setMobileOpen(false)}
                >
                  Reserve Now
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
