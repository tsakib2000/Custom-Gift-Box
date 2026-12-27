"use client";

import { useCart } from "@/app/store";
import ProductImage from "@/Components/ProductImage";
import { getDefaultVariant, getDisplayPrice } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";

export default function GiftsGrid({ products }: { products: Product[] }) {
  const addItem = useCart((state) => state.addItem);

  if (products.length === 0) {
    return <p className="mt-10 text-[#8a7560]">No gifts available yet.</p>;
  }

  return (
    <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map((p) => (
        <li key={p.id} className="group rounded-2xl bg-white border border-[#e8e0d6] p-4">
          <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#f5f3f0]">
            <ProductImage
              image={p.featuredImage}
              title={p.title}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          </div>
          <p className="mt-3 text-sm text-[#2c2420]">{p.title}</p>
          <p className="text-xs text-[#8a7560]">{p.productType}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-light text-[#2c2420]">{getDisplayPrice(p)}</p>
            <button
              type="button"
              disabled={!p.availableForSale}
              onClick={() => addItem(getDefaultVariant(p).id)}
              className="whitespace-nowrap rounded-full border border-[#8a7560] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#8a7560] transition-colors duration-300 enabled:hover:bg-[#8a7560] enabled:hover:text-white enabled:cursor-pointer disabled:opacity-50"
            >
              {p.availableForSale ? "Add to Cart" : "Sold Out"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
