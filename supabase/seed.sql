-- =====================================================================
-- ASK DAD - SEED THE 8 CATEGORIES
-- =====================================================================
-- Run this AFTER schema.sql. Supabase > SQL Editor > New query > paste > Run.
-- Safe to run again: it updates the rows instead of making copies.
-- The order here is the order of the tiles on the home screen.
-- icon_name is the name of the picture from https://lucide.dev/icons
-- =====================================================================

insert into public.categories (slug, name, order_index, icon_name) values
  ('vehicles',   'Vehicles',              1, 'Car'),
  ('furniture',  'House Furniture',       2, 'Sofa'),
  ('appliances', 'Home Appliances',       3, 'WashingMachine'),
  ('gadgets',    'Gadgets and Tech',      4, 'Smartphone'),
  ('plumbing',   'Plumbing and Heating',  5, 'Wrench'),
  ('electrics',  'Electrics and Lighting',6, 'Plug'),
  ('garden',     'Garden and Outdoor',    7, 'Leaf'),
  ('everyday',   'Everyday Repairs',      8, 'Hammer')
on conflict (slug) do update set
  name = excluded.name,
  order_index = excluded.order_index,
  icon_name = excluded.icon_name;
