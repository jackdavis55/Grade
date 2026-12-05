import type { Metadata } from "next";
import localFont from "next/font/local";
import { ShieldCheck } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { warning } from "@/lib/grade/schemas";
import "./globals.css";

const geist = localFont({ src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2", weight: "100 900", display: "swap" });
export const metadata: Metadata = { title: { default: "GRADE · Event assessment", template: "%s · GRADE" }, description: "Event classification, reporting review and investigation commissioning." };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GB"><body className={geist.className}>
    <a className="skip" href="#main">Skip to content</a>
    <Navigation />
    <div className="workspace">
      <header className="topbar"><span>GRADE <span className="top-divider">/</span> Event assessment</span><span className="pill"><span className="status-dot" /> Demo</span></header>
      <main id="main"><div className="demo-warning"><ShieldCheck size={17} />{warning}</div>{children}</main>
    </div>
  </body></html>;
}
