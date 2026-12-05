"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, Info, Layers, LayoutDashboard, Library, ShieldCheck } from "lucide-react";

const links = [
  ["/demo", "Overview", LayoutDashboard], ["/assessment", "Assessment", ClipboardCheck],
  ["/scenarios", "Scenarios", Layers], ["/rules", "Rule library", BookOpen],
  ["/references", "References", Library], ["/about", "About GRADE", Info]
] as const;
export function Navigation() {
  const path = usePathname();
  return <aside className="sidebar">
    <Link href="/" className="brand"><span className="brand-icon"><ShieldCheck size={22} /></span><span>GRADE<small>EVENT ASSESSMENT</small></span></Link>
    <nav aria-label="Main navigation">{links.map(([href, name, Icon]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={17} />{name}</Link>)}</nav>
    <div className="sidebar-footer"><Link className="commercial-return" href="/enterprise">Enterprise solutions</Link><div className="workspace-status"><span className="status-dot" /> Local workspace<br /><small>Anonymous · Browser-only</small></div></div>
  </aside>;
}
