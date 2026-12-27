"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import { useBoxDraft } from "@/app/box-draft";
import { resolveGiftBox, type Catalog, type GiftBox } from "@/lib/gift-box";

interface Builder {
  catalog: Catalog;
  giftBox: GiftBox;
}

const BuilderContext = createContext<Builder | null>(null);

export function useBuilder(): Builder {
  const builder = useContext(BuilderContext);
  if (!builder) throw new Error("useBuilder must be used inside BuilderProvider");
  return builder;
}

export default function BuilderProvider({
  catalog,
  children,
}: {
  catalog: Catalog;
  children: React.ReactNode;
}) {
  const box = useBoxDraft((state) => state.box);
  const gifts = useBoxDraft((state) => state.gifts);
  const card = useBoxDraft((state) => state.card);

  useEffect(() => {
    useBoxDraft.persist.rehydrate();
  }, []);

  const builder = useMemo(
    () => ({ catalog, giftBox: resolveGiftBox({ box, gifts, card }, catalog) }),
    [catalog, box, gifts, card],
  );

  return (
    <BuilderContext.Provider value={builder}>{children}</BuilderContext.Provider>
  );
}
