import Image from "next/image";
import Link from "next/link";

const shop = [
  { name: "Build a box", href: "/custom-box" },
  { name: "Gifts", href: "/gifts" },
  { name: "Corporate gifts", href: "/corporateGifts" },
];

const help = [
  { name: "How it works", href: "/how-it-works" },
  { name: "Common questions", href: "/how-it-works#questions" },
  { name: "Sign in", href: "/login" },
];

function LinkList({ title, links }: { title: string; links: typeof shop }) {
  return (
    <nav aria-label={title}>
      <p className="font-medium">{title}</p>
      <ul className="mt-4 space-y-3 text-white/75">
        {links.map(({ name, href }) => (
          <li key={href}>
            <Link href={href} className="transition-colors hover:text-white">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#2c2420] text-white">
      <div className="mx-auto grid w-11/12 max-w-7xl grid-cols-2 gap-10 py-14 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Link href="/">
            <Image width={72} height={72} src="/logo_white.png" alt="Box & tale home" />
          </Link>
          <p className="mt-4 max-w-xs leading-relaxed text-white/75">
            Gift boxes made for one person, with their name on the lid.
          </p>
        </div>
        <LinkList title="Shop" links={shop} />
        <LinkList title="Help" links={help} />
        <div className="col-span-2 md:col-span-1">
          <p className="font-medium">Contact</p>
          <a
            href="mailto:info@customgiftbox.com"
            className="mt-4 inline-block text-white/75 transition-colors hover:text-white"
          >
            info@customgiftbox.com
          </a>
        </div>
      </div>
      <p className="mx-auto w-11/12 max-w-7xl border-t border-white/15 py-5 text-sm text-white/65">
        &copy; {new Date().getFullYear()} Custom Gift Box
      </p>
    </footer>
  );
}
