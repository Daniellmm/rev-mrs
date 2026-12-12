import Image from "next/image";
import Link from "next/link";
import type { DefaultCellComponentProps } from "payload";

const SIZE = 80;

type ImageRow = {
  id: number | string;
  alt?: string | null;
  url?: string | null;
  focalX?: number | null;
  focalY?: number | null;
  sizes?: { thumbnail?: { url?: string | null } | null } | null;
};

type Props = Pick<DefaultCellComponentProps, "collectionSlug" | "link" | "linkURL" | "rowData">;

/** Where clicking an image in the list goes: the image's own page. */
export const imageHref = ({ collectionSlug, linkURL, rowData }: Omit<Props, "link">) =>
  linkURL ?? `/admin/collections/${collectionSlug}/${(rowData as ImageRow).id}`;

/**
 * The Images list's picture column: the image's small preview, cropped around its focus point,
 * so whoever runs the dashboard finds a photo by looking at it rather than by its file name.
 * In the column Payload links (the first), clicking the picture opens the image.
 * Payload 3.95 also renders a ui field's Cell on the image's own page, without a row: there
 * it draws nothing.
 */
export function ImageThumbCell({ collectionSlug, link, linkURL, rowData }: Props) {
  if (!rowData) return null;
  const row = rowData as ImageRow;
  const src = row.sizes?.thumbnail?.url || row.url;
  const focal = typeof row.focalX === "number" && typeof row.focalY === "number" ? `${row.focalX}% ${row.focalY}%` : undefined;

  const picture = src ? (
    // Already a small preview, and Payload serves it; nothing for the image optimiser to do.
    <Image
      src={src}
      alt={row.alt ?? ""}
      width={SIZE}
      height={SIZE}
      unoptimized
      style={{ display: "block", width: SIZE, height: SIZE, objectFit: "cover", objectPosition: focal, borderRadius: 4 }}
    />
  ) : (
    <span style={{ display: "grid", placeItems: "center", width: SIZE, height: SIZE, borderRadius: 4, background: "var(--theme-elevation-100)", fontSize: 12 }}>
      No picture
    </span>
  );

  if (!link) return picture;
  return (
    <Link href={imageHref({ collectionSlug, linkURL, rowData })} style={{ display: "inline-block" }}>
      {picture}
    </Link>
  );
}
