import Banner from "@/Components/banner";
import CorporateTeaser from "@/Components/CorporateTeaser";
import GiftCarousel from "@/Components/GiftCarousel";
import Hero from "@/Components/Hero";
import HeroText from "@/Components/HeroText";
import { getCollectionProducts, getGifts } from "@/lib/shopify/products";
import type { Product } from "@/lib/shopify/types";

const boxPhoto = { src: "/banner.webp", alt: "Gift boxes" };

/** Falls back to the box photo if the product or its photo is removed in Shopify. */
function photoOf(products: Product[], handle: string) {
  const product = products.find((item) => item.handle === handle);
  const image = product?.featuredImage;
  return image ? { src: image.url, alt: image.altText || product.title } : boxPhoto;
}

export default async function Home() {
  const [gifts, cards, corporateGifts] = await Promise.all([
    getGifts(),
    getCollectionProducts("greeting-cards"),
    getCollectionProducts("corporate-gifts"),
  ]);

  return (
    <div>
      <Hero />

      <HeroText />
      <GiftCarousel items={gifts} />
      <Banner
        step="Step 1"
        title="Choose The Gift Box"
        text="Start with the box — your blank canvas to tell a story. Pick the size, choose the color, make it yours. Then add their name, because the little details make it unforgettable."
        link={{ href: "/custom-box", label: "Build A Box" }}
        image={boxPhoto}
      />
      <Banner
        reverse
        step="Step 2"
        title="Choose The Gifts"
        text="Now fill it with things they'll love. Mix something sweet, something cosy and something to keep."
        link={{ href: "/gifts", label: "See The Gifts" }}
        image={photoOf(gifts, "chocolate-box")}
      />
      <Banner
        step="Step 3"
        title="Choose The Card"
        text="Finish with a few words of your own. Pick a card for the occasion, add your names and write your message. We'll tuck it inside the box."
        link={{ href: "/custom-box", label: "Start Your Box" }}
        image={photoOf(cards ?? [], "thank-you-card")}
      />
      <CorporateTeaser gifts={corporateGifts ?? []} />
    </div>
  );
}
