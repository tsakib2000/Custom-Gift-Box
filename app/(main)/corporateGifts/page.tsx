import CorporateGiftSearch from "@/Components/CorporateGiftSearch";
import PageHeader from "@/Components/PageHeader";
import { getCollectionProducts } from "@/lib/shopify/products";

export const metadata = { title: "Corporate gifts — Box & tale" };

export default async function CorporateGiftsPage() {
  const gifts = (await getCollectionProducts("corporate-gifts")) ?? [];

  return (
    <div className="mx-auto w-11/12 max-w-7xl py-14 lg:py-20">
      <PageHeader title="Corporate gifts">
        Thoughtful gifts for clients, employees and partners.
      </PageHeader>
      <CorporateGiftSearch gifts={gifts} />
    </div>
  );
}
