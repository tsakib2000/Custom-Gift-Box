import type { Metadata } from "next";
import { Figtree, Marcellus } from "next/font/google";
import QueryProvider from "@/Components/QueryProvider";
import AuthListener from "@/Components/AuthListener";
import Toaster from "@/Components/Toaster";
import "./globals.css";

const body = Figtree({ variable: "--font-body", subsets: ["latin"] });
const display = Marcellus({ variable: "--font-display", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Box & tale: custom gift boxes",
  description: "Build a gift box with their name on it. Choose the box, the gifts and the card.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <QueryProvider>
          <AuthListener />
          {children}
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
