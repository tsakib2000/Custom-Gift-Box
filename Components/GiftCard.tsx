"use client";

import { useCart } from "@/app/store";
import ProductImage from "@/Components/ProductImage";
import { getDefaultVariant, getDisplayPrice } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";

export default function GiftCard({ product }: { product: Product }) {
  const addItem = useCart((state) => state.addItem);

  return (
    <div
      className="group flex-shrink-0 w-[280px] sm:w-[300px] md:w-[320px] flex flex-col gap-3"
    >
      {/* Image Container */}
      <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#f5f3f0]">
        <ProductImage
          image={product.featuredImage}
          title={product.title}
          sizes="(max-width: 640px) 280px, (max-width: 768px) 300px, 320px"
        />

        {/* Watermark overlay — subtle bottom-right logo badge */}
        <div className="absolute bottom-3 right-3 bg-white/80 backdrop-blur-sm rounded-md px-2 py-1 flex flex-col items-center leading-none select-none pointer-events-none">
          <span className="text-[8px] font-semibold tracking-widest text-[#8a7560] uppercase">
            BOX
          </span>
          <span className="text-[6px] tracking-wider text-[#8a7560]">
            &amp; tale
          </span>
        </div>
      </div>

      {/* Text */}
      <div className="flex flex-col gap-1 px-1">
        <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#a89880]">
          {product.productType}
        </span>
        <h3 className="text-[17px] font-light leading-snug text-[#2c2420] tracking-wide group-hover:text-[#8a7560] transition-colors duration-300">
          {product.title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <span className="text-lg font-light text-[#2c2420]">
            {getDisplayPrice(product)}
          </span>
          <button
            type="button"
            disabled={!product.availableForSale}
            onClick={() => addItem(getDefaultVariant(product).id)}
            className="whitespace-nowrap rounded-full border border-[#8a7560] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#8a7560] transition-colors duration-300 enabled:hover:bg-[#8a7560] enabled:hover:text-white enabled:cursor-pointer disabled:opacity-50"
          >
            {product.availableForSale ? "Add to Cart" : "Sold Out"}
          </button>
        </div>
      </div>
    </div>
  );
}