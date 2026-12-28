"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBoxDraft } from "@/app/box-draft";
import { useBuilder } from "./BuilderProvider";
import { STEPS, STEP_HINTS, canOpenStep, getFirstOpenStep } from "./steps";
import { solidButton } from "./styles";

/** Sends visitors who open a later step directly back to what's missing. */
export default function StepGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrated = useBoxDraft((state) => state.hydrated);
  const { giftBox } = useBuilder();
  const current = STEPS.findIndex((s) => s.href === pathname);

  if (canOpenStep(current, giftBox)) return children;
  if (!hydrated) {
    return <p className="py-20 text-center text-[#6b5847]">Loading your box…</p>;
  }

  const first = getFirstOpenStep(giftBox);
  const missing = STEPS[first];
  return (
    <div className="flex flex-col items-center gap-5 py-20 text-center">
      <p className="text-[#6b5847]">
        {STEP_HINTS[first]}
      </p>
      <Link href={missing.href} className={solidButton}>
        {missing.label}
      </Link>
    </div>
  );
}
