import CorporateGiftSearch from "@/Components/CorporateGiftSearch";
import { getCollectionProducts } from "@/lib/shopify/products";

export default async function CorporateGiftsPage() {
  const gifts = (await getCollectionProducts("corporate-gifts")) ?? [];

  return (
    <div className="w-11/12 mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Page Header */}
      <div className="mb-14 text-center">
        <p className="mb-3 text-xs font-semibold tracking-[0.28em] uppercase text-[#a89880]">
          For Businesses &amp; Teams
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-wide text-[#2c2420]">
          Corporate Gifts
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#8a7560] max-w-xl mx-auto leading-relaxed">
          Thoughtful gifts for clients, employees and partners.
        </p>
      </div>

      {/* Search + Product Grid */}
      <CorporateGiftSearch gifts={gifts} />
    </div>
  );
}