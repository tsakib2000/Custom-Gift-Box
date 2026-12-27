import Anouncement from "@/Components/anouncement";
import NavigationBar from "@/Components/Navigation";
import Footer from "@/Components/Footer";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Anouncement />
      <div className="relative">
        <NavigationBar />
      </div>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
