import type { GiftBox } from "@/lib/gift-box";

export const STEPS = [
  { href: "/custom-box", label: "Choose Box" },
  { href: "/custom-box/items", label: "Choose Items" },
  { href: "/custom-box/card", label: "Choose Card" },
  { href: "/custom-box/review", label: "Review" },
] as const;

/** Items and card need a box; review needs a card too. */
export function canOpenStep(index: number, giftBox: GiftBox): boolean {
  if (index === 0) return true;
  if (!giftBox.box) return false;
  return index < 3 || giftBox.card !== null;
}
