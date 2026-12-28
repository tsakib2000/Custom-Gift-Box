"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBoxDraft } from "@/app/box-draft";
import { BOX_TEXT_MAX, FONT_NAMES } from "@/lib/gift-box";
import type { Product } from "@/lib/shopify/types";
import { FONT_CLASSES } from "./box-builder/fonts";
import { field, solidButton } from "./box-builder/styles";

/** Lets visitors see a name on a box before they start building one. */
export default function NamePreview({ boxes }: { boxes: Product[] }) {
  const available = boxes.filter((b) => b.availableForSale && b.featuredImage);
  const router = useRouter();
  const setBox = useBoxDraft((state) => state.setBox);
  const [boxId, setBoxId] = useState(available[0]?.id);
  const [text, setText] = useState("Amelia");
  const [font, setFont] = useState<(typeof FONT_NAMES)[number]>("Great Vibes");

  const box = available.find((b) => b.id === boxId);
  if (!box) return null;
  // The second product photo is the blank lid the name is previewed on.
  const photo = box.images.nodes[1] ?? box.featuredImage!;

  async function start(e: React.FormEvent) {
    e.preventDefault();
    // Load any saved draft first, or saving this box would erase its gifts.
    await useBoxDraft.persist.rehydrate();
    setBox({ productId: box!.id, text: text.trim(), font });
    router.push("/custom-box");
  }

  return (
    <section className="mx-auto grid w-11/12 max-w-7xl items-center gap-10 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-[#a3907a]">
        <Image
          src={photo.url}
          alt={photo.altText || box.title}
          fill
          sizes="(max-width: 1024px) 92vw, 600px"
          className="object-cover"
        />
        <p
          aria-live="polite"
          className={`relative max-w-full px-12 text-center text-4xl break-words text-white [text-shadow:0_0_2px_rgb(44_36_32/0.9),0_1px_8px_rgb(44_36_32/0.65)] sm:text-6xl ${FONT_CLASSES[font]}`}
        >
          {text}
        </p>
      </div>

      <form onSubmit={start}>
        <h2 className="text-4xl leading-tight text-[#2c2420] lg:text-5xl">See their name on it</h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-[#6b5847]">
          Type a name or a few words, then pick the lettering and the box.
        </p>

        <label className="mt-8 block max-w-md">
          <span className="font-medium text-[#2c2420]">Name or message</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={BOX_TEXT_MAX}
            className={`${field} mt-2`}
          />
        </label>

        <fieldset className="mt-6">
          <legend className="font-medium text-[#2c2420]">Lettering</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {FONT_NAMES.map((name) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={name === font}
                onClick={() => setFont(name)}
                className="h-12 max-w-[10rem] cursor-pointer truncate rounded-lg border border-[#d8cfc5] px-4 text-lg text-[#2c2420] transition-colors hover:border-[#2c2420] aria-pressed:border-[#2c2420] aria-pressed:bg-[#2c2420] aria-pressed:text-white"
              >
                <span className={FONT_CLASSES[name]}>{text.trim() || "Name"}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="font-medium text-[#2c2420]">Box</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {available.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-label={b.title}
                aria-pressed={b.id === box.id}
                onClick={() => setBoxId(b.id)}
                className="relative size-16 cursor-pointer overflow-hidden rounded-lg ring-offset-2 aria-pressed:ring-2 aria-pressed:ring-[#2c2420]"
              >
                <Image src={b.featuredImage!.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
          <p className="mt-3 text-[#6b5847]">{box.title}</p>
        </fieldset>

        <button type="submit" className={`${solidButton} mt-8`}>
          Start with this box
        </button>
      </form>
    </section>
  );
}
