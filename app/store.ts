import { create } from "zustand"
import {
  addGiftBoxAction,
  addToCartAction,
  clearCartAction,
  loadCartAction,
  removeFromCartAction,
  setCartQuantityAction,
  type CartActionResult,
} from "@/app/actions/cart";
import { loadCustomerAction } from "@/app/actions/customer";
import type { GiftBoxDraft } from "@/lib/gift-box";
import { notifyError, notifyWarning } from "@/lib/notify";
import type { Cart, Customer } from "@/lib/shopify/types";

type ThemeState = {
  theme: string;
  setTheme: (theme: string) => void;
};

export const useTheme = create<ThemeState>((set)=>({
theme: "light",
setTheme: (theme) => set({ theme })
}))

type AuthState = {
  /** Null when signed out, and until the first load finishes. */
  customer: Customer | null;
  loadCustomer: () => Promise<void>;
};

export const useAuth = create<AuthState>((set) => ({
  customer: null,
  loadCustomer: async () => {
    try {
      set({ customer: await loadCustomerAction() });
    } catch {
      // Offline: keep showing what we had.
    }
  },
}));

type CartState = {
  cart: Cart | null;
  isOpen: boolean;
  /** Number of cart requests in progress. */
  pending: number;
  // These resolve to false when the cart couldn't be changed.
  loadCart: () => Promise<boolean>;
  addItem: (variantId: string) => Promise<boolean>;
  addGiftBox: (draft: GiftBoxDraft) => Promise<boolean>;
  setQuantity: (lineId: string, quantity: number) => Promise<boolean>;
  removeLines: (lineIds: string[]) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  openCart: () => void;
  closeCart: () => void;
};

export const useCart = create<CartState>()((set) => {
  async function request(
    action: () => Promise<CartActionResult>,
  ): Promise<boolean> {
    set((state) => ({ pending: state.pending + 1 }));
    let result: CartActionResult;
    try {
      result = await action();
    } catch {
      result = {
        message: "Could not reach the server. Check your connection and try again.",
      };
    }
    set((state) => ({
      pending: state.pending - 1,
      cart: result.cart === undefined ? state.cart : result.cart,
    }));
    const changed = result.cart !== undefined;
    // With a cart it is a note from Shopify, such as low stock. Without one it failed.
    if (result.message) (changed ? notifyWarning : notifyError)(result.message);
    return changed;
  }

  return {
    cart: null,
    isOpen: false,
    pending: 0,
    loadCart: () => request(loadCartAction),
    addItem: (variantId) => {
      set({ isOpen: true });
      return request(() =>
        addToCartAction({ merchandiseId: variantId, quantity: 1 }),
      );
    },
    addGiftBox: (draft) => {
      set({ isOpen: true });
      return request(() => addGiftBoxAction(draft));
    },
    removeLines: (lineIds) => request(() => removeFromCartAction(lineIds)),
    setQuantity: (lineId, quantity) =>
      request(() => setCartQuantityAction(lineId, quantity)),
    clearCart: () => request(clearCartAction),
    openCart: () => set({ isOpen: true }),
    closeCart: () => set({ isOpen: false }),
  };
});
