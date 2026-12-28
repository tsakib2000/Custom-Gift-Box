"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { notifyWarning } from "@/lib/notify";
import { useBuilder } from "./BuilderProvider";
import { STEPS, STEP_HINTS, canOpenStep, getFirstOpenStep } from "./steps";

export default function StepIndicator() {
  const pathname = usePathname();
  const { giftBox } = useBuilder();
  const current = STEPS.findIndex((s) => s.href === pathname);

  return (
    <nav aria-label="Build a box steps" className="mb-12">
      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map((step, index) => {
          const content = (
            <>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                  index === current
                    ? "border-[#8a7560] bg-[#8a7560] text-white"
                    : "border-[#d8cfc5] text-[#6b5847]"
                }`}
              >
                {index + 1}
              </span>
              <span className="text-xs sm:text-sm">{step.label}</span>
            </>
          );
          const layout =
            "flex flex-col items-center justify-center gap-2 text-center text-[#6b5847] sm:flex-row";
          return (
            <li key={step.href}>
              {canOpenStep(index, giftBox) ? (
                <Link
                  href={step.href}
                  aria-current={index === current ? "step" : undefined}
                  className={layout}
                >
                  {content}
                </Link>
              ) : (
                <button
                  type="button"
                  aria-disabled="true"
                  onClick={() => notifyWarning(STEP_HINTS[getFirstOpenStep(giftBox)])}
                  className={`${layout} w-full cursor-pointer opacity-50`}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
