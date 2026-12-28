"use client";

import { useCart } from "@/app/store";
import { outlineButton } from "@/Components/box-builder/styles";
import ProductImage from "@/Components/ProductImage";
import { getDefaultVariant, getDisplayPrice } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";

export default function ProductGrid({ products }: { products: Product[] }) {
  const addItem = useCart((state) => state.addItem);

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="group flex flex-col">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-[#f5f3f0]">
            <ProductImage
              image={product.featuredImage}
              title={product.title}
              sizes="(max-width: 1024px) 46vw, 300px"
            />
          </div>
          <h3 className="mt-4 text-[#2c2420]">{product.title}</h3>
          <p className="mb-4 text-[#6b5847]">{getDisplayPrice(product)}</p>
          <button
            type="button"
            disabled={!product.availableForSale}
            onClick={() => addItem(getDefaultVariant(product).id)}
            aria-label={`Add ${product.title} to cart`}
            className={`${outlineButton} mt-auto self-stretch sm:self-start`}
          >
            {product.availableForSale ? "Add to cart" : "Sold out"}
          </button>
        </li>
      ))}
    </ul>
  );
}
