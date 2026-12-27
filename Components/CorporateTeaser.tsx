import Link from "next/link";
import ProductImage from "@/Components/ProductImage";
import type { Product } from "@/lib/shopify/types";

/** Homepage link to the corporate page. Hidden while that collection is empty. */
export default function CorporateTeaser({ gifts }: { gifts: Product[] }) {
  if (gifts.length === 0) return null;

  return (
    <section className="w-11/12 mx-auto py-16 sm:py-24 text-center">
      <p className="mb-4 text-sm font-semibold tracking-widest uppercase text-[#5c4a3d]">
        For Businesses &amp; Teams
      </p>
      <h2 className="font-serif text-4xl md:text-5xl leading-tight text-[#2c2420]">
        Gifts For Your Clients And Team
      </h2>
      <p className="mt-4 mx-auto max-w-xl text-lg leading-relaxed text-[#5c4a3d]">
        A thank you, a welcome or a job well done. See our picks for work.
      </p>

      <ul className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {gifts.slice(0, 3).map((gift) => (
          <li key={gift.id}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#f5f3f0]">
              <ProductImage
                image={gift.featuredImage}
                title={gift.title}
                sizes="(max-width: 640px) 92vw, 320px"
              />
            </div>
            <p className="mt-3 text-base text-[#2c2420]">{gift.title}</p>
          </li>
        ))}
      </ul>

      <Link
        href="/corporateGifts"
        className="mt-10 inline-block rounded-full bg-[#2c2420] px-8 py-3 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#5c4a3d]"
      >
        See Corporate Gifts
      </Link>
    </section>
  );
}
