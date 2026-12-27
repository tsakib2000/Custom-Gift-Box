"use client";

import ProductImage from "@/Components/ProductImage";
import { getCapacity } from "@/lib/gift-box";
import { getDisplayPrice } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";
import BoxModal from "./BoxModal";
import { useBuilder } from "./BuilderProvider";
import StepHeader from "./StepHeader";

type BoxCategory = "Large Box" | "Medium Box" | "Small Box" | "Other Boxes";

const categoryDescriptions: Record<BoxCategory, string> = {
  "Large Box": "For those who believe in going all out. Our largest boxes come with ample space to pack in multiple surprises, layered beautifully for maximum impact.",
  "Medium Box": "The perfect balance. Compact enough to feel curated, spacious enough to hold a meaningful collection of gifts.",
  "Small Box": "Big things come in small packages. Ideal for a focused, elegant gesture that speaks volumes.",
  "Other Boxes": "More boxes to make your own.",
};
const categoryOrder = Object.keys(categoryDescriptions) as BoxCategory[];

/** Box size comes from the Shopify product type, e.g. "Large" or "Large Box". */
function getCategory(box: Product): BoxCategory {
  const size = box.productType.trim().toLowerCase().split(" ")[0];
  return (
    categoryOrder.find((c) => size && c.toLowerCase().startsWith(`${size} box`)) ??
    "Other Boxes"
  );
}

export default function BoxStep() {
  const { catalog, giftBox } = useBuilder();

  return (
    <>
      <StepHeader title="Choose a Box">
        Choose a size, add their name, then fill it with gifts they&apos;ll love.
      </StepHeader>

      {catalog.boxes.length === 0 && (
        <p className="text-center text-[#8a7560]">Our boxes are coming soon.</p>
      )}

      {categoryOrder.map((category) => {
        const boxes = catalog.boxes.filter((b) => getCategory(b) === category);
        if (boxes.length === 0) return null;

        return (
          <section key={category} className="mb-16 last:mb-0">
            <h2 className="text-2xl font-light tracking-wide text-[#2c2420] sm:text-3xl">
              {category}
            </h2>
            <p className="mt-2 mb-8 max-w-2xl text-sm leading-relaxed text-[#8a7560] sm:text-base">
              {categoryDescriptions[category]}
            </p>

            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {boxes.map((box) => {
                const capacity = getCapacity(box);
                const chosen = box.id === giftBox.box?.id;
                const tooSmall = giftBox.used > capacity;
                return (
                  <li key={box.id} className="group flex flex-col gap-4">
                    <div
                      className={`relative aspect-square w-full overflow-hidden rounded-2xl bg-[#f5f3f0] ${chosen ? "ring-2 ring-[#8a7560]" : ""}`}
                    >
                      <ProductImage
                        image={box.featuredImage}
                        title={box.title}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    <div className="px-1">
                      <h3 className="text-[17px] font-light tracking-wide text-[#2c2420]">
                        {box.title}
                      </h3>
                      {Number.isFinite(capacity) && (
                        <p className="text-xs text-[#8a7560]">Holds {capacity} spaces</p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <span className="text-lg font-light text-[#2c2420]">
                        {getDisplayPrice(box)}
                      </span>
                      {!box.availableForSale ? (
                        <span className="text-sm text-[#a89880]">Sold out</span>
                      ) : tooSmall && !chosen ? (
                        <span className="text-sm text-[#a89880]">Too small for your gifts</span>
                      ) : (
                        <BoxModal box={box} chosen={chosen} />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
