
import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MENU_CATEGORIES, MENU_ITEMS } from '@/data/menuData';
import type { MenuCategory, MenuItem } from '@/types';
import { supabase } from '@/lib/supabase';
import FoodCard from '@/components/FoodCard';
import SectionHeading from '@/components/SectionHeading';

function BotanicalAccent({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 220 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none hidden md:block absolute top-10 w-44 lg:w-60 text-[#D4A853]/18 ${
        side === 'left'
          ? 'left-0 -translate-x-8'
          : 'right-0 translate-x-8 -scale-x-100'
      }`}
    >
      <path d="M15 320C50 250 85 170 155 40" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M62 230C36 218 22 198 18 175C42 182 60 198 62 230Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M78 195C108 195 130 182 145 162C118 158 94 170 78 195Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M104 146C78 134 64 114 60 90C84 98 102 114 104 146Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M122 108C152 108 174 95 188 76C162 72 138 84 122 108Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M142 68C124 52 118 32 122 14C140 26 148 44 142 68Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M38 278C68 282 90 272 106 254C80 248 56 258 38 278Z" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

export default function Menu() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');

  // Existing menu data acts as a fallback and provides local food images.
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);

  // Fetch available menu items from Supabase.
  useEffect(() => {
    let isMounted = true;

    async function fetchMenuItems() {
      if (!supabase) {
        console.warn('Supabase is not configured. Showing local menu data.');
        return;
      }

      const { data, error } = await supabase
        .from('menu_items')
        .select(
          'id, name, description, category, image_url, price, is_available'
        )
        .eq('is_available', true);

      if (error) {
        console.error('Menu fetch error:', error.message);
        return;
      }

      if (!isMounted || !data || data.length === 0) {
        return;
      }

      const formattedItems: MenuItem[] = data.map((row) => {
        // Match database items with local data to preserve images and labels.
        const localItem = MENU_ITEMS.find(
          (item) => item.id === row.id || item.name === row.name
        );

        return {
          id: row.id,
          name: row.name,
          description: row.description ?? localItem?.description ?? '',
          price: Number(row.price),
          category: row.category as MenuItem['category'],
          isVeg: localItem?.isVeg ?? false,
          image: localItem?.image ?? row.image_url ?? '',
          featured: localItem?.featured ?? false,
          chefSpecial: localItem?.chefSpecial ?? false,
        };
      });

      if (isMounted) {
        setMenuItems(formattedItems);
        console.log('Menu items loaded from Supabase:', formattedItems);
      }
    }

    fetchMenuItems();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return menuItems;

    return menuItems.filter(
      (item) => item.category === activeCategory
    );
  }, [activeCategory, menuItems]);

  return (
    <section className="relative min-h-screen bg-[#0B0B0B] pt-28 pb-24 overflow-hidden">
      <BotanicalAccent side="left" />
      <BotanicalAccent side="right" />

      <div className="ambient-gold-glow w-[520px] h-[520px] absolute -top-40 left-1/2 -translate-x-1/2 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <SectionHeading
          title="Our Menu"
          subtitle="A delightful journey of flavours"
          align="center"
        />

        {/* Category Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          role="tablist"
          aria-label="Menu categories"
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5"
        >
          {MENU_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;

            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative px-5 sm:px-7 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-colors duration-300 cursor-pointer ${
                  isActive
                    ? 'text-[#14110B]'
                    : 'text-[#E5E5E5] border border-[#38332B] hover:border-[#D4A853]/70 hover:text-[#F5BD63] bg-[#141414]/80'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="menu-filter-pill"
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#E6B85C] to-[#D4A853] -z-10"
                  />
                )}

                {category}
              </button>
            );
          })}
        </motion.div>

        {/* Legend bar */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#B8B8B8] border-b border-[#38332B]/40 pb-3">
          <span>
            Showing{' '}
            <strong className="text-[#F5BD63] font-medium">
              {filteredItems.length}
            </strong>{' '}
            {filteredItems.length === 1 ? 'dish' : 'dishes'}
            {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
          </span>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-[3px] border border-[#238636] flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#238636]" />
              </span>
              Veg
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-[3px] border border-[#E53935] flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E53935]" />
              </span>
              Non-Veg
            </span>
          </div>
        </div>

        {/* Menu Grid */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <FoodCard key={item.id} item={item} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Note */}
        <p className="mt-14 text-center text-xs text-[#8E8A82]">
          All prices are in INR and exclusive of applicable taxes. Please
          inform your server of any food allergies.
        </p>
      </div>
    </section>
  );
}
