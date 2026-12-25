/* The two faces of the product register: Plus Jakarta Sans for the titles, Atkinson Hyperlegible Next for the text. The files are
   those of @krizaka/fonts (SIL OFL 1.1), loaded by next/font/local (fingerprinted, with next/font's metric-adjusted fallback). The
   latin file of each family covers English and French; globals.css puts them in the token roles. Code is in the system's
   monospace, which the register sets. The arguments must be literals, relative to this file. */
import localFont from "next/font/local";

export const textFace = localFont({
  src: "../node_modules/@krizaka/fonts/files/web/atkinson-hyperlegible-next-latin-wght.woff2",
  weight: "400 700",
  variable: "--font-kz-text",
  display: "swap",
});
export const titleFace = localFont({
  src: "../node_modules/@krizaka/fonts/files/web/plus-jakarta-sans-latin-wght.woff2",
  weight: "400 700",
  variable: "--font-kz-title",
  display: "swap",
});
