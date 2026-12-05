import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { pitch } from "@/lib/content/enterprise";
import "./commercial.css";

export default function CommercialLayout({ children }: { children: React.ReactNode }) {
  return <div className="exec">
    <header className="exec-header">
      <div className="exec-container exec-header-inner">
        <Link href="/" className="brand"><span className="brand-icon"><ShieldCheck aria-hidden="true" size={22} /></span><span>GRADE<small>SHERLOCK</small></span></Link>
        <nav aria-label="Main navigation">
          <Link href="/#why-grade">Why GRADE</Link>
          <Link href="/enterprise#deployment">Deployment</Link>
          <Link href="/enterprise#training">Training</Link>
        </nav>
        <Link className="button exec-header-cta" href="/demo">Explore demo <ArrowRight aria-hidden="true" size={15} /></Link>
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="exec-footer">
      <div className="exec-container">
        <nav aria-label="Footer navigation">
          <Link href="/enterprise#evidence">Evidence and guidance</Link>
          <Link href="/enterprise#enquiries">Enterprise enquiries</Link>
          <Link href="/demo">Demo overview</Link>
        </nav>
        <p>{pitch.demoWarning}</p>
        <p>{pitch.assurance}</p>
      </div>
    </footer>
  </div>;
}
