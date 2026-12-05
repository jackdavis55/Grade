import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({ src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2", weight: "100 900", display: "swap" });
export const metadata: Metadata = { title: { default: "GRADE · Event assessment", template: "%s · GRADE" }, description: "Event classification, reporting review and investigation commissioning." };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GB"><body className={geist.className}>
    <a className="skip" href="#main">Skip to content</a>
    {children}
  </body></html>;
}
