import Image from "next/image";
import Link from "next/link";

interface AuthShellProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  quote: { text: string; author: string };
}

export default function AuthShell({
  children,
  title,
  subtitle,
  footer,
  quote,
}: AuthShellProps) {
  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Left — image */}
      <aside className="relative hidden lg:block overflow-hidden bg-[#2c2420]">
        <Image
          src="/auth.png"
          alt="Curated gift box"
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2c2420]/90 via-[#2c2420]/25 to-transparent" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white/90 transition hover:text-white"
          >
            <Image src="/logo_white.png" alt="Box & tale home" width={72} height={72} />
          </Link>

          <figure className="max-w-md">
            <blockquote className="text-2xl leading-snug text-white">
              {quote.text}
            </blockquote>
            <figcaption className="mt-4 text-xs text-white/55">
              {quote.author}
            </figcaption>
          </figure>
        </div>
      </aside>

      {/* Right — form */}
      <section className="flex items-center justify-center bg-white px-6 py-14 sm:px-10">
        <div className="w-full max-w-[26rem]">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2.5 text-[#2c2420] lg:hidden"
          >
            <Image
              src="/logo_white.png"
              alt="Box & tale home"
              width={72}
              height={72}
              className="brightness-0"
            />
          </Link>

          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl text-[#2c2420]">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#6b5847]">
              {subtitle}
            </p>
          </header>

          {children}

          <div className="mt-8 text-center text-sm text-[#6b5847]">{footer}</div>
        </div>
      </section>
    </div>
  );
}