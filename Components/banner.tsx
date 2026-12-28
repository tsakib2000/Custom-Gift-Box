import Image from "next/image";
import Link from "next/link";

interface BannerProps {
  step: string;
  title: string;
  text: string;
  link: { href: string; label: string };
  image: { src: string; alt: string };
  reverse?: boolean;
}

function Banner({ step, title, text, link, image, reverse = false }: BannerProps) {
  return (
    <section className="mx-auto grid w-11/12 max-w-7xl lg:grid-cols-2">
      <div
        className={`bg-[#d9cbbf] flex items-center px-8 py-14 md:px-16 ${reverse ? "lg:order-2" : "lg:order-1"}`}
      >
        <div className="max-w-xl text-[#2c2420]">
          <p className="mb-3 text-[#5c4a3d]">
            {step}
          </p>

          <h2 className="text-4xl leading-tight lg:text-5xl">
            {title}
          </h2>

          <p className="mt-4 text-lg text-[#5c4a3d] leading-relaxed">{text}</p>

          <Link
            href={link.href}
            className="mt-8 inline-block rounded-full bg-[#2c2420] px-7 py-3 font-medium text-white transition-colors hover:bg-[#5c4a3d]"
          >
            {link.label}
          </Link>
        </div>
      </div>

      <div className={`relative min-h-[340px] lg:min-h-[540px] bg-[#f5f3f0] ${reverse ? "lg:order-1" : "lg:order-2"}`}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 1024px) 92vw, 46vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}

export default Banner;
