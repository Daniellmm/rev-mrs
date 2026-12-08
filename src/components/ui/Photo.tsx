import Image from "next/image";
import type { ImageAsset } from "@/content/types";

/**
 * Every photo goes through here, covering its box.
 * The parent must be `relative` and have a size or aspect ratio.
 */
export function Photo({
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
      className={`object-cover ${className}`}
    />
  );
}
