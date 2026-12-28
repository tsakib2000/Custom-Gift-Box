"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatMoney } from "@/lib/shopify/display";
import { notifyWarning } from "@/lib/notify";
import { useBuilder } from "./BuilderProvider";
import { STEPS, STEP_HINTS, canOpenStep, getFirstOpenStep } from "./steps";
import { solidButton } from "./styles";

export default function SummaryBar() {
  const pathname = usePathname();
  const { giftBox } = useBuilder();
  const { box, card, gifts, used, capacity, total, currencyCode } = giftBox;
  const current = STEPS.findIndex((s) => s.href === pathname);
  const next = STEPS[current + 1];
  const previous = STEPS[current - 1];
  const locked = next !== undefined && !canOpenStep(current + 1, giftBox);
  const giftCount = gifts.reduce((n, g) => n + g.quantity, 0);

  return (
    <div className="sticky bottom-0 z-20 mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-t-2xl border border-[#e8e0d6] bg-[#faf8f2] px-4 py-3 shadow-[0_-8px_30px_rgba(138,117,96,0.12)] sm:px-6">
      <div className="min-w-0 text-sm text-[#2c2420]">
        <p className="truncate">{box ? box.title : "No box chosen yet"}</p>
        <p className="text-xs text-[#6b5847]">
          {giftCount} {giftCount === 1 ? "gift" : "gifts"}
          {card ? " · card added" : ""}
        </p>
        {locked && (
          <p id="step-hint" className="text-xs font-medium text-[#2c2420]">
            {STEP_HINTS[getFirstOpenStep(giftBox)]}
          </p>
        )}
      </div>

      {box && Number.isFinite(capacity) && (
        <div className="order-last w-full sm:order-none sm:w-48">
          <div
            role="progressbar"
            aria-label="Box space used"
            aria-valuemin={0}
            aria-valuemax={capacity}
            aria-valuenow={Math.min(used, capacity)}
            className="h-2 overflow-hidden rounded-full bg-[#e8e0d6]"
          >
            <div
              className={`h-full rounded-full transition-all ${used > capacity ? "bg-[#b4534a]" : "bg-[#8a7560]"}`}
              style={{ width: `${Math.min((used / capacity) * 100, 100)}%` }}
            />
          </div>
          <p className="mt-1 text-center text-xs text-[#6b5847]">
            {used} of {capacity} spaces used
          </p>
        </div>
      )}

      <div className="flex items-center gap-3">
        {currencyCode && (
          <span className="text-lg text-[#2c2420]">
            {formatMoney({ amount: String(total), currencyCode })}
          </span>
        )}
        {previous && (
          <Link href={previous.href} className="text-sm text-[#6b5847] underline-offset-4 hover:underline">
            Back
          </Link>
        )}
        {next &&
          (locked ? (
            <button
              type="button"
              aria-disabled="true"
              aria-describedby="step-hint"
              onClick={() => notifyWarning(STEP_HINTS[getFirstOpenStep(giftBox)])}
              className={`${solidButton} opacity-40`}
            >
              {next.label}
            </button>
          ) : (
            <Link href={next.href} className={solidButton}>
              {next.label}
            </Link>
          ))}
      </div>
    </div>
  );
}
