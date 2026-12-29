import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fixa a raiz: sem isso, um lockfile perdido em uma pasta acima confunde o Turbopack.
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [new URL("https://s4.anilist.co/file/anilistcdn/**")],
  },
};

export default nextConfig;
