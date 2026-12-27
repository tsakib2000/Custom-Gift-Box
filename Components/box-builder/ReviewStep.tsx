"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBoxDraft } from "@/app/box-draft";
import { useCart } from "@/app/store";
import { getProblem, getSize, type GiftBoxDraft } from "@/lib/gift-box";
import { formatMoney, getDisplayPrice } from "@/lib/shopify/display";
import { useBuilder } from "./BuilderProvider";
import { FONT_CLASSES } from "./fonts";
import QuantityControl from "./QuantityControl";
import StepHeader from "./StepHeader";
import { solidButton } from "./styles";

function Section({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#e8e0d6] bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-[0.14em] text-[#8a7560] uppercase">
          {title}
        </h2>
        <Link
          href={href}
          aria-label={`Change ${title.toLowerCase()}`}
          className="text-xs text-[#8a7560] underline underline-offset-4"
        >
          Change
        </Link>
      </div>
      {children}
    </section>
  );
}

export default function ReviewStep() {
  const router = useRouter();
  const { giftBox } = useBuilder();
  const box = useBoxDraft((state) => state.box);
  const gifts = useBoxDraft((state) => state.gifts);
  const card = useBoxDraft((state) => state.card);
  const setGift = useBoxDraft((state) => state.setGift);
  const reset = useBoxDraft((state) => state.reset);
  const addGiftBox = useCart((state) => state.addGiftBox);
  const pending = useCart((state) => state.pending > 0);

  // StepGuard only renders this step once both are chosen.
  if (!box || !card || !giftBox.box || !giftBox.card) return null;

  const draft: GiftBoxDraft = { box, gifts, card };
  const problem = getProblem(draft, giftBox);
  const missing = gifts.filter(
    (g) => !giftBox.gifts.some((found) => found.variant.id === g.variantId),
  );

  async function handleAdd() {
    if (await addGiftBox(draft)) {
      reset();
      router.push("/custom-box");
    }
  }

  return (
    <>
      <StepHeader title="Review Your Gift Box">
        Check everything looks right, then add it to your cart.
      </StepHeader>

      <div className="mx-auto grid max-w-2xl gap-4">
        <Section title="Box" href="/custom-box">
          <div className="flex justify-between gap-4 text-[#2c2420]">
            <p>{giftBox.box.title}</p>
            <p>{getDisplayPrice(giftBox.box)}</p>
          </div>
          {box.text && (
            <p className={`mt-2 text-2xl break-words text-[#8a7560] ${FONT_CLASSES[box.font]}`}>
              {box.text}
            </p>
          )}
        </Section>

        <Section title="Gifts" href="/custom-box/items">
          {giftBox.gifts.length === 0 && (
            <p className="text-sm text-[#8a7560]">No gifts yet. Your box will arrive empty.</p>
          )}
          <ul className="grid gap-3">
            {giftBox.gifts.map(({ product, variant, quantity }) => (
              <li
                key={variant.id}
                className="flex flex-wrap items-center justify-between gap-3 text-[#2c2420]"
              >
                <p className="flex-1">
                  {product.title}
                  {product.variants.nodes.length > 1 && ` (${variant.title})`}
                </p>
                <QuantityControl
                  label={product.title}
                  quantity={quantity}
                  canIncrease={giftBox.used + getSize(product) <= giftBox.capacity}
                  onChange={(q) => setGift(variant.id, q)}
                />
                <p className="w-28 text-right">
                  {formatMoney({
                    amount: String(Number(variant.price.amount) * quantity),
                    currencyCode: variant.price.currencyCode,
                  })}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Card" href="/custom-box/card">
          <div className="flex justify-between gap-4 text-[#2c2420]">
            <p>{giftBox.card.title}</p>
            <p>{getDisplayPrice(giftBox.card)}</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm break-words text-[#8a7560]">
            {card.to && <p>To: {card.to}</p>}
            {card.message && <p className="whitespace-pre-wrap">{card.message}</p>}
            {card.from && <p>From: {card.from}</p>}
            {!card.to && !card.message && !card.from && <p>Blank card</p>}
          </div>
        </Section>

        {problem && (
          <div role="alert" className="text-center text-sm text-[#b4534a]">
            <p>{problem}</p>
            {missing.length > 0 && (
              <button
                type="button"
                onClick={() => missing.forEach((g) => setGift(g.variantId, 0))}
                className="mt-1 cursor-pointer underline underline-offset-4"
              >
                Remove unavailable gifts
              </button>
            )}
          </div>
        )}
        <button
          type="button"
          disabled={pending || problem !== null}
          onClick={handleAdd}
          className={`${solidButton} py-3.5`}
        >
          {pending ? "Adding…" : "Add Gift Box to Cart"}
        </button>
      </div>
    </>
  );
}
