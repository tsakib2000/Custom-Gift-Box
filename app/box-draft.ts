import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GiftBoxDraft } from "@/lib/gift-box";

type BoxDraftState = GiftBoxDraft & {
  /** False until the saved draft has been read from the browser. */
  hydrated: boolean;
  setBox: (box: NonNullable<GiftBoxDraft["box"]>) => void;
  setCard: (card: NonNullable<GiftBoxDraft["card"]>) => void;
  /** A quantity of 0 removes the gift. */
  setGift: (variantId: string, quantity: number) => void;
  reset: () => void;
};

const EMPTY: GiftBoxDraft = { box: null, gifts: [], card: null };

export const useBoxDraft = create<BoxDraftState>()(
  persist(
    (set) => ({
      ...EMPTY,
      hydrated: false,
      setBox: (box) => set({ box }),
      setCard: (card) => set({ card }),
      setGift: (variantId, quantity) =>
        set((state) => {
          const exists = state.gifts.some((g) => g.variantId === variantId);
          if (quantity <= 0) {
            return { gifts: state.gifts.filter((g) => g.variantId !== variantId) };
          }
          return {
            gifts: exists
              ? state.gifts.map((g) =>
                  g.variantId === variantId ? { variantId, quantity } : g,
                )
              : [...state.gifts, { variantId, quantity }],
          };
        }),
      reset: () => set(EMPTY),
    }),
    {
      name: "gift-box-draft",
      partialize: ({ box, gifts, card }) => ({ box, gifts, card }),
      // Read after mount (see BuilderProvider) so server and browser HTML match.
      skipHydration: true,
      onRehydrateStorage: () => () => useBoxDraft.setState({ hydrated: true }),
    },
  ),
);
