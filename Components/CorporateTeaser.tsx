import Link from "next/link";
import ProductImage from "@/Components/ProductImage";
import { solidButton } from "@/Components/box-builder/styles";
import type { Product } from "@/lib/shopify/types";

/** Homepage link to the corporate page. Hidden while that collection is empty. */
export default function CorporateTeaser({ gifts }: { gifts: Product[] }) {
  if (gifts.length === 0) return null;

  return (
    <section className="mx-auto grid w-11/12 max-w-7xl items-center gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:py-28">
      <div>
        <h2 className="text-4xl leading-tight text-[#2c2420] lg:text-5xl">
          Gifts for clients and teams
        </h2>
        <p className="mt-4 mb-8 max-w-md text-lg leading-relaxed text-[#6b5847]">
          A thank you, a welcome or a job well done. See our picks for work.
        </p>
        <Link href="/corporateGifts" className={`${solidButton} inline-block`}>
          See corporate gifts
        </Link>
      </div>
      <ul className="grid grid-cols-3 gap-3 sm:gap-5">
        {gifts.slice(0, 3).map((gift) => (
          <li key={gift.id} className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#f5f3f0]">
            <ProductImage image={gift.featuredImage} title={gift.title} sizes="(max-width: 1024px) 30vw, 260px" />
          </li>
        ))}
      </ul>
    </section>
  );
}
