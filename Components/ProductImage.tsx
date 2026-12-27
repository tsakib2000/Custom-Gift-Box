import Image from "next/image";
import type { ShopifyImage } from "@/lib/shopify/types";

interface ProductImageProps {
  image: ShopifyImage | null;
  title: string;
  sizes: string;
}

/** Fills its (relative) parent. Shopify products aren't required to have a photo. */
export default function ProductImage({ image, title, sizes }: ProductImageProps) {
  if (!image) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-xs text-[#a89880]">
        No image
      </div>
    );
  }
  return (
    <Image
      src={image.url}
      alt={image.altText || title}
      fill
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      sizes={sizes}
    />
  );
}
