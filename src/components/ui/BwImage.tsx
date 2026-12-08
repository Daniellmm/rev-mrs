import Image from "next/image";
import type { ImageAsset } from "@/content/types";

/**
 * Every photo goes through here: black and white, covering its box.
 * The parent must be `relative` and have a size or aspect ratio.
 */
export function BwImage({
  asset,
  sizes,
  priority = false,
  className = "",
}: {
  asset: ImageAsset;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      fill
      sizes={sizes}
      preload={priority}
      className={`photo-bw object-cover ${className}`}
    />
  );
}
