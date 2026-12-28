"use client";

import ProductImage from "@/Components/ProductImage";
import { getDisplayPrice } from "@/lib/shopify/display";
import { useBuilder } from "./BuilderProvider";
import CardModal from "./CardModal";
import SmallerBoxTip from "./SmallerBoxTip";
import StepHeader from "./StepHeader";

export default function CardStep() {
  const { catalog, giftBox } = useBuilder();

  return (
    <>
      <StepHeader title="Choose Your Card">
        Pick a card and write your message. We&apos;ll tuck it inside the box.
      </StepHeader>

      <SmallerBoxTip />

      {catalog.cards.length === 0 && (
        <p className="text-center text-[#6b5847]">Our cards are coming soon.</p>
      )}

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {catalog.cards.map((card) => {
          const chosen = card.id === giftBox.card?.id;
          return (
            <li key={card.id} className="group flex flex-col gap-3">
              <div
                className={`relative aspect-[3/4] overflow-hidden rounded-lg bg-[#f5f3f0] ${chosen ? "ring-2 ring-[#8a7560]" : ""}`}
              >
                <ProductImage
                  image={card.featuredImage}
                  title={card.title}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <h2 className="text-base text-[#2c2420]">{card.title}</h2>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-lg text-[#2c2420]">
                  {getDisplayPrice(card)}
                </span>
                {card.availableForSale ? (
                  <CardModal card={card} chosen={chosen} />
                ) : (
                  <span className="text-sm text-[#7a6856]">Sold out</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
