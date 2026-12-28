import PageHeader from "@/Components/PageHeader";
import ProductGrid from "@/Components/ProductGrid";
import { getGifts } from "@/lib/shopify/products";

export const metadata = { title: "Gifts — Box & tale" };

export default async function GiftsPage() {
  const products = await getGifts();

  return (
    <div className="mx-auto w-11/12 max-w-7xl py-14 lg:py-20">
      <PageHeader title="Gifts">Send one on its own, or put it in a gift box.</PageHeader>
      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <p className="text-[#6b5847]">No gifts available yet.</p>
      )}
    </div>
  );
}
