import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube } from 'lucide-react';
import Logo from './Logo';

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'About', to: '/about' },
  { label: 'Reservations', to: '/reservations' },
  { label: 'Contact', to: '/contact' },
];

export const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://instagram.com/thegoldenfork',
    icon: Instagram,
  },
  {
    name: 'Facebook',
    href: 'https://facebook.com/thegoldenfork',
    icon: Facebook,
  },
  {
    name: 'X',
    href: 'https://x.com/thegoldenfork',
    icon: null, // Custom X mark SVG for exact crisp look
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com/@thegoldenfork',
    icon: Youtube,
  },
];

export function XIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#0B0B0B] border-t border-[#D4A853]/35">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-9">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Tagline */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <Logo compact />
            <span className="hidden sm:inline-block w-px h-6 bg-[#38332B]" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-[#B8B8B8] italic font-serif tracking-wide">
              Taste the Extraordinary
            </p>
          </div>

          {/* Nav Links */}
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-xs sm:text-sm text-[#B8B8B8] hover:text-[#F5BD63] transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="w-8 h-8 rounded-full border border-[#38332B] flex items-center justify-center text-[#D4A853] hover:text-[#F5BD63] hover:border-[#D4A853] hover:bg-[#D4A853]/10 transition-all duration-300"
                >
                  {Icon ? <Icon className="w-3.5 h-3.5" /> : <XIcon className="w-3.5 h-3.5" />}
                </a>
              );
            })}
          </div>
        </div>

        <div className="mt-7 pt-5 border-t border-[#38332B]/50 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8E8A82]">
          <p>© {new Date().getFullYear()} The Golden Fork. All rights reserved.</p>
          <p>123 Gourmet Street, Chennai, TN 600001 · Sample showcase details</p>
        </div>
      </div>
    </footer>
  );
}
