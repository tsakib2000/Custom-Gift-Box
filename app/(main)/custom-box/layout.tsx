import BuilderProvider from "@/Components/box-builder/BuilderProvider";
import StepGuard from "@/Components/box-builder/StepGuard";
import StepIndicator from "@/Components/box-builder/StepIndicator";
import SummaryBar from "@/Components/box-builder/SummaryBar";
import { getBuilderCatalog } from "@/lib/shopify/products";

export default async function BuildABoxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BuilderProvider catalog={await getBuilderCatalog()}>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <StepIndicator />
        <StepGuard>{children}</StepGuard>
        <SummaryBar />
      </div>
    </BuilderProvider>
  );
}
