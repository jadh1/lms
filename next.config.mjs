const defaultThumbnailUrl = process.env.NEXT_PUBLIC_DEFAULT_COURSE_THUMBNAIL_URL;

/** @type {import("next").NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "image.mux.com" },
      { protocol: "https", hostname: "img.clerk.com" },
      ...(defaultThumbnailUrl
        ? [{ protocol: "https", hostname: new URL(defaultThumbnailUrl).hostname }]
        : []),
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
