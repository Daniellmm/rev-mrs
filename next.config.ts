import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // One copy of Payload on the server. Bundled, Payload is copied into both the route handlers
  // and the dashboard's pages, and whichever copy starts first serves both. An error thrown by
  // one copy then fails the other's `instanceof ValidationError`, and a rejected save reaches
  // the editor without its field messages. Payload keeps these same packages external in
  // development (withPayload), so production now runs as development does.
  serverExternalPackages: ["payload", "@payloadcms/db-postgres", "@payloadcms/drizzle", "@payloadcms/graphql"],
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
