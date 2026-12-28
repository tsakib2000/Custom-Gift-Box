import Link from "next/link";
import Banner from "@/Components/banner";
import CorporateTeaser from "@/Components/CorporateTeaser";
import Hero from "@/Components/Hero";
import NamePreview from "@/Components/NamePreview";
import ProductGrid from "@/Components/ProductGrid";
import { getBuilderCatalog, getCollectionProducts } from "@/lib/shopify/products";
import type { Product } from "@/lib/shopify/types";

const boxPhoto = { src: "/banner.webp", alt: "Gift boxes" };

/** Falls back to the box photo if the product or its photo is removed in Shopify. */
function photoOf(products: Product[], handle: string) {
  const product = products.find((item) => item.handle === handle);
  const image = product?.featuredImage;
  return image ? { src: image.url, alt: image.altText || product.title } : boxPhoto;
}

export default async function Home() {
  const [{ boxes, gifts, cards }, corporateGifts] = await Promise.all([
    getBuilderCatalog(),
    getCollectionProducts("corporate-gifts"),
  ]);

  return (
    <div>
      <Hero />
      <NamePreview boxes={boxes} />

      <Banner
        step="Step 1"
        title="Choose the box"
        text="Pick the size and colour, then add their name to the lid."
        link={{ href: "/custom-box", label: "Build a box" }}
        image={boxPhoto}
      />
      <Banner
        reverse
        step="Step 2"
        title="Choose the gifts"
        text="Mix something sweet, something cosy and something to keep. Each gift shows how much space it takes."
        link={{ href: "/gifts", label: "See the gifts" }}
        image={photoOf(gifts, "chocolate-box")}
      />
      <Banner
        step="Step 3"
        title="Choose the card"
        text="Pick a card for the occasion and write your message. We'll tuck it inside the box."
        link={{ href: "/how-it-works", label: "See how it works" }}
        image={photoOf(cards, "thank-you-card")}
      />

      {gifts.length > 0 && (
        <section className="mx-auto w-11/12 max-w-7xl pt-20 lg:pt-28">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-4xl text-[#2c2420] lg:text-5xl">Gifts to go inside</h2>
            <Link href="/gifts" className="text-[#2c2420] underline underline-offset-8">
              See all gifts
            </Link>
          </div>
          <ProductGrid products={gifts.slice(0, 4)} />
        </section>
      )}

      <CorporateTeaser gifts={corporateGifts ?? []} />
    </div>
  );
}
