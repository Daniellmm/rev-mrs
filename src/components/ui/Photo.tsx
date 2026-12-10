import Image from "next/image";
import type { ImageAsset } from "@/content/types";

/**
 * Every photo goes through here, covering its box (or, with `fit="contain"`, shown whole and
 * anchored to the bottom, for cut-outs). The parent must be `relative` and have a size or aspect ratio.
 * A covering photo is cropped around the editor's focus point when it has one.
 */
export function Photo({
  asset,
  sizes,
  priority = false,
  fit = "cover",
  className = "",
}: {
  asset: ImageAsset;
  sizes: string;
  priority?: boolean;
  fit?: "cover" | "contain";
  className?: string;
}) {
  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      fill
      sizes={sizes}
      preload={priority}
      className={`${fit === "cover" ? "object-cover" : "object-contain object-bottom"} ${className}`}
      style={fit === "cover" && asset.focal ? { objectPosition: `${asset.focal.x}% ${asset.focal.y}%` } : undefined}
    />
  );
}
