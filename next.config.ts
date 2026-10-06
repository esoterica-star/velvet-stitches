import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Our placeholder product art is SVG. Safe here because we serve only our
    // own local files — remove once real photos (jpg/webp) replace them.
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    // Photos uploaded through the Studio Admin live in Vercel Blob.
    remotePatterns: [
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
};

export default nextConfig;
