import { motion } from 'framer-motion';

interface SectionHeadingProps {
  title: string;
  goldTitle?: string;
  subtitle?: string;
  eyebrow?: string;
  align?: 'left' | 'center';
  className?: string;
  size?: 'md' | 'lg';
}

export default function SectionHeading({
  title,
  goldTitle,
  subtitle,
  eyebrow,
  align = 'center',
  className = '',
  size = 'lg',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  const headingSize =
    size === 'lg'
      ? 'text-4xl sm:text-5xl lg:text-[54px] leading-[1.1]'
      : 'text-3xl sm:text-4xl lg:text-[42px] leading-[1.15]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col ${alignment} ${className}`}
    >
      {eyebrow && (
        <span className="font-serif text-lg sm:text-xl text-[#D4A853] tracking-wide mb-2">
          {eyebrow}
        </span>
      )}
      <h2 className={`font-serif font-medium text-white tracking-[-0.01em] ${headingSize}`}>
        {title}
        {goldTitle && (
          <>
            {' '}
            <span className="text-[#D4A853]">{goldTitle}</span>
          </>
        )}
      </h2>
      {subtitle && (
        <p
          className={`mt-3 text-[#B8B8B8] text-sm sm:text-base font-light tracking-wide max-w-2xl ${
            align === 'center' ? 'mx-auto' : ''
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
