"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { CartDrawer } from "./CartDrawer";
import { useAuth } from "@/app/store";

const menuLinks = [
  { name: "Build a box", href: "/custom-box" },
  { name: "Gifts", href: "/gifts" },
  { name: "Corporate gifts", href: "/corporateGifts" },
  { name: "How it works", href: "/how-it-works" },
];

const menuItem = "cursor-pointer py-2 text-base focus:bg-[#f5f3f0]";

export default function NavigationBar() {
  const pathname = usePathname();
  const customer = useAuth((state) => state.customer);
  const signOutForm = useRef<HTMLFormElement>(null);
  const loginHref = `/login?next=${encodeURIComponent(pathname)}`;
  const isHome = pathname === "/";

  return (
    <header
      className={
        isHome
          ? "absolute inset-x-0 top-0 z-30 text-white"
          : "border-b border-[#eee6dc] bg-white text-[#2c2420]"
      }
    >
      <div className={`mx-auto flex w-11/12 items-center gap-8 py-3 ${isHome ? "" : "max-w-7xl"}`}>
        <Link href="/" className="shrink-0">
          <Image
            width={64}
            height={64}
            src="/logo_white.png"
            alt="Box & tale home"
            className={isHome ? "" : "brightness-0"}
          />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-7">
            {menuLinks.map(({ name, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname.startsWith(href) ? "page" : undefined}
                  className="underline-offset-8 hover:underline aria-[current=page]:underline"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-6">
          {customer ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className="max-w-[10rem] cursor-pointer truncate">
                    {customer.name}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-60 bg-white" align="end">
                  <DropdownMenuLabel className="truncate text-sm text-[#6b5847]">
                    {customer.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className={menuItem}>
                    <a href={customer.accountUrl}>My orders</a>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={`${menuItem} text-[#b4534a]`}
                    onSelect={() => signOutForm.current?.requestSubmit()}
                  >
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {/* Outside the menu, which is removed from the page as it closes. */}
              <form ref={signOutForm} action="/auth/logout" method="post" className="hidden" />
            </>
          ) : (
            <Link href={loginHref} className="underline-offset-8 hover:underline">
              Sign in
            </Link>
          )}

          <CartDrawer />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="Menu" className="cursor-pointer p-1 md:hidden">
                <Menu size={24} strokeWidth={1.6} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-white" align="end">
              {menuLinks.map(({ name, href }) => (
                <DropdownMenuItem key={href} asChild className={menuItem}>
                  <Link href={href}>{name}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
