import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative flex h-svh min-h-[600px] items-end bg-[#2c2420] text-white lg:items-center">
      <Image
        src="/hero.webp"
        alt="Gift boxes in several colours, each with a different name on the lid"
        fill
        preload
        sizes="100vw"
        className="object-cover object-[30%_center] lg:object-center"
      />
      {/* Keeps the text readable over the photo. */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1d1512] via-[#1d1512]/60 to-[#1d1512]/40 lg:bg-gradient-to-l lg:from-[#1d1512]/90 lg:via-[#1d1512]/20 lg:to-transparent" />

      <div className="relative mx-auto w-11/12 pb-14 lg:pb-0">
        <div className="lg:ml-auto lg:w-[30%] lg:min-w-[21rem]">
          <h1 className="text-5xl leading-[1.08] xl:text-6xl">
            A gift box with their name on it
          </h1>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-white/85">
            Choose the box, fill it with gifts and write the card.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/custom-box"
              className="rounded-full bg-white px-7 py-3 font-medium text-[#2c2420] transition-colors hover:bg-[#d9cbbf]"
            >
              Build a box
            </Link>
            <Link
              href="/gifts"
              className="rounded-full border border-white/70 px-7 py-3 font-medium transition-colors hover:bg-white/15"
            >
              Browse gifts
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
