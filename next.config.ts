import type { NextConfig } from "next";

// Sur GitHub Pages, le site vit souvent sous /<nom-du-repo> : le workflow
// renseigne NEXT_PUBLIC_BASE_PATH. Laisser vide pour un domaine propre.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export", // génération 100 % statique dans /out
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
