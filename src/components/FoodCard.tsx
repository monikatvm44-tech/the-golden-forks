import { motion } from 'framer-motion';
import type { MenuItem } from '@/types';

interface FoodCardProps {
  item: MenuItem;
  index?: number;
}

export default function FoodCard({ item, index = 0 }: FoodCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group bg-[#171717] border border-[#38332B] hover:border-[#D4A853]/75 rounded-2xl overflow-hidden transition-colors duration-300 flex flex-col h-full"
    >
      {/* Food Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141414]">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/65 via-transparent to-transparent pointer-events-none" />
        {item.chefSpecial && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0B0B0B]/80 backdrop-blur-sm border border-[#D4A853]/60 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F5BD63]">
            Chef&apos;s Pick
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
        <div>
          <h3 className="font-serif text-lg sm:text-[19px] font-medium text-white group-hover:text-[#F5BD63] transition-colors duration-300 leading-snug">
            {item.name}
          </h3>
          <p className="mt-1 text-xs sm:text-[13px] text-[#B8B8B8] font-light leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#38332B]/50 flex items-center justify-between">
          <span className="text-[#F5BD63] font-semibold text-base sm:text-[17px] tracking-wide">
            ₹{item.price}
          </span>

          {/* Veg / Non-Veg dietary indicator */}
          <span
            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            aria-label={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            className={`inline-flex items-center justify-center w-5 h-5 rounded-[4px] border ${
              item.isVeg ? 'border-[#238636] bg-[#238636]/10' : 'border-[#E53935] bg-[#E53935]/10'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                item.isVeg ? 'bg-[#238636]' : 'bg-[#E53935]'
              }`}
            />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
