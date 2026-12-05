import Link from "next/link";
import { ArrowRight, Building2, ClipboardCheck, GraduationCap } from "lucide-react";
import { Benefits, Closing, DemoLink, Deployment, Training } from "@/components/enterprise";
import { landingMetadata, pitch } from "@/lib/content/enterprise";

export const metadata = landingMetadata;

const offering = [
  { icon: ClipboardCheck, title: "Digital decision support", copy: "Explore the assessment workflow", href: "/demo" },
  { icon: Building2, title: "Deployment and configuration", copy: "Compare enterprise and cloud options", href: "/enterprise#deployment" },
  { icon: GraduationCap, title: "Leadership and SME training", copy: "Build capability in-house", href: "/enterprise#training" },
] as const;

export default function ExecutiveHome() {
  return <>
    <section className="exec-hero">
      <div className="exec-container exec-hero-grid">
        <div>
          <p className="eyebrow">{pitch.eyebrow}</p>
          <h1>{pitch.title}</h1>
          <p className="exec-lead">{pitch.lead}</p>
          <p>{pitch.introduction}</p>
          <div className="button-row">
            <DemoLink />
            <Link className="button" href="/enterprise">Enterprise solutions <ArrowRight aria-hidden="true" size={17} /></Link>
          </div>
          <p className="exec-caption">Fictional scenarios. No registration required.</p>
        </div>
        <nav className="exec-offering" aria-label="Explore the GRADE offering">{offering.map(({ icon: Icon, title, copy, href }) =>
          <Link key={title} href={href}>
            <span className="icon-tile"><Icon size={22} aria-hidden="true" /></span>
            <span><strong>{title}</strong><small>{copy}</small></span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}</nav>
      </div>
    </section>
    <Benefits />
    <div className="exec-band"><Deployment /></div>
    <Training />
    <Closing />
  </>;
}
