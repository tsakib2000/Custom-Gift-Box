"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Button, Drawer, useOverlayState } from "@heroui/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useAuth, useCart } from "@/app/store";
import { GIFT_BOX_KEY } from "@/lib/gift-box";
import { formatMoney } from "@/lib/shopify/display";
import type { CartLine } from "@/lib/shopify/types";
import CartGiftBox from "./CartGiftBox";

/** Asks checkout to reuse the customer's Shopify sign-in, so their details are filled in. */
function withSignIn(checkoutUrl: string): string {
  const url = new URL(checkoutUrl);
  url.searchParams.set("sso", "silent");
  return url.href;
}

/** Splits the cart into gift boxes (by their shared code) and single products. */
function groupLines(lines: CartLine[]) {
  const giftBoxes = new Map<string, CartLine[]>();
  const singles: CartLine[] = [];
  for (const line of lines) {
    const code = line.attributes.find((a) => a.key === GIFT_BOX_KEY)?.value;
    if (code) giftBoxes.set(code, [...(giftBoxes.get(code) ?? []), line]);
    else singles.push(line);
  }
  return { giftBoxes: [...giftBoxes], singles };
}

export function CartDrawer() {
  const cart = useCart((state) => state.cart);
  const signedIn = useAuth((state) => state.customer !== null);
  const pending = useCart((state) => state.pending > 0);
  const message = useCart((state) => state.message);
  const loadCart = useCart((state) => state.loadCart);
  const isOpen = useCart((state) => state.isOpen);
  const openCart = useCart((state) => state.openCart);
  const closeCart = useCart((state) => state.closeCart);
  const setQuantity = useCart((state) => state.setQuantity);
  const clearCart = useCart((state) => state.clearCart);
  const removeLines = useCart((state) => state.removeLines);

  const state = useOverlayState({
    isOpen,
    onOpenChange: (open) => (open ? openCart() : closeCart()),
  });

  const items = cart?.lines.nodes ?? [];
  const { giftBoxes, singles } = groupLines(items);
  // A gift box counts as one item, whatever is inside.
  const count = giftBoxes.length + singles.reduce((n, line) => n + line.quantity, 0);

  useEffect(() => {
    loadCart();
    // Coming back from checkout can restore a stale page from the browser's cache.
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) loadCart();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [loadCart]);

  return (
    <Drawer state={state}>
      <Button
        className="text-white bg-transparent p-0 flex items-center gap-1.5"
        aria-label={`Cart with ${count} items`}
      >
        Cart
        {count > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold text-[#2c2420]">
            {count}
          </span>
        )}
      </Button>
      <Drawer.Backdrop>
        <Drawer.Content placement="right">
          <Drawer.Dialog className="bg-[#faf8f2] text-[#2c2420]">
            <Drawer.Header className="border-b border-[#e8e0d6]">
              <Drawer.Heading className="text-[#2c2420]">
                Your Cart{" "}
                {count > 0 && (
                  <span className="text-sm font-normal text-[#8a7560]">
                    ({count} {count === 1 ? "item" : "items"})
                  </span>
                )}
              </Drawer.Heading>
              <Drawer.CloseTrigger
                className="p-2 rounded-full text-[#a89880] hover:text-[#2c2420] hover:bg-[#f0ebe3] transition-colors cursor-pointer"
                aria-label="Close cart"
              >
                <X size={16} />
              </Drawer.CloseTrigger>
            </Drawer.Header>

            <Drawer.Body aria-busy={pending}>
              {message && (
                <p
                  role="alert"
                  className="mb-4 rounded-lg border border-[#e2b8b3] bg-[#fbf1ef] px-3.5 py-2.5 text-sm text-[#b4534a]"
                >
                  {message}
                </p>
              )}
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <ShoppingBag size={32} className="text-[#c4b8a8]" strokeWidth={1.4} />
                  <p className="text-sm text-[#8a7560]">{pending ? "Updating your cart…" : "Your cart is empty."}</p>
                </div>
              ) : (
                <ul className="grid gap-4">
                  {giftBoxes.map(([code, lines]) => (
                    <CartGiftBox
                      key={code}
                      code={code}
                      lines={lines}
                      disabled={pending}
                      onRemove={() => removeLines(lines.map((line) => line.id))}
                    />
                  ))}
                  {singles.map((item) => (
                    <li
                      key={item.id}
                      className="flex gap-4 rounded-xl border border-[#e8e0d6] bg-white p-3"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f5f3f0]">
                        {item.merchandise.image ? (
                          <Image
                            src={item.merchandise.image.url}
                            alt={item.merchandise.product.title}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#c4b8a8]">
                            <ShoppingBag size={20} strokeWidth={1.4} />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm leading-snug text-[#2c2420]">
                              {item.merchandise.product.title}
                            </h3>
                            {/* Shopify's name for the only variant of a product */}
                            {item.merchandise.title !== "Default Title" && (
                              <p className="text-xs text-[#8a7560]">
                                {item.merchandise.title}
                              </p>
                            )}
                            {item.attributes.map(({ key, value }) => (
                              <p key={key} className="text-xs text-[#8a7560]">
                                {key}: {value}
                              </p>
                            ))}
                          </div>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => setQuantity(item.id, 0)}
                            className="p-1 text-[#c4b8a8] transition hover:text-[#b4534a] disabled:opacity-50"
                            aria-label={`Remove ${item.merchandise.product.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-full border border-[#d8cfc5] bg-white">
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                setQuantity(item.id, item.quantity - 1)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#8a7560] transition hover:bg-[#f0ebe3] disabled:opacity-50"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="min-w-5 text-center text-sm text-[#2c2420]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                setQuantity(item.id, item.quantity + 1)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#8a7560] transition hover:bg-[#f0ebe3] disabled:opacity-50"
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#2c2420]">
                            {formatMoney(item.cost.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Drawer.Body>

            <Drawer.Footer className="border-t border-[#e8e0d6]">
              {cart && items.length > 0 && (
                <div className="grid w-full gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#8a7560]">
                      Subtotal
                    </span>
                    <span className="text-lg font-light text-[#2c2420]">
                      {formatMoney(cart.cost.subtotalAmount)}
                    </span>
                  </div>
                  <p className="text-xs text-[#a89880]">
                    Shipping and taxes calculated at checkout.
                  </p>
                  <div className="grid grid-cols-[auto_1fr] gap-3">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={clearCart}
                      className="rounded-full border border-[#d8cfc5] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#8a7560] transition hover:bg-[#f0ebe3] cursor-pointer disabled:opacity-50"
                    >
                      Clear
                    </button>
                    <a
                      href={signedIn ? withSignIn(cart.checkoutUrl) : cart.checkoutUrl}
                      className="rounded-full bg-[#2c2420] px-5 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#8a7560]"
                    >
                      Checkout
                    </a>
                  </div>
                </div>
              )}
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
