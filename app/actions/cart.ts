"use server";

import { cookies } from "next/headers";
import {
  addCartLines,
  createCart,
  getCart,
  removeCartLines,
  updateCartLines,
} from "@/lib/shopify/cart";
import { getBuilderCatalog } from "@/lib/shopify/products";
import {
  getProblem,
  resolveGiftBox,
  toCartLines,
  type GiftBoxDraft,
} from "@/lib/gift-box";
import type { Cart, CartLineInput, CartResult } from "@/lib/shopify/types";

// The cart ID gives full access to the cart, so it stays in an httpOnly cookie.
// Actions only ever touch the visitor's own cart: never accept a cart ID argument.
const CART_COOKIE = "shopify-cart";

export interface CartActionResult {
  /** Undefined when the request failed and the cart is unchanged. */
  cart?: Cart | null;
  message?: string;
}

async function readCart(): Promise<Cart | null> {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  return cartId ? getCart(cartId) : null;
}

function toResult({ cart, warnings }: CartResult): CartActionResult {
  return {
    cart,
    message: warnings.map((w) => w.message).join(" ") || undefined,
  };
}

async function run(
  action: () => Promise<CartActionResult>,
): Promise<CartActionResult> {
  try {
    return await action();
  } catch (error) {
    console.error("Cart action failed:", error);
    return { message: "We couldn't update your cart. Please try again." };
  }
}

const EXPIRED: CartActionResult = {
  cart: null,
  message: "Your cart has expired. Please add your items again.",
};

export async function loadCartAction(): Promise<CartActionResult> {
  return run(async () => ({ cart: await readCart() }));
}

async function addLines(lines: CartLineInput[]): Promise<CartActionResult> {
  const existing = await readCart();
  if (existing) return toResult(await addCartLines(existing.id, lines));

  const created = await createCart(lines);
  (await cookies()).set(CART_COOKIE, created.cart.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return toResult(created);
}

export async function addToCartAction(
  line: CartLineInput,
): Promise<CartActionResult> {
  return run(() => addLines([line]));
}

/** Rechecks the box rules here, because the browser's checks can be bypassed. */
export async function addGiftBoxAction(
  draft: GiftBoxDraft,
): Promise<CartActionResult> {
  return run(async () => {
    const giftBox = resolveGiftBox(draft, await getBuilderCatalog());
    const problem = getProblem(draft, giftBox);
    if (problem) return { message: problem };

    const code = crypto.randomUUID().slice(0, 6).toUpperCase();
    return addLines(toCartLines(draft, giftBox, code));
  });
}

export async function removeFromCartAction(
  lineIds: string[],
): Promise<CartActionResult> {
  return run(async () => {
    const cart = await readCart();
    if (!cart) return EXPIRED;
    return toResult(await removeCartLines(cart.id, lineIds));
  });
}

/** A quantity of 0 removes the line. */
export async function setCartQuantityAction(
  lineId: string,
  quantity: number,
): Promise<CartActionResult> {
  return run(async () => {
    const cart = await readCart();
    if (!cart) return EXPIRED;
    return toResult(await updateCartLines(cart.id, [{ id: lineId, quantity }]));
  });
}

export async function clearCartAction(): Promise<CartActionResult> {
  return run(async () => {
    const cart = await readCart();
    if (!cart) return { cart: null };
    return toResult(
      await removeCartLines(
        cart.id,
        cart.lines.nodes.map((line) => line.id),
      ),
    );
  });
}
