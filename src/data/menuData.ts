import truffleMushroomSoupImg from '@/assets/truffle-mushroom-soup.jpg';
import garlicBreadImg from '@/assets/garlic-bread.jpg';
import caesarSaladImg from '@/assets/caesar-salad.jpg';
import chickenWingsImg from '@/assets/chicken-wings.jpg';
import paneerTikkaImg from '@/assets/paneer-tikka.jpg';
import butterChickenImg from '@/assets/butter-chicken.jpg';
import vegBiryaniImg from '@/assets/veg-biryani.jpg';
import chickenBiryaniImg from '@/assets/chicken-biryani.jpg';
import lavaCakeImg from '@/assets/lava-cake.jpg';
import gulabJamunImg from '@/assets/gulab-jamun.jpg';
import tiramisuImg from '@/assets/tiramisu.jpg';
import rasmalaiImg from '@/assets/rasmalai.jpg';
import oldFashionedImg from '@/assets/old-fashioned.jpg';
import mangoElixirImg from '@/assets/mango-elixir.jpg';
import espressoMartiniImg from '@/assets/espresso-martini.jpg';
import roseFizzImg from '@/assets/rose-fizz.jpg';
import type { MenuCategory, MenuItem } from '@/types';

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Starters',
  'Main Course',
  'Desserts',
  'Beverages',
];

export const MENU_ITEMS: MenuItem[] = [
  // Row 1 — Exact featured Starters from reference
  {
    id: 'truffle-mushroom-soup',
    name: 'Truffle Mushroom Soup',
    description: 'Creamy soup with truffle oil',
    price: 349,
    category: 'Starters',
    isVeg: true,
    image: truffleMushroomSoupImg,
    featured: true,
  },
  {
    id: 'garlic-bread',
    name: 'Garlic Bread',
    description: 'Buttery bread with herbs',
    price: 249,
    category: 'Starters',
    isVeg: true,
    image: garlicBreadImg,
    featured: true,
  },
  {
    id: 'caesar-salad',
    name: 'Caesar Salad',
    description: 'Fresh veggies and dressing',
    price: 299,
    category: 'Starters',
    isVeg: true,
    image: caesarSaladImg,
    featured: true,
  },
  {
    id: 'chicken-wings',
    name: 'Chicken Wings',
    description: 'Spicy and crispy wings',
    price: 399,
    category: 'Starters',
    isVeg: false,
    image: chickenWingsImg,
    featured: true,
  },

  // Row 2 — Exact featured Main Course from reference
  {
    id: 'paneer-tikka',
    name: 'Paneer Tikka',
    description: 'Smoky grilled paneer',
    price: 399,
    category: 'Main Course',
    isVeg: true,
    image: paneerTikkaImg,
    featured: true,
    chefSpecial: true,
  },
  {
    id: 'butter-chicken',
    name: 'Butter Chicken',
    description: 'Rich and creamy curry',
    price: 499,
    category: 'Main Course',
    isVeg: false,
    image: butterChickenImg,
    featured: true,
    chefSpecial: true,
  },
  {
    id: 'veg-biryani',
    name: 'Veg Biryani',
    description: 'Aromatic rice dish',
    price: 449,
    category: 'Main Course',
    isVeg: true,
    image: vegBiryaniImg,
    featured: true,
  },
  {
    id: 'chicken-biryani',
    name: 'Chicken Biryani',
    description: 'Royal flavour',
    price: 549,
    category: 'Main Course',
    isVeg: false,
    image: chickenBiryaniImg,
    featured: true,
    chefSpecial: true,
  },

  // Row 3 — Desserts
  {
    id: 'molten-lava-cake',
    name: 'Molten Lava Cake',
    description: 'Warm dark chocolate fondant',
    price: 349,
    category: 'Desserts',
    isVeg: true,
    image: lavaCakeImg,
  },
  {
    id: 'gulab-jamun',
    name: 'Berry Cream Crêpes',
    description: 'Whipped cream & fresh berries',
    price: 279,
    category: 'Desserts',
    isVeg: true,
    image: gulabJamunImg,
  },
  {
    id: 'classic-tiramisu',
    name: 'Classic Tiramisu',
    description: 'Espresso mascarpone layers',
    price: 399,
    category: 'Desserts',
    isVeg: true,
    image: tiramisuImg,
  },
  {
    id: 'saffron-rasmalai',
    name: 'Blueberry Cheesecake',
    description: 'Velvety cheesecake & berry compote',
    price: 329,
    category: 'Desserts',
    isVeg: true,
    image: rasmalaiImg,
  },

  // Row 4 — Beverages
  {
    id: 'smoked-old-fashioned',
    name: 'Smoked Old Fashioned',
    description: 'Amber spiced citrus blend',
    price: 499,
    category: 'Beverages',
    isVeg: true,
    image: oldFashionedImg,
  },
  {
    id: 'mango-saffron-elixir',
    name: 'Berry Lime Cooler',
    description: 'Chilled blackberry & lime sparkler',
    price: 249,
    category: 'Beverages',
    isVeg: true,
    image: mangoElixirImg,
  },
  {
    id: 'masala-chai-martini',
    name: 'Espresso Velvet Pour',
    description: 'Roasted espresso & warm spice',
    price: 449,
    category: 'Beverages',
    isVeg: true,
    image: espressoMartiniImg,
  },
  {
    id: 'rose-berry-fizz',
    name: 'Botanical Citrus Fizz',
    description: 'Citrus, mint & hibiscus infusion',
    price: 279,
    category: 'Beverages',
    isVeg: true,
    image: roseFizzImg,
  },
];
