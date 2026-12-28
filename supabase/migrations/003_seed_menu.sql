
-- =============================================================================
-- The Golden Fork — Migration 003: Seed Initial Menu Items
-- 16 Initial Menu Items
--
-- Prerequisites:
-- Migration 004 must add the required menu_items columns:
-- slug, is_veg, image_path, is_featured,
-- is_chef_special, sort_order.
--
-- Safe to re-run:
-- 1. Checks existing records by slug and name.
-- 2. Uses the matching partial unique index predicate.
-- 3. Does not update or overwrite existing menu items.
-- =============================================================================


WITH seed_data (
  slug,
  name,
  description,
  price,
  category,
  is_veg,
  image_url,
  image_path,
  is_featured,
  is_chef_special,
  is_available,
  sort_order
) AS (

  VALUES

  -- ---------------------------------------------------------------------------
  -- STARTERS
  -- ---------------------------------------------------------------------------

  (
    'truffle-mushroom-soup',
    'Truffle Mushroom Soup',
    'Creamy soup with truffle oil',
    349,
    'Starters',
    true,
    null,
    null,
    true,
    false,
    true,
    1
  ),

  (
    'garlic-bread',
    'Garlic Bread',
    'Buttery bread with herbs',
    249,
    'Starters',
    true,
    null,
    null,
    true,
    false,
    true,
    2
  ),

  (
    'caesar-salad',
    'Caesar Salad',
    'Fresh veggies and dressing',
    299,
    'Starters',
    true,
    null,
    null,
    true,
    false,
    true,
    3
  ),

  (
    'chicken-wings',
    'Chicken Wings',
    'Spicy and crispy wings',
    399,
    'Starters',
    false,
    null,
    null,
    true,
    false,
    true,
    4
  ),


  -- ---------------------------------------------------------------------------
  -- MAIN COURSE
  -- ---------------------------------------------------------------------------

  (
    'paneer-tikka',
    'Paneer Tikka',
    'Smoky grilled paneer',
    399,
    'Main Course',
    true,
    null,
    null,
    true,
    true,
    true,
    5
  ),

  (
    'butter-chicken',
    'Butter Chicken',
    'Rich and creamy curry',
    499,
    'Main Course',
    false,
    null,
    null,
    true,
    true,
    true,
    6
  ),

  (
    'veg-biryani',
    'Veg Biryani',
    'Aromatic rice dish',
    449,
    'Main Course',
    true,
    null,
    null,
    true,
    false,
    true,
    7
  ),

  (
    'chicken-biryani',
    'Chicken Biryani',
    'Royal flavour',
    549,
    'Main Course',
    false,
    null,
    null,
    true,
    true,
    true,
    8
  ),


  -- ---------------------------------------------------------------------------
  -- DESSERTS
  -- ---------------------------------------------------------------------------

  (
    'molten-lava-cake',
    'Molten Lava Cake',
    'Warm dark chocolate fondant',
    349,
    'Desserts',
    true,
    null,
    null,
    false,
    false,
    true,
    9
  ),

  (
    'gulab-jamun',
    'Berry Cream Crêpes',
    'Whipped cream & fresh berries',
    279,
    'Desserts',
    true,
    null,
    null,
    false,
    false,
    true,
    10
  ),

  (
    'classic-tiramisu',
    'Classic Tiramisu',
    'Espresso mascarpone layers',
    399,
    'Desserts',
    true,
    null,
    null,
    false,
    false,
    true,
    11
  ),

  (
    'saffron-rasmalai',
    'Blueberry Cheesecake',
    'Velvety cheesecake & berry compote',
    329,
    'Desserts',
    true,
    null,
    null,
    false,
    false,
    true,
    12
  ),


  -- ---------------------------------------------------------------------------
  -- BEVERAGES
  -- ---------------------------------------------------------------------------

  (
    'smoked-old-fashioned',
    'Smoked Old Fashioned',
    'Amber spiced citrus blend',
    499,
    'Beverages',
    true,
    null,
    null,
    false,
    false,
    true,
    13
  ),

  (
    'mango-saffron-elixir',
    'Berry Lime Cooler',
    'Chilled blackberry & lime sparkler',
    249,
    'Beverages',
    true,
    null,
    null,
    false,
    false,
    true,
    14
  ),

  (
    'masala-chai-martini',
    'Espresso Velvet Pour',
    'Roasted espresso & warm spice',
    449,
    'Beverages',
    true,
    null,
    null,
    false,
    false,
    true,
    15
  ),

  (
    'rose-berry-fizz',
    'Botanical Citrus Fizz',
    'Citrus, mint & hibiscus infusion',
    279,
    'Beverages',
    true,
    null,
    null,
    false,
    false,
    true,
    16
  )

)

-- ---------------------------------------------------------------------------
-- INSERT MENU ITEMS WITHOUT DUPLICATING EXISTING RECORDS
-- ---------------------------------------------------------------------------

INSERT INTO public.menu_items (
  slug,
  name,
  description,
  price,
  category,
  is_veg,
  image_url,
  image_path,
  is_featured,
  is_chef_special,
  is_available,
  sort_order
)

SELECT
  seed.slug,
  seed.name,
  seed.description,
  seed.price,
  seed.category,
  seed.is_veg,
  seed.image_url,
  seed.image_path,
  seed.is_featured,
  seed.is_chef_special,
  seed.is_available,
  seed.sort_order

FROM seed_data AS seed

WHERE NOT EXISTS (

  SELECT 1
  FROM public.menu_items AS existing

  WHERE existing.slug = seed.slug

     OR lower(trim(existing.name)) =
        lower(trim(seed.name))

)

-- Matches the partial unique index created in Migration 004.

ON CONFLICT (slug)
WHERE slug IS NOT NULL
DO NOTHING;


-- =============================================================================
-- MIGRATION 003 COMPLETE
-- =============================================================================
