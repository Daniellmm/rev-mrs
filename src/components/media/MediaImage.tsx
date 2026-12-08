"use client";

import Image from "next/image";
import { useState } from "react";
import type { ImageAsset } from "@/content/types";
import { fallbackFor } from "@/lib/youtube/images";

/**
 * A covering photo, like `Photo`, that swaps a missing YouTube image for the smaller one
 * YouTube always has. The parent must be `relative` with a size or aspect ratio.
 */
export function MediaImage({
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
  const [src, setSrc] = useState(asset.src);
  const [prevAsset, setPrevAsset] = useState(asset.src);
  if (prevAsset !== asset.src) {
    setPrevAsset(asset.src);
    setSrc(asset.src);
  }

  return (
    <Image
      src={src}
      alt={asset.alt}
      fill
      sizes={sizes}
      preload={priority}
      onError={() => {
        const next = fallbackFor(src);
        if (next) setSrc(next);
      }}
      className={`object-cover ${className}`}
    />
  );
}
