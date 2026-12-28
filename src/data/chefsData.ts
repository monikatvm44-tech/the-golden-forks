import chef1Img from '@/assets/chef-1.jpg';
import chef2Img from '@/assets/chef-2.jpg';
import chef3Img from '@/assets/chef-3.jpg';
import type { Chef } from '@/types';

export const CHEFS_DATA: Chef[] = [
  {
    id: 'arjun-mehta',
    name: 'Chef Arjun Mehta',
    role: 'Executive Chef',
    specialty: 'Contemporary Indian & Open-Fire',
    image: chef1Img,
    bio: 'With 15 years across celebrated fine-dining kitchens, Arjun blends heritage Indian spices with modern fire-kissed precision.',
  },
  {
    id: 'ananya-rao',
    name: 'Chef Ananya Rao',
    role: 'Head Pastry Chef',
    specialty: 'Artisanal Desserts & Saffron Infusions',
    image: chef2Img,
    bio: 'Ananya crafts delicate plated desserts uniting classic French patisserie technique with warm nostalgic Indian aromatics.',
  },
  {
    id: 'vikram-nair',
    name: 'Chef Vikram Nair',
    role: 'Sous Chef',
    specialty: 'Coastal Flavours & Tandoor Craft',
    image: chef3Img,
    bio: 'Vikram champions seasonal coastal produce and slow-roasted spice blends that define our signature tasting plates.',
  },
];
