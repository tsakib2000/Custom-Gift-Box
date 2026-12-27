"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useOverlayState } from "@heroui/react";
import { useBoxDraft } from "@/app/box-draft";
import { BOX_TEXT_MAX, FONT_NAMES } from "@/lib/gift-box";
import { getDisplayPrice } from "@/lib/shopify/display";
import type { Product } from "@/lib/shopify/types";
import CustomizeModal, { ModalLayout } from "./CustomizeModal";
import { FONT_CLASSES } from "./fonts";
import { field, outlineButton } from "./styles";

function BoxForm({ box, onDone }: { box: Product; onDone: () => void }) {
  const chosen = useBoxDraft((state) => state.box);
  const setBox = useBoxDraft((state) => state.setBox);
  const router = useRouter();
  const [text, setText] = useState(chosen?.text ?? "");
  const [font, setFont] = useState(chosen?.font ?? FONT_NAMES[0]);
  // The second product photo is the blank box the custom text is previewed on.
  const previewImage = box.images.nodes[1] ?? box.featuredImage;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBox({ productId: box.id, text: text.trim(), font });
    onDone();
    router.push("/custom-box/items");
  }

  return (
    <ModalLayout
      label={box.title}
      preview={
        <>
          <div className="absolute inset-0 bg-[#a3907a]" />
          {previewImage && (
            <Image
              src={previewImage.url}
              alt={previewImage.altText || box.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          )}
          <p
            className={`relative max-w-full px-12 text-center text-3xl break-words text-white [text-shadow:0_0_2px_rgb(44_36_32/0.9),0_1px_8px_rgb(44_36_32/0.65)] ${FONT_CLASSES[font]}`}
          >
            {text}
          </p>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-5 text-center">
        <div>
          <h2 className="font-serif text-xl leading-tight text-[#8a7560] md:text-2xl">
            {box.title}
          </h2>
          <p className="mt-1 text-base font-bold text-[#2c2420]">{getDisplayPrice(box)}</p>
          <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-gray-500">
            {box.description}
          </p>
        </div>

        <label className="flex flex-col gap-1 text-xs font-semibold text-gray-500">
          Customize with Their Name or Writing
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={BOX_TEXT_MAX}
            placeholder="Customize It!"
            className={`${field} font-normal`}
          />
          <span className="text-right font-normal text-gray-400">
            {BOX_TEXT_MAX - text.length} left
          </span>
        </label>

        <fieldset>
          <legend className="mb-2 w-full text-xs font-semibold text-gray-500">
            Choose The Font
          </legend>
          <div className="flex flex-wrap justify-center gap-1.5">
            {FONT_NAMES.map((name, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === font}
                onClick={() => setFont(name)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs transition-colors ${FONT_CLASSES[name]} ${
                  name === font
                    ? "border-transparent bg-[#7f7f7f] text-white"
                    : "border-[#d1cfcc] bg-white text-gray-500 hover:bg-gray-50"
                }`}
              >
                Font {"ABCDE"[index]}
              </button>
            ))}
          </div>
        </fieldset>

        <button type="submit" className={outlineButton}>
          Use This Box
        </button>
      </form>
    </ModalLayout>
  );
}

export default function BoxModal({ box, chosen }: { box: Product; chosen: boolean }) {
  const state = useOverlayState();
  return (
    <CustomizeModal state={state} trigger={chosen ? "Edit Box" : "Choose Box"}>
      <BoxForm box={box} onDone={state.close} />
    </CustomizeModal>
  );
}
