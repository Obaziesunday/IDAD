// =====================================================================
// THE 8 CATEGORIES (tiles on the home screen, in this order)
// =====================================================================
// The words people see (names, examples) live in src/messages/*.json.
// Here we only keep the slug, the icon and the tile colour.
// Icons come from https://lucide.dev/icons
// =====================================================================

import {
  Car,
  Sofa,
  WashingMachine,
  Smartphone,
  Wrench,
  Plug,
  Leaf,
  Hammer,
  type LucideIcon,
} from "lucide-react";

export type Category = {
  slug: string;
  order: number;
  iconName: string;
  Icon: LucideIcon;
  tile: string; // tile background + icon colour
  // Extra English words that should find this category in search
  keywords: string[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "vehicles", order: 1, iconName: "Car", Icon: Car,
    tile: "bg-sky-50 text-sky-700 border-sky-100",
    keywords: ["car", "tyre", "tire", "flat", "puncture", "battery", "jump", "oil", "bike", "chain", "motorbike", "bulb"],
  },
  {
    slug: "furniture", order: 2, iconName: "Sofa", Icon: Sofa,
    tile: "bg-amber-50 text-amber-700 border-amber-100",
    keywords: ["flat pack", "ikea", "shelf", "picture", "drill", "chair", "wardrobe", "handle", "wobbly"],
  },
  {
    slug: "appliances", order: 3, iconName: "WashingMachine", Icon: WashingMachine,
    tile: "bg-violet-50 text-violet-700 border-violet-100",
    keywords: ["boiler", "l2", "f22", "e119", "error", "code", "washing", "fridge", "oven", "kettle", "hoover", "vacuum", "microwave", "dryer", "hot water", "cold water"],
  },
  {
    slug: "gadgets", order: 4, iconName: "Smartphone", Icon: Smartphone,
    tile: "bg-indigo-50 text-indigo-700 border-indigo-100",
    keywords: ["phone", "laptop", "charging", "wifi", "internet", "router", "tv", "printer", "bluetooth", "smart plug"],
  },
  {
    slug: "plumbing", order: 5, iconName: "Wrench", Icon: Wrench,
    tile: "bg-cyan-50 text-cyan-700 border-cyan-100",
    keywords: ["radiator", "bleed", "sink", "blocked", "toilet", "tap", "drip", "leak", "shower", "drain", "stopcock", "pressure", "water"],
  },
  {
    slug: "electrics", order: 6, iconName: "Plug", Icon: Plug,
    tile: "bg-yellow-50 text-yellow-700 border-yellow-100",
    keywords: ["plug", "fuse", "bulb", "light", "socket", "switch", "power", "electric"],
  },
  {
    slug: "garden", order: 7, iconName: "Leaf", Icon: Leaf,
    tile: "bg-green-50 text-green-700 border-green-100",
    keywords: ["lawn", "mow", "mower", "grass", "hedge", "fence", "gutter", "shed", "weed", "garden"],
  },
  {
    slug: "everyday", order: 8, iconName: "Hammer", Icon: Hammer,
    tile: "bg-rose-50 text-rose-700 border-rose-100",
    keywords: ["button", "sew", "zip", "shoe", "glue", "patch", "glasses", "bag", "stain", "iron", "shirt"],
  },
];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
