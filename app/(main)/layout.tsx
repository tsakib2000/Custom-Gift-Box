import NavigationBar from "@/Components/Navigation";
import Footer from "@/Components/Footer";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <NavigationBar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
