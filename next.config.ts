import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Thumbnails and video frames from Rev. Stella's YouTube channel.
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // Two root layouts ((site) and (payload)) leave no single layout for unmatched URLs.
    globalNotFound: true,
  },
};

// As in Payload's blank template, and as the cacheComponents gate tested it (docs/superpowers/spikes).
export default withPayload(nextConfig, { devBundleServerPackages: false });
