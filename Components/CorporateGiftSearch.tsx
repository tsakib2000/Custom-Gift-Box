"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import ProductGrid from "@/Components/ProductGrid";
import type { Product } from "@/lib/shopify/types";

interface CorporateGiftSearchProps {
  gifts: Product[];
}

export default function CorporateGiftSearch({ gifts }: CorporateGiftSearchProps) {
  const [query, setQuery] = useState("");

  const filtered = gifts.filter((gift) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      gift.title.toLowerCase().includes(q) ||
      gift.productType.toLowerCase().includes(q) ||
      gift.description.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search
          size={18}
          strokeWidth={1.8}
          className="absolute left-5 top-1/2 -translate-y-1/2 text-[#7a6856]"
        />
        <input
          type="search"
          aria-label="Search corporate gifts"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search corporate gifts..."
          className="w-full rounded-full border border-[#d8cfc5] bg-white pl-12 pr-5 py-3 text-base text-[#2c2420] placeholder:text-[#7a6856] outline-none transition focus:border-[#8a7560] focus:ring-2 focus:ring-[#8a7560]/20"
        />
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="mt-10">
          <ProductGrid products={filtered} />
        </div>
      ) : (
        <p className="mt-10 text-[#6b5847]">
          {gifts.length === 0
            ? "Our corporate collection is coming soon."
            : `No gifts match “${query}” — try a different search.`}
        </p>
      )}
    </>
  );
}