"use client";

import Link from "next/link";
import { useState } from "react";
import { useBoxDraft } from "@/app/box-draft";
import ProductImage from "@/Components/ProductImage";
import { getCapacity, getSize } from "@/lib/gift-box";
import { formatMoney, getDefaultVariant } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";
import { useBuilder } from "./BuilderProvider";
import QuantityControl from "./QuantityControl";
import StepHeader from "./StepHeader";
import { outlineButton } from "./styles";

function GiftCard({ gift }: { gift: Product }) {
  const { catalog, giftBox } = useBuilder();
  const setGift = useBoxDraft((state) => state.setGift);
  const [variantId, setVariantId] = useState(getDefaultVariant(gift).id);

  const variants = gift.variants.nodes;
  const variant = variants.find((v) => v.id === variantId) ?? getDefaultVariant(gift);
  const quantity = giftBox.gifts.find((g) => g.variant.id === variant.id)?.quantity ?? 0;
  const size = getSize(gift);
  const needed = giftBox.used + size;
  const fits = needed <= giftBox.capacity;
  const canUpgrade = catalog.boxes.some(
    (b) => b.availableForSale && getCapacity(b) >= needed,
  );

  return (
    <li className="group flex flex-col gap-3 rounded-2xl border border-[#e8e0d6] bg-white p-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f5f3f0]">
        <ProductImage
          image={gift.featuredImage}
          title={gift.title}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <div className="flex-1">
        <h2 className="text-[17px] font-light text-[#2c2420]">{gift.title}</h2>
        <p className="text-xs text-[#8a7560]">
          {gift.productType && `${gift.productType} · `}
          {size} {size === 1 ? "space" : "spaces"}
        </p>
      </div>
      {variants.length > 1 && (
        <select
          aria-label={`${gift.title} option`}
          value={variant.id}
          onChange={(e) => setVariantId(e.target.value)}
          className="rounded-full border border-[#d8cfc5] bg-white px-3 py-1.5 text-sm text-[#2c2420]"
        >
          {variants.map((v) => (
            <option key={v.id} value={v.id} disabled={!v.availableForSale}>
              {v.title}
              {v.availableForSale ? "" : " (sold out)"}
            </option>
          ))}
        </select>
      )}
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <span className="text-lg font-light text-[#2c2420]">{formatMoney(variant.price)}</span>
        {quantity > 0 ? (
          <QuantityControl
            label={gift.title}
            quantity={quantity}
            canIncrease={fits}
            onChange={(q) => setGift(variant.id, q)}
          />
        ) : !variant.availableForSale ? (
          <span className="text-sm text-[#a89880]">Sold out</span>
        ) : fits ? (
          <button
            type="button"
            onClick={() => setGift(variant.id, 1)}
            className={outlineButton}
          >
            Add To Box
          </button>
        ) : canUpgrade ? (
          <Link
            href="/custom-box"
            className="rounded-full border border-dashed border-[#8a7560] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#8a7560] transition hover:bg-[#f0ebe3]"
          >
            Upgrade Box
          </Link>
        ) : (
          <button type="button" disabled className={outlineButton}>
            Box Is Full
          </button>
        )}
      </div>
    </li>
  );
}

const SORTS = {
  featured: "Featured",
  low: "Lowest price",
  high: "Highest price",
  small: "Smallest size",
} as const;
type Sort = keyof typeof SORTS;

function sortGifts(gifts: Product[], sort: Sort): Product[] {
  const price = (p: Product) => Number(getDefaultVariant(p).price.amount);
  switch (sort) {
    case "low":
      return gifts.toSorted((a, b) => price(a) - price(b));
    case "high":
      return gifts.toSorted((a, b) => price(b) - price(a));
    case "small":
      return gifts.toSorted((a, b) => getSize(a) - getSize(b));
    default:
      return gifts;
  }
}

export default function GiftStep() {
  const { catalog } = useBuilder();
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("featured");

  const categories = [
    ...new Set(catalog.gifts.map((g) => g.productType).filter(Boolean)),
  ].sort();
  const gifts = sortGifts(
    catalog.gifts.filter((g) => !category || g.productType === category),
    sort,
  );

  return (
    <>
      <StepHeader title="Choose Your Items">
        Fill your box. Each gift shows how much space it takes.
      </StepHeader>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={c === category}
              onClick={() => setCategory(c)}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs transition-colors ${
                c === category
                  ? "border-transparent bg-[#8a7560] text-white"
                  : "border-[#d8cfc5] text-[#8a7560] hover:bg-[#f0ebe3]"
              }`}
            >
              {c ?? "All"}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-[#8a7560]">
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-full border border-[#d8cfc5] bg-white px-3 py-1.5 text-[#2c2420]"
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {gifts.length === 0 ? (
        <p className="text-center text-[#8a7560]">Our gifts are coming soon.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gifts.map((gift) => (
            <GiftCard key={gift.id} gift={gift} />
          ))}
        </ul>
      )}
    </>
  );
}
