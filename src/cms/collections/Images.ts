import path from "node:path";
import { APIError, type CollectionConfig } from "payload";
import { anyone, loggedIn } from "@/cms/access";
import { uploadsDir } from "@/cms/env";
import { preventDeletingUsedImage } from "@/cms/hooks/image-usage";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { fileSizeWithin, nonBlank } from "@/cms/validation";

/** Images keep Payload's 20 MB default; the root limit is raised to 200 MB for audio (spec §3.6). */
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export const Images: CollectionConfig = {
  slug: "images",
  labels: { singular: "Image", plural: "Images" },
  admin: {
    group: "Media",
    useAsTitle: "alt",
    description: "Every photo on the site. Set the focus point so crops keep the important part in view.",
  },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  upload: {
    staticDir: path.join(uploadsDir(), "images"),
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    focalPoint: true,
    imageSizes: [{ name: "thumbnail", width: 400 }],
    adminThumbnail: "thumbnail",
  },
  fields: [
    {
      name: "alt",
      type: "text",
      label: "Alt text",
      required: true,
      validate: (value: string | null | undefined) => nonBlank(value),
      admin: { description: "What the picture shows, for people who can't see it." },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (req.file) {
          const verdict = fileSizeWithin(req.file.size, MAX_IMAGE_BYTES);
          if (verdict !== true) throw new APIError(verdict, 413);
        }
        return data;
      },
    ],
    beforeDelete: [preventDeletingUsedImage],
    ...revalidateCollection("images"),
  },
};
