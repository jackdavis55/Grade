import { ShieldCheck } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { warning } from "@/lib/grade/schemas";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <>
    <Navigation />
    <div className="workspace">
      <header className="topbar"><span>GRADE <span className="top-divider">/</span> Event assessment</span><span className="pill"><span className="status-dot" /> Demo</span></header>
      <main id="main"><div className="demo-warning"><ShieldCheck size={17} aria-hidden="true" />{warning}</div>{children}</main>
    </div>
  </>;
}
