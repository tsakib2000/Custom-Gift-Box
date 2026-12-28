import type { GiftBox } from "@/lib/gift-box";

export const STEPS = [
  { href: "/custom-box", label: "Choose Box" },
  { href: "/custom-box/items", label: "Choose Items" },
  { href: "/custom-box/card", label: "Choose Card" },
  { href: "/custom-box/review", label: "Review" },
] as const;

/** What to tell visitors when a step has nothing chosen yet. */
export const STEP_HINTS = [
  "Choose a box to continue.",
  "Add at least one gift to continue.",
  "Choose a card to continue.",
] as const;

/** Index of the first step with nothing chosen, or the review step when all are done. */
export function getFirstOpenStep({ box, gifts, card }: GiftBox): number {
  if (!box) return 0;
  if (gifts.length === 0) return 1;
  return card ? 3 : 2;
}

/** A step opens once every step before it has something chosen. */
export function canOpenStep(index: number, giftBox: GiftBox): boolean {
  return index <= getFirstOpenStep(giftBox);
}
