"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useOverlayState } from "@heroui/react";
import { useBoxDraft } from "@/app/box-draft";
import { CARD_MESSAGE_MAX, CARD_NAME_MAX } from "@/lib/gift-box";
import { getDisplayPrice } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";
import CustomizeModal, { ModalLayout } from "./CustomizeModal";
import { field, outlineButton } from "./styles";

function CardForm({ card, onDone }: { card: Product; onDone: () => void }) {
  const chosen = useBoxDraft((state) => state.card);
  const setCard = useBoxDraft((state) => state.setCard);
  const router = useRouter();
  const [to, setTo] = useState(chosen?.to ?? "");
  const [from, setFrom] = useState(chosen?.from ?? "");
  const [message, setMessage] = useState(chosen?.message ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCard({
      productId: card.id,
      to: to.trim(),
      from: from.trim(),
      message: message.trim(),
    });
    onDone();
    router.push("/custom-box/review");
  }

  return (
    <ModalLayout
      label={card.title}
      preview={
        <div className="flex h-full w-full items-center justify-center bg-[#f5f0ea] p-6">
          <div className="flex max-h-full min-h-[200px] w-full max-w-[260px] flex-col justify-center gap-3 overflow-y-auto bg-white p-5 text-center font-serif text-sm text-[#2c2420] shadow-md md:min-h-[360px]">
            {to && <p className="break-words">To {to}</p>}
            <p className="break-words whitespace-pre-wrap">
              {message || <span className="text-gray-400">Your message appears here</span>}
            </p>
            {from && <p className="break-words">From {from}</p>}
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="text-center">
          <h2 className="font-serif text-xl text-[#8a7560] md:text-2xl">{card.title}</h2>
          <p className="mt-1 text-base font-bold text-[#2c2420]">{getDisplayPrice(card)}</p>
        </div>
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-500">
          Recipient name
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            maxLength={CARD_NAME_MAX}
            className={`${field} font-normal`}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-500">
          Sender name
          <input
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            maxLength={CARD_NAME_MAX}
            className={`${field} font-normal`}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-500">
          Message (leave empty for a blank card)
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={CARD_MESSAGE_MAX}
            rows={5}
            className={`${field} resize-none font-normal`}
          />
          <span className="text-right font-normal text-gray-400">
            {CARD_MESSAGE_MAX - message.length} left
          </span>
        </label>
        <button type="submit" className={outlineButton}>
          Use This Card
        </button>
      </form>
    </ModalLayout>
  );
}

export default function CardModal({ card, chosen }: { card: Product; chosen: boolean }) {
  const state = useOverlayState();
  return (
    <CustomizeModal state={state} trigger={chosen ? "Edit Card" : "Choose Card"}>
      <CardForm card={card} onDone={state.close} />
    </CustomizeModal>
  );
}
