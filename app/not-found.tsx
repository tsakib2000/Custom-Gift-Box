import Link from "next/link";
import Footer from "@/Components/Footer";
import NavigationBar from "@/Components/Navigation";
import PageHeader from "@/Components/PageHeader";
import { outlineButton, solidButton } from "@/Components/box-builder/styles";

export const metadata = { title: "Page not found — Box & tale" };

export default function NotFound() {
  return (
    <>
      <NavigationBar />
      <main className="mx-auto w-11/12 max-w-7xl flex-1 py-20 lg:py-32">
        <PageHeader title="We can't find that page">
          The link may be old, or the address may have a typo.
        </PageHeader>
        <div className="flex flex-wrap gap-3">
          <Link href="/custom-box" className={solidButton}>
            Build a box
          </Link>
          <Link href="/" className={outlineButton}>
            Go to the homepage
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
