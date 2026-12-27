"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { CartDrawer } from "./CartDrawer";
import { useTheme, useAuth } from "@/app/store";

function NavigationBar() {
  const theme = useTheme((state) => state.theme);
  console.log("Current theme:", theme); // Log the current theme to the console
  const pathname = usePathname();
  const customer = useAuth((state) => state.customer);
  const signOutForm = useRef<HTMLFormElement>(null);
  const returnTo = `?next=${encodeURIComponent(pathname)}`;
  const isHome = pathname === "/";

  const menuLinks = [
    {
      name: "BUILD A BOX",
      link: "custom-box",
    },
    {
      name: "PREMADE",
      link: "premade",
    },
    {
      name: "CORPORATE GIFTS",
      link: "corporateGifts",
    },
    {
      name: "BLOG",
      link: "blog",
    },
    {
      name: "ABOUT US",
      link: "aboutUs",
    },
  ];

  return (
    <div
      className={`${
        isHome
          ? "bg-transparent absolute top-[130.5px] left-1/2 -translate-x-1/2 w-11/12 mx-auto"
          : "bg-[#a3907a] relative w-full"
      }`}
    >
      <div className="flex justify-between items-center py-2.5 w-11/12 mx-auto">
        <div>
          <Link href={"/"}>
            <Image width={80} height={80} src="/logo_white.png" alt="logo" />
          </Link>
        </div>

        <div className="">
          <ul className="flex gap-7 *:text-white font-light w-full justify-end mb-2">
            {customer ? (
              <li>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="max-w-[10rem] truncate uppercase tracking-[0.1em] transition hover:opacity-80"
                    >
                      {customer.name}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-60 bg-white mr-1.5" align="end">
                    <DropdownMenuLabel className="truncate text-xs text-[#8a7560]">
                      {customer.email}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="cursor-pointer focus:bg-gray-100">
                      <a href={customer.accountUrl}>My orders</a>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer text-[#b4534a] focus:bg-gray-100"
                      onSelect={() => signOutForm.current?.requestSubmit()}
                    >
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                {/* Outside the menu, which is removed from the page as it closes. */}
                <form ref={signOutForm} action="/auth/logout" method="post" />
              </li>
            ) : (
              <>
                <li>
                  <Link href={`/login${returnTo}`}>Login</Link>
                </li>
                <li>
                  <Link href={`/register${returnTo}`}>Register</Link>
                </li>
              </>
            )}
            <li><CartDrawer/></li>
          </ul>
          <ul className="hidden md:flex gap-4 text-white font-bold">
            {menuLinks.map((link) => (
              <li key={link.link}>
                <Link href={`/${link.link}`}>{link.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="block md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="bg-[#262626] text-white">Menu</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-white mr-1.5">
              {menuLinks.map((link) => (
                <DropdownMenuItem key={link.link} className="hover:bg-gray-200">
                  <Link href={`/${link.link}`}>{link.name}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

export default NavigationBar;