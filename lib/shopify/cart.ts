import "server-only";
import { storefront } from "./client";
import type { Cart, CartLineInput, CartResult, CartWarning } from "./types";

const CART_FRAGMENT = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        attributes { key value }
        cost { totalAmount { amount currencyCode } }
        merchandise {
          ... on ProductVariant {
            id
            title
            image { url altText width height }
            product { handle title }
          }
        }
      }
    }
  }
`;

type CartPayload = {
  cart: Cart | null;
  userErrors: { message: string }[];
  warnings: CartWarning[];
};

function unwrap({ cart, userErrors, warnings }: CartPayload): CartResult {
  if (userErrors.length || !cart) {
    throw new Error(
      userErrors.map((e) => e.message).join("; ") || "Shopify returned no cart",
    );
  }
  return { cart, warnings };
}

/** Returns null when the cart has expired or was already checked out. */
export async function getCart(cartId: string): Promise<Cart | null> {
  const data = await storefront<{ cart: Cart | null }>(
    /* GraphQL */ `
      query Cart($cartId: ID!) {
        cart(id: $cartId) { ...CartFields }
      }
      ${CART_FRAGMENT}
    `,
    { variables: { cartId } },
  );
  return data.cart;
}

export async function createCart(lines: CartLineInput[] = []): Promise<CartResult> {
  const data = await storefront<{ payload: CartPayload }>(
    /* GraphQL */ `
      mutation CartCreate($lines: [CartLineInput!]) {
        payload: cartCreate(input: { lines: $lines }) {
          cart { ...CartFields }
          userErrors { message }
          warnings { code message }
        }
      }
      ${CART_FRAGMENT}
    `,
    { variables: { lines } },
  );
  return unwrap(data.payload);
}

export async function addCartLines(
  cartId: string,
  lines: CartLineInput[],
): Promise<CartResult> {
  const data = await storefront<{ payload: CartPayload }>(
    /* GraphQL */ `
      mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        payload: cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart { ...CartFields }
          userErrors { message }
          warnings { code message }
        }
      }
      ${CART_FRAGMENT}
    `,
    { variables: { cartId, lines } },
  );
  return unwrap(data.payload);
}

/** A quantity of 0 removes the line. */
export async function updateCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[],
): Promise<CartResult> {
  const data = await storefront<{ payload: CartPayload }>(
    /* GraphQL */ `
      mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        payload: cartLinesUpdate(cartId: $cartId, lines: $lines) {
          cart { ...CartFields }
          userErrors { message }
          warnings { code message }
        }
      }
      ${CART_FRAGMENT}
    `,
    { variables: { cartId, lines } },
  );
  return unwrap(data.payload);
}

export async function removeCartLines(
  cartId: string,
  lineIds: string[],
): Promise<CartResult> {
  const data = await storefront<{ payload: CartPayload }>(
    /* GraphQL */ `
      mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        payload: cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
          cart { ...CartFields }
          userErrors { message }
          warnings { code message }
        }
      }
      ${CART_FRAGMENT}
    `,
    { variables: { cartId, lineIds } },
  );
  return unwrap(data.payload);
}
