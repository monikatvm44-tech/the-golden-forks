import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  ChefHat,
  Flame,
  HeartHandshake,
  Leaf,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react';
import Button from '@/components/Button';
import FoodCard from '@/components/FoodCard';
import SectionHeading from '@/components/SectionHeading';
import { MENU_ITEMS } from '@/data/menuData';
import { TESTIMONIALS_DATA } from '@/data/testimonialsData';
import heroSteakImg from '@/assets/hero-steak.jpg';
import aboutInteriorImg from '@/assets/about-interior.jpg';
import chefFlamesImg from '@/assets/chef-flames.jpg';
import galleryDiningImg from '@/assets/gallery-dining.jpg';
import galleryInterior2Img from '@/assets/gallery-interior2.jpg';
import galleryWineImg from '@/assets/gallery-wine.jpg';
import contactDishImg from '@/assets/contact-dish.jpg';
import reservationTableImg from '@/assets/reservation-table.jpg';

const WHY_CHOOSE_US = [
  {
    icon: Leaf,
    title: 'Finest Ingredients',
    description: 'Locally sourced seasonal produce paired with hand-roasted single-origin spices.',
  },
  {
    icon: ChefHat,
    title: 'Master Culinary Team',
    description: 'Award-winning chefs uniting timeless heritage craft with modern fine-dining artistry.',
  },
  {
    icon: Sparkles,
    title: 'Golden Ambience',
    description: 'Candlelit interiors, warm brass illumination, and an intimate atmosphere built for memory.',
  },
  {
    icon: HeartHandshake,
    title: 'Warm Hospitality',
    description: 'Unrushed, attentive service tailored gracefully around every celebration and gathering.',
  },
];

const GALLERY_IMAGES = [
  { src: aboutInteriorImg, alt: 'The Golden Fork warm brass dining hall', span: 'md:col-span-2 md:row-span-2' },
  { src: galleryDiningImg, alt: 'Fine dining table service and wine pairing', span: '' },
  { src: galleryInterior2Img, alt: 'Golden lantern evening ambience', span: '' },
  { src: galleryWineImg, alt: 'Evening bar lounge lighting', span: '' },
  { src: contactDishImg, alt: 'Artfully plated signature main course', span: '' },
];

export default function Home() {
  const featuredDishes = [
    MENU_ITEMS[0], // Truffle Mushroom Soup
    MENU_ITEMS[4], // Paneer Tikka
    MENU_ITEMS[5], // Butter Chicken
    MENU_ITEMS[7], // Chicken Biryani
  ];

  const scrollToNext = () => {
    const el = document.getElementById('our-story-preview');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#0B0B0B] text-white overflow-hidden">
      {/* 1. FULL-SCREEN HERO SECTION */}
      <section className="relative min-h-screen w-full flex items-center bg-[#0B0B0B] overflow-hidden">
        {/* Background Steak & Fine Dining Photograph */}
        <motion.div
          initial={{ scale: 1.06, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={heroSteakImg}
            alt="Signature seared steak plated in warm golden fine-dining lighting"
            className="w-full h-full object-cover object-[72%_55%]"
          />
          {/* Cinematic dark overlays matching reference image */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/82 to-[#0B0B0B]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]/55" />
          {/* Warm golden ambient spotlight */}
          <div
            aria-hidden="true"
            className="absolute top-1/4 right-1/4 w-[520px] h-[520px] rounded-full bg-[#D4A853]/12 blur-[120px] pointer-events-none"
          />
        </motion.div>

        {/* Left-Aligned Hero Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-28 pb-24">
          <div className="max-w-xl">
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[78px] font-medium leading-[1.06] tracking-[-0.01em]"
            >
              <span className="block text-white">Taste the</span>
              <span className="block text-[#E6B966] mt-1">Extraordinary</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-[#D4D0C8] text-base sm:text-lg font-light leading-relaxed max-w-md"
            >
              Discover unforgettable flavours crafted with passion, tradition and the finest
              ingredients.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Button to="/menu" size="lg">
                Explore Menu
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button to="/reservations" variant="outline" size="lg">
                Reserve a Table
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Bottom-left Animated Scroll Down Indicator */}
        <motion.button
          type="button"
          onClick={scrollToNext}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          aria-label="Scroll down to discover our story"
          className="absolute bottom-8 left-5 sm:left-8 lg:left-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] z-10 inline-flex items-center gap-3 text-xs sm:text-sm text-[#D4D0C8] hover:text-[#F5BD63] transition-colors cursor-pointer"
        >
          <span className="w-5 h-8 rounded-full border border-[#D4A853]/70 flex items-start justify-center p-1">
            <motion.span
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="w-1 h-2 rounded-full bg-[#F5BD63]"
            />
          </span>
          <span className="tracking-wide font-light">Scroll Down</span>
        </motion.button>
      </section>

      {/* 2. OUR STORY PREVIEW */}
      <section id="our-story-preview" className="relative py-20 sm:py-28 bg-[#0B0B0B]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75 }}
              className="lg:col-span-5"
            >
              <span className="font-serif text-lg sm:text-xl text-[#D4A853]">Our Story</span>
              <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-white leading-[1.12]">
                A Legacy of <span className="text-[#D4A853]">Fine Dining</span>
              </h2>
              <p className="mt-5 text-[#B8B8B8] text-sm sm:text-[15px] leading-[1.8] font-light">
                Born from a belief that great food gathers hearts around one table, The Golden Fork
                pairs warm Indian culinary heritage with contemporary artistry. Every spice is
                roasted fresh, every sauce slow-simmered to velvet perfection.
              </p>
              <div className="mt-7 flex items-center gap-8 border-t border-[#38332B]/70 pt-6">
                <div>
                  <p className="font-serif text-2xl sm:text-3xl text-[#F5BD63]">5+</p>
                  <p className="text-xs text-[#B8B8B8] mt-0.5">Years of Craft</p>
                </div>
                <span className="w-px h-10 bg-[#38332B]" aria-hidden="true" />
                <div>
                  <p className="font-serif text-2xl sm:text-3xl text-[#F5BD63]">50K+</p>
                  <p className="text-xs text-[#B8B8B8] mt-0.5">Guests Welcomed</p>
                </div>
                <span className="w-px h-10 bg-[#38332B]" aria-hidden="true" />
                <div>
                  <p className="font-serif text-2xl sm:text-3xl text-[#F5BD63]">4.8★</p>
                  <p className="text-xs text-[#B8B8B8] mt-0.5">Guest Rating</p>
                </div>
              </div>
              <div className="mt-8">
                <Button to="/about" variant="outline" size="md">
                  Read Our Story
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7 flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-xl">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2.5 rounded-t-[999px] rounded-b-2xl border border-[#D4A853]/30 pointer-events-none"
                />
                <div className="overflow-hidden rounded-t-[999px] rounded-b-2xl border border-[#D4A853]/45 aspect-[16/11] bg-[#141414]">
                  <img
                    src={aboutInteriorImg}
                    alt="Warm golden dining room at The Golden Fork"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED DISHES */}
      <section className="py-20 sm:py-24 bg-[#141414] border-y border-[#38332B]/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Signature Plates"
              title="Featured"
              goldTitle="Dishes"
              subtitle="Handpicked favourites cherished by our guests evening after evening."
              align="left"
              size="md"
            />
            <Button to="/menu" variant="outline" size="md">
              View Full Menu
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {featuredDishes.map((item, idx) => (
              <FoodCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. CHEF'S SPECIAL */}
      <section className="py-20 sm:py-28 bg-[#0B0B0B] relative">
        <div className="ambient-gold-glow w-[520px] h-[520px] absolute top-1/2 -translate-y-1/2 -left-40 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="bg-[#141414] border border-[#D4A853]/35 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[440px]">
              <img
                src={chefFlamesImg}
                alt="Executive chef preparing The Golden Fork tasting special"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#141414]/80 via-transparent to-transparent" />
            </div>

            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#F5BD63] mb-4">
                <Flame className="w-4 h-4" />
                Chef&apos;s Special
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-medium text-white leading-[1.15]">
                Royal Chicken <span className="text-[#D4A853]">Biryani</span>
              </h2>
              <p className="mt-4 text-[#B8B8B8] text-sm sm:text-[15px] leading-[1.8] font-light">
                Long-grain aged basmati slow-sealed over aromatic saffron, caramelized golden
                shallots, charred spice-rubbed chicken, and garden mint — finished tableside in our
                signature handi vessel.
              </p>

              <div className="mt-6 flex items-center gap-4 text-sm">
                <span className="font-serif text-2xl text-[#F5BD63] font-semibold">₹549</span>
                <span className="w-px h-5 bg-[#38332B]" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 text-xs text-[#B8B8B8]">
                  <Award className="w-4 h-4 text-[#D4A853]" />
                  Guest Favourite · 2026
                </span>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button to="/reservations" size="md">
                  Reserve for Dinner
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button to="/menu" variant="outline" size="md">
                  Explore Menu
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="py-20 sm:py-24 bg-[#141414] border-y border-[#38332B]/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="The Golden Fork Standard"
            title="Why Choose"
            goldTitle="Us"
            subtitle="Thoughtful craftsmanship in every detail, from first greeting to final course."
            size="md"
          />

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {WHY_CHOOSE_US.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: idx * 0.08 }}
                  className="bg-[#171717] border border-[#38332B] hover:border-[#D4A853]/65 rounded-2xl p-6 transition-colors duration-300 group"
                >
                  <div className="w-12 h-12 rounded-full border border-[#D4A853]/60 bg-[#D4A853]/10 flex items-center justify-center text-[#F5BD63] group-hover:bg-[#D4A853] group-hover:text-[#14110B] transition-all duration-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl text-white">{feature.title}</h3>
                  <p className="mt-2.5 text-sm text-[#B8B8B8] font-light leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER TESTIMONIALS */}
      <section className="py-20 sm:py-24 bg-[#0B0B0B]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="Guest Impressions"
            title="Customer"
            goldTitle="Testimonials"
            subtitle="Words from guests who made their evenings unforgettable with us."
            size="md"
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS_DATA.map((item, idx) => (
              <motion.blockquote
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
                className="relative bg-[#171717] border border-[#38332B] hover:border-[#D4A853]/55 rounded-2xl p-7 flex flex-col justify-between transition-colors duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-1" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#E6B85C] text-[#E6B85C]" />
                      ))}
                    </div>
                    <Quote className="w-6 h-6 text-[#D4A853]/35" />
                  </div>
                  <p className="font-serif italic text-[16px] text-white/95 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <footer className="mt-6 pt-4 border-t border-[#38332B]/60 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#F5BD63]">{item.name}</p>
                    <p className="text-xs text-[#B8B8B8]">{item.role}</p>
                  </div>
                  <span className="text-[11px] text-[#8E8A82]">{item.date}</span>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RESTAURANT GALLERY */}
      <section className="py-20 sm:py-24 bg-[#141414] border-y border-[#38332B]/50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="Atmosphere & Craft"
            title="Restaurant"
            goldTitle="Gallery"
            subtitle="A glimpse inside our candlelit dining room, cellar, and open kitchen."
            size="md"
          />

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-4 h-auto md:h-[460px]">
            {GALLERY_IMAGES.map((img, idx) => (
              <motion.div
                key={img.alt}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                className={`group relative overflow-hidden rounded-2xl border border-[#38332B] hover:border-[#D4A853]/65 transition-colors bg-[#0B0B0B] aspect-[4/3] md:aspect-auto ${img.span}`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <p className="text-xs text-[#F5BD63] tracking-wide">{img.alt}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. RESERVATION CALL-TO-ACTION */}
      <section className="relative py-24 sm:py-32 bg-[#0B0B0B] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={reservationTableImg}
            alt="Candlelit table ready for guests"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/80 to-[#0B0B0B]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-[#0B0B0B]" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <span className="font-serif italic text-xl text-[#D4A853]">Good Food, Good Mood</span>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-[54px] font-medium text-white leading-[1.12]">
            An Evening to <span className="text-[#D4A853]">Remember</span>
          </h2>
          <p className="mt-4 text-[#B8B8B8] text-sm sm:text-base font-light max-w-xl mx-auto leading-relaxed">
            Whether it is an intimate dinner for two or a lively celebration with loved ones, your
            table awaits at The Golden Fork.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Button to="/reservations" size="lg">
              Reserve Your Table
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button to="/contact" variant="outline" size="lg">
              Contact Us
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
