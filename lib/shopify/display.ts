import type { Money, Product, ProductVariant } from "./types";

export function formatMoney({ amount, currencyCode }: Money): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: currencyCode,
    trailingZeroDisplay: "stripIfInteger",
  }).format(Number(amount));
}

/** The variant shown and sold on product cards: the first one in stock. */
export function getDefaultVariant(product: Product): ProductVariant {
  const variants = product.variants.nodes;
  return variants.find((v) => v.availableForSale) ?? variants[0];
}

export function getDisplayPrice(product: Product): string {
  return formatMoney(getDefaultVariant(product).price);
}
