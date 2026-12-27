import "server-only";
import { storefront } from "./client";
import type { Catalog } from "@/lib/gift-box";
import type { Product } from "./types";

const PRODUCT_FRAGMENT = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    description
    productType
    availableForSale
    featuredImage { url altText width height }
    images(first: 2) { nodes { url altText width height } }
    capacity: metafield(namespace: "custom", key: "box_capacity") { value }
    size: metafield(namespace: "custom", key: "gift_size") { value }
    priceRange { minVariantPrice { amount currencyCode } }
    variants(first: 20) {
      nodes { id title availableForSale price { amount currencyCode } }
    }
  }
`;

const catalogCache = { revalidate: 300, tags: ["shopify-products"] };

export async function getProducts(first = 50): Promise<Product[]> {
  const data = await storefront<{ products: { nodes: Product[] } }>(
    /* GraphQL */ `
      query Products($first: Int!) {
        products(first: $first) { nodes { ...ProductFields } }
      }
      ${PRODUCT_FRAGMENT}
    `,
    { variables: { first }, cache: catalogCache },
  );
  return data.products.nodes;
}

/** Returns null when the product doesn't exist or isn't published to this storefront. */
export async function getProduct(handle: string): Promise<Product | null> {
  const data = await storefront<{ product: Product | null }>(
    /* GraphQL */ `
      query Product($handle: String!) {
        product(handle: $handle) { ...ProductFields }
      }
      ${PRODUCT_FRAGMENT}
    `,
    { variables: { handle }, cache: catalogCache },
  );
  return data.product;
}

/** Returns null when the collection doesn't exist or isn't published to this storefront. */
export async function getCollectionProducts(
  handle: string,
  first = 50,
): Promise<Product[] | null> {
  const data = await storefront<{
    collection: { products: { nodes: Product[] } } | null;
  }>(
    /* GraphQL */ `
      query CollectionProducts($handle: String!, $first: Int!) {
        collection(handle: $handle) {
          products(first: $first) { nodes { ...ProductFields } }
        }
      }
      ${PRODUCT_FRAGMENT}
    `,
    { variables: { handle, first }, cache: catalogCache },
  );
  return data.collection?.products.nodes ?? null;
}

/** The "gifts" collection, or the whole catalog until that collection exists. */
export async function getGifts(): Promise<Product[]> {
  return (await getCollectionProducts("gifts")) ?? getProducts();
}

/** Everything the box builder offers. */
export async function getBuilderCatalog(): Promise<Catalog> {
  const [boxes, gifts, cards] = await Promise.all([
    getCollectionProducts("custom-boxes"),
    getCollectionProducts("gifts", 100),
    getCollectionProducts("greeting-cards"),
  ]);
  return { boxes: boxes ?? [], gifts: gifts ?? [], cards: cards ?? [] };
}
