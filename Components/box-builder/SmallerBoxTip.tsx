"use client";

import { useBoxDraft } from "@/app/box-draft";
import { getSmallerBoxes } from "@/lib/gift-box";
import { formatMoney, getDefaultVariant } from "@/lib/shopify/display";
import { useBuilder } from "./BuilderProvider";
import { outlineButton } from "./styles";

/** Suggests the smallest box that still fits the chosen gifts. Shows nothing if there isn't one. */
export default function SmallerBoxTip() {
  const { catalog, giftBox } = useBuilder();
  const box = useBoxDraft((state) => state.box);
  const setBox = useBoxDraft((state) => state.setBox);
  const boxes = getSmallerBoxes(giftBox, catalog);

  if (!box || boxes.length === 0) return null;

  return (
    <aside
      aria-label="Smaller box suggestion"
      className="mx-auto mb-10 max-w-2xl rounded-lg bg-[#f5f3f0] p-5 text-[#2c2420]"
    >
      <p className="font-medium">Your gifts fit in a smaller box</p>
      <p className="mt-1 text-sm text-[#6b5847]">
        You&apos;re using {giftBox.used} of {giftBox.capacity}{" "}
        spaces. Switch and we&apos;ll keep your gifts, card and the name on the lid.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {boxes.map((smaller) => (
          <button
            key={smaller.id}
            type="button"
            onClick={() => setBox({ ...box, productId: smaller.id })}
            className={outlineButton}
          >
            {smaller.title}, {formatMoney(getDefaultVariant(smaller).price)}
          </button>
        ))}
      </div>
    </aside>
  );
}
