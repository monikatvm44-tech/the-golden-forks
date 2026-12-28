import { Link } from 'react-router-dom';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export default function Logo({ compact = false, className = '' }: LogoProps) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 group focus:outline-none ${className}`}
      aria-label="The Golden Fork — Home"
    >
      {/* Circular gold fork emblem matching reference */}
      <span
        className={`relative inline-flex items-center justify-center rounded-full border border-[#D4A853]/85 text-[#F5BD63] transition-colors duration-300 group-hover:border-[#F5BD63] shrink-0 ${
          compact ? 'w-9 h-9' : 'w-11 h-11'
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={compact ? 'w-5 h-5' : 'w-6 h-6'}
          aria-hidden="true"
        >
          <path
            d="M11 6v8.5c0 2.5 2 4.5 5 4.5s5-2 5-4.5V6"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 6v7.5M18.5 6v7.5M16 6v21"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-[1.02]">
        <span
          className={`font-serif text-[#E8BC66] tracking-wide ${
            compact ? 'text-[11px]' : 'text-[13px]'
          }`}
        >
          The
        </span>
        <span
          className={`font-serif font-medium text-[#E8BC66] group-hover:text-[#F5BD63] transition-colors duration-300 tracking-[0.01em] whitespace-nowrap ${
            compact ? 'text-[16px]' : 'text-[19px]'
          }`}
        >
          Golden Fork
        </span>
      </span>
    </Link>
  );
}
