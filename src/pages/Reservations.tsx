import { motion } from 'framer-motion';
import { Clock, MapPin, Phone } from 'lucide-react';
import ReservationForm from '@/components/ReservationForm';
import SectionHeading from '@/components/SectionHeading';
import reservationTableImg from '@/assets/reservation-table.jpg';

export default function Reservations() {
  return (
    <section className="relative min-h-screen bg-[#0B0B0B] pt-28 pb-20 overflow-hidden">
      <div className="ambient-gold-glow w-[520px] h-[520px] absolute -top-20 -right-24 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <SectionHeading
          title="Reserve a Table"
          subtitle="Book your perfect dining experience"
          align="left"
        />

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left: Reservation Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col justify-between"
          >
            <ReservationForm />

            {/* Helpful dining notes */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#B8B8B8]">
              <div className="flex items-center gap-2.5 bg-[#141414] border border-[#38332B]/70 rounded-xl px-3.5 py-3">
                <Clock className="w-4 h-4 text-[#D4A853] shrink-0" />
                <span>Open Daily · 11 AM – 11 PM</span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#141414] border border-[#38332B]/70 rounded-xl px-3.5 py-3">
                <Phone className="w-4 h-4 text-[#D4A853] shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2.5 bg-[#141414] border border-[#38332B]/70 rounded-xl px-3.5 py-3">
                <MapPin className="w-4 h-4 text-[#D4A853] shrink-0" />
                <span className="truncate">Gourmet Street, Chennai</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Cinematic Candlelit Visual + Gold Script */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full min-h-[420px] lg:min-h-full rounded-2xl overflow-hidden border border-[#38332B]/80 bg-[#0B0B0B]">
              <img
                src={reservationTableImg}
                alt="Candlelit luxury table with wine glasses at The Golden Fork"
                className="w-full h-full object-cover brightness-[0.65] contrast-[1.08]"
              />
              {/* Deep dark vignette fading top cleanly for gold script */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0B] via-[#0B0B0B]/55 to-[#0B0B0B]/30 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B]/60 via-transparent to-transparent pointer-events-none" />

              {/* Elegant Handwritten Script matching reference */}
              <div className="absolute top-10 sm:top-14 left-6 right-6 text-center lg:text-left lg:pl-4 pointer-events-none select-none">
                <p
                  className="text-5xl sm:text-6xl xl:text-[68px] leading-[1.05] text-[#E6BA62] drop-shadow-[0_2px_18px_rgba(212,168,83,0.3)] -rotate-6"
                  style={{ fontFamily: "'Great Vibes', 'Alex Brush', cursive" }}
                >
                  Good Food
                  <br />
                  <span className="inline-block ml-6 sm:ml-10">Good Mood</span>
                </p>
              </div>

              {/* Bottom caption */}
              <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-white/80">
                <span className="font-serif italic text-[#F5BD63] text-sm">
                  Candlelit Evening Seating
                </span>
                <span className="px-3 py-1 rounded-full bg-[#0B0B0B]/70 border border-[#D4A853]/40 text-[#F5BD63]">
                  Private Booths Available
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
