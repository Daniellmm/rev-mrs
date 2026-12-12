import Link from "next/link";
import type { DefaultCellComponentProps } from "payload";
import { imageHref } from "./ImageThumbCell";

type Props = Pick<DefaultCellComponentProps, "cellData" | "collectionSlug" | "linkURL" | "rowData">;

/**
 * The Images list's description column. Payload links only the first column (the picture), but
 * people click the words too, so the description opens the image as well.
 */
export function ImageDescriptionCell({ cellData, collectionSlug, linkURL, rowData }: Props) {
  const text = typeof cellData === "string" && cellData.trim() ? cellData : "No description";
  return <Link href={imageHref({ collectionSlug, linkURL, rowData })}>{text}</Link>;
}
