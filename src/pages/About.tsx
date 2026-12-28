import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Award, Star, Trophy, Users } from 'lucide-react';
import { CHEFS_DATA } from '@/data/chefsData';
import Button from '@/components/Button';
import aboutInteriorImg from '@/assets/about-interior.jpg';
import chefFlamesImg from '@/assets/chef-flames.jpg';

interface StatProps {
  icon: typeof Award;
  target: number;
  suffix: string;
  decimals?: number;
  label: string;
}

function ClocheIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="6.5" r="1.3" />
      <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0" />
      <path d="M2.5 16.5h19" />
      <path d="M4 19h16" />
    </svg>
  );
}

function AnimatedCounter({ target, suffix, decimals = 0 }: { target: number; suffix: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1300;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value)}
      {suffix}
    </span>
  );
}

const ACHIEVEMENTS: (Omit<StatProps, 'icon'> & { iconType: 'cloche' | 'users' | 'star' | 'trophy' })[] = [
  { iconType: 'cloche', target: 5, suffix: '+', label: 'Years of Excellence' },
  { iconType: 'users', target: 50, suffix: 'K+', label: 'Happy Customers' },
  { iconType: 'star', target: 4.8, decimals: 1, suffix: '★', label: 'Customer Rating' },
  { iconType: 'trophy', target: 10, suffix: '+', label: 'Awards Won' },
];

export default function About() {
  const renderIcon = (type: 'cloche' | 'users' | 'star' | 'trophy') => {
    const cls = 'w-9 h-9 text-[#E6B85C]';
    if (type === 'cloche') return <ClocheIcon className={cls} />;
    if (type === 'users') return <Users className={cls} strokeWidth={1.6} />;
    if (type === 'star') return <Star className={`${cls} fill-[#E6B85C]`} strokeWidth={1.2} />;
    return <Trophy className={cls} strokeWidth={1.6} />;
  };

  return (
    <div className="bg-[#0B0B0B] pt-28 pb-20 overflow-hidden">
      {/* Section 1: About Us — Our Story */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Text */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <h1 className="font-serif text-5xl sm:text-6xl font-medium text-white leading-[1.08]">
              About Us
            </h1>
            <p className="mt-3 font-serif text-2xl sm:text-[26px] text-[#D4A853]">Our Story</p>
            <p className="mt-5 text-[#B8B8B8] text-sm sm:text-[15px] leading-[1.8] font-light">
              The Golden Fork was born from a simple belief — that food brings people together. With
              a passion for culinary excellence and a love for hospitality, we create memorable
              dining experiences rooted in heritage flavours, seasonal produce, and warm golden
              ambience.
            </p>
            <p className="mt-4 text-[#B8B8B8] text-sm sm:text-[15px] leading-[1.8] font-light">
              Every evening, our kitchen honours time-tested Indian and global craft, pairing
              aromatic spices with contemporary presentation and attentive service that feels like
              home.
            </p>
            <div className="mt-8">
              <Button to="#achievements" size="md">
                Our Journey
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>

          {/* Right Arched Interior Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-2xl">
              {/* Thin offset decorative gold arch frame */}
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-t-[999px] rounded-b-2xl border border-[#D4A853]/30 pointer-events-none"
              />
              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-2xl border border-[#D4A853]/45 aspect-[16/11] bg-[#141414]">
                <img
                  src={aboutInteriorImg}
                  alt="The Golden Fork luxury dining interior with warm golden lighting"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/55 via-transparent to-[#0B0B0B]/15 pointer-events-none" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Achievements Bar */}
      <section
        id="achievements"
        className="mt-20 sm:mt-24 bg-[#141414] border-y border-[#38332B]/70"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            {ACHIEVEMENTS.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-3">{renderIcon(stat.iconType)}</div>
                <p className="font-serif text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                  <AnimatedCounter
                    target={stat.target}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#B8B8B8] font-light tracking-wide">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Meet Our Chefs */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-20 sm:pt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Heading + 3 Circular Chef Portraits */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65 }}
            >
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-medium text-white">
                Meet Our Chefs
              </h2>
              <p className="mt-2 text-[#B8B8B8] text-sm sm:text-base font-light">
                Passionate chefs. Extraordinary creations.
              </p>
            </motion.div>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-7">
              {CHEFS_DATA.map((chef, idx) => (
                <motion.div
                  key={chef.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="w-36 h-36 sm:w-32 sm:h-32 xl:w-40 xl:h-40 rounded-full p-1.5 border-2 border-[#D4A853]/80 group-hover:border-[#F5BD63] transition-colors duration-300 bg-[#141414]">
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <img
                        src={chef.image}
                        alt={chef.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-108"
                      />
                    </div>
                  </div>
                  <h3 className="mt-4 font-serif text-lg text-white group-hover:text-[#F5BD63] transition-colors">
                    {chef.name}
                  </h3>
                  <p className="text-xs text-[#D4A853] font-medium tracking-wide mt-0.5">
                    {chef.role}
                  </p>
                  <p className="mt-2 text-xs text-[#B8B8B8] font-light leading-relaxed max-w-[210px]">
                    {chef.bio}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Dramatic Chef Cooking Photograph */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden border border-[#38332B] hover:border-[#D4A853]/60 transition-colors duration-300 aspect-[4/3] bg-[#141414]">
              <img
                src={chefFlamesImg}
                alt="Executive chef preparing a signature dish in warm kitchen lighting"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/70 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-5 right-5">
                <p className="font-serif italic text-sm text-[#F5BD63]">
                  &ldquo;Crafted with fire, patience, and reverence for every ingredient.&rdquo;
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
