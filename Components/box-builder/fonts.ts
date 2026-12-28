import {
  Black_Ops_One,
  Bungee,
  Great_Vibes,
  Lusitana,
  Rubik_Spray_Paint,
} from "next/font/google";
import type { FontName } from "@/lib/gift-box";

// Not preloaded: only the chosen lettering is ever needed on screen.
const blackOpsOne = Black_Ops_One({ subsets: ["latin"], weight: ["400"], preload: false });
const bungee = Bungee({ subsets: ["latin"], weight: ["400"], preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: ["400"], preload: false });
const lusitana = Lusitana({ subsets: ["latin"], weight: ["400", "700"], preload: false });
const rubikSprayPaint = Rubik_Spray_Paint({ subsets: ["latin"], weight: ["400"], preload: false });

export const FONT_CLASSES: Record<FontName, string> = {
  "Black Ops One": blackOpsOne.className,
  Bungee: bungee.className,
  "Great Vibes": greatVibes.className,
  Lusitana: lusitana.className,
  "Rubik Spray Paint": rubikSprayPaint.className,
};
