export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ShopifyImage {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  productType: string;
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  images: { nodes: ShopifyImage[] };
  /** Metafields custom.box_capacity (boxes) and custom.gift_size (gifts). */
  capacity: { value: string } | null;
  size: { value: string } | null;
  priceRange: { minVariantPrice: Money };
  variants: { nodes: ProductVariant[] };
}

/** Extra details stored on a cart line, such as the custom text and font of a box. */
export interface CartAttribute {
  key: string;
  value: string;
}

export interface CartLineInput {
  merchandiseId: string;
  quantity: number;
  attributes?: CartAttribute[];
}

export interface CartLine {
  id: string;
  quantity: number;
  attributes: { key: string; value: string | null }[];
  cost: { totalAmount: Money };
  merchandise: {
    id: string;
    title: string;
    image: ShopifyImage | null;
    product: { handle: string; title: string };
  };
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: { nodes: CartLine[] };
}

/** Shopify applied the change but adjusted it, e.g. lowered a quantity to match stock. */
export interface CartWarning {
  code: string;
  message: string;
}

export interface CartResult {
  cart: Cart;
  warnings: CartWarning[];
}

export interface Customer {
  name: string;
  email: string;
  /** Shopify's page with the customer's orders and details. */
  accountUrl: string;
}
