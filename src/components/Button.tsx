import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

type ButtonVariant = 'primary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  to?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  className?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-[#E6B85C] via-[#DFB054] to-[#CFA046] text-[#14110B] font-semibold hover:from-[#F5BD63] hover:to-[#D4A853] border border-[#E6B85C]/80',
  outline:
    'bg-transparent text-white border border-[#D4A853]/75 hover:border-[#F5BD63] hover:bg-[#D4A853]/10 hover:text-[#F5BD63]',
  ghost:
    'bg-transparent text-[#D4A853] hover:text-[#F5BD63] border border-transparent hover:bg-[#D4A853]/10',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs tracking-wide',
  md: 'px-6 py-2.5 text-sm tracking-wide',
  lg: 'px-7 py-3.5 text-sm sm:text-base tracking-wide',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  type = 'button',
  onClick,
  className = '',
  fullWidth = false,
  disabled = false,
  ariaLabel,
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full transition-all duration-300 cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`;

  if (to) {
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={fullWidth ? 'w-full' : 'inline-block'}
      >
        <Link to={to} className={classes} aria-label={ariaLabel} onClick={onClick}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </motion.button>
  );
}
