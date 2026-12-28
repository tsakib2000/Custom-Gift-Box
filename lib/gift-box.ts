import { getDefaultVariant } from "@/lib/shopify/display";
import type { CartLineInput, Product, ProductVariant } from "@/lib/shopify/types";

export const BOX_TEXT_MAX = 30;
export const CARD_NAME_MAX = 50;
export const CARD_MESSAGE_MAX = 350;

/** Cart line attribute shared by everything in one gift box. */
export const GIFT_BOX_KEY = "Gift box";

/** Font choices in display order. The classes are in Components/box-builder/fonts.ts. */
export const FONT_NAMES = [
  "Black Ops One",
  "Bungee",
  "Great Vibes",
  "Lusitana",
  "Rubik Spray Paint",
] as const;
export type FontName = (typeof FONT_NAMES)[number];

export interface Catalog {
  boxes: Product[];
  gifts: Product[];
  cards: Product[];
}

/** What the visitor picked. IDs only: prices and stock always come from the catalog. */
export interface GiftBoxDraft {
  box: { productId: string; text: string; font: FontName } | null;
  gifts: { variantId: string; quantity: number }[];
  card: { productId: string; to: string; from: string; message: string } | null;
}

export interface PickedGift {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface GiftBox {
  box: Product | null;
  card: Product | null;
  gifts: PickedGift[];
  used: number;
  /** Infinity when the box has no capacity set in Shopify. */
  capacity: number;
  total: number;
  currencyCode: string | null;
}

export function getCapacity(box: Product): number {
  return box.capacity ? Number(box.capacity.value) : Infinity;
}

/** Gifts without a size in Shopify take one space. */
export function getSize(gift: Product): number {
  return gift.size ? Number(gift.size.value) : 1;
}

/** Looks the draft up in the catalog. Anything no longer sold is left out. */
export function resolveGiftBox(draft: GiftBoxDraft, catalog: Catalog): GiftBox {
  const find = (products: Product[], id?: string) =>
    products.find((p) => p.id === id && p.availableForSale) ?? null;

  const box = find(catalog.boxes, draft.box?.productId);
  const card = find(catalog.cards, draft.card?.productId);
  const gifts = draft.gifts.flatMap(({ variantId, quantity }) => {
    for (const product of catalog.gifts) {
      const variant = product.variants.nodes.find((v) => v.id === variantId);
      if (variant?.availableForSale) return [{ product, variant, quantity }];
    }
    return [];
  });

  const prices = [
    ...[box, card].flatMap((p) =>
      p ? [{ price: getDefaultVariant(p).price, quantity: 1 }] : [],
    ),
    ...gifts.map(({ variant, quantity }) => ({ price: variant.price, quantity })),
  ];

  return {
    box,
    card,
    gifts,
    used: gifts.reduce((n, g) => n + getSize(g.product) * g.quantity, 0),
    capacity: box ? getCapacity(box) : 0,
    total: prices.reduce((n, p) => n + Number(p.price.amount) * p.quantity, 0),
    currencyCode: prices[0]?.price.currencyCode ?? null,
  };
}

/**
 * Boxes of the smallest size that still fits the chosen gifts, in every colour.
 * Empty when the current box is already the best fit, or a smaller one costs more.
 */
export function getSmallerBoxes(giftBox: GiftBox, catalog: Catalog): Product[] {
  const { box, gifts, used, capacity } = giftBox;
  if (!box || gifts.length === 0) return [];

  const price = (p: Product) => Number(getDefaultVariant(p).price.amount);
  const fitting = catalog.boxes.filter(
    (b) =>
      b.availableForSale &&
      getCapacity(b) >= used &&
      getCapacity(b) < capacity &&
      price(b) <= price(box),
  );
  const smallest = Math.min(...fitting.map(getCapacity));
  return fitting.filter((b) => getCapacity(b) === smallest);
}

/** Returns why the gift box can't be ordered, or null when it is complete. */
export function getProblem(draft: GiftBoxDraft, giftBox: GiftBox): string | null {
  if (!draft.box) return "Choose a box first.";
  if (!giftBox.box) return "That box is no longer available. Please choose another.";
  if (draft.gifts.length === 0) return "Add at least one gift.";
  if (giftBox.gifts.length !== draft.gifts.length)
    return "Some gifts are no longer available. Please check your items.";
  if (draft.gifts.some((g) => !Number.isInteger(g.quantity) || g.quantity < 1))
    return "Please check your gift quantities.";
  if (giftBox.used > giftBox.capacity)
    return "Your gifts don't fit in this box. Remove some or choose a larger box.";
  if (!draft.card) return "Choose a greeting card.";
  if (!giftBox.card) return "That card is no longer available. Please choose another.";
  if (
    draft.box.text.length > BOX_TEXT_MAX ||
    draft.card.to.length > CARD_NAME_MAX ||
    draft.card.from.length > CARD_NAME_MAX ||
    draft.card.message.length > CARD_MESSAGE_MAX
  )
    return "Some of your text is too long.";
  if (!FONT_NAMES.includes(draft.box.font)) return "Choose a font.";
  return null;
}

/** Cart lines for a complete gift box, tied together by a short code. */
export function toCartLines(
  draft: GiftBoxDraft,
  giftBox: GiftBox,
  code: string,
): CartLineInput[] {
  const line = (
    merchandiseId: string,
    quantity: number,
    details: Record<string, string> = {},
  ): CartLineInput => ({
    merchandiseId,
    quantity,
    attributes: [
      { key: GIFT_BOX_KEY, value: code },
      ...Object.entries(details)
        .map(([key, value]) => ({ key, value: value.trim() }))
        .filter(({ value }) => value),
    ],
  });

  const { box, card } = giftBox;
  if (!draft.box || !draft.card || !box || !card) {
    throw new Error("Gift box is incomplete");
  }

  // Shopify lists the newest line first, so send them in reverse:
  // the cart and checkout then read box, gifts, card.
  return [
    line(getDefaultVariant(box).id, 1, {
      "Custom text": draft.box.text,
      Font: draft.box.text.trim() ? draft.box.font : "",
    }),
    ...giftBox.gifts.map((g) => line(g.variant.id, g.quantity)),
    line(getDefaultVariant(card).id, 1, {
      To: draft.card.to,
      From: draft.card.from,
      Message: draft.card.message,
    }),
  ].reverse();
}
