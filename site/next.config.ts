import type { NextConfig } from "next";

/* A static site: `next build` writes out/ (HTML, CSS, JS), served as is by GitHub Pages: no server, no function. Every page has its
   own directory (`/fr/index.html`). */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  // One 404 for both languages: the root layout is the one of a language (app/[locale]), so the global one is the way.
  experimental: { globalNotFound: true, agentUpgrade: false },
  // `next dev` writes no AGENTS.md here: the repository has one contract, at its root.
  agentRules: false,
};

export default nextConfig;
