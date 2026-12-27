import Banner from "@/Components/banner";
import GiftCarousel from "@/Components/GiftCarousel";
import Hero from "@/Components/Hero";
import HeroText from "@/Components/HeroText";
import { getGifts } from "@/lib/shopify/products";

export default async function Home() {
  const gifts = await getGifts();

  return (
    <div className="">
      <Hero />

      <HeroText />
      <GiftCarousel items={gifts} />
      <Banner/>
      <Banner reverse/>
    </div>
  );
}
