import Link from "next/link";
import { ArrowRight, Building2, ChartNoAxesCombined, ClipboardCheck, Cloud, GraduationCap, Settings2, ShieldCheck, Users } from "lucide-react";
import { benefits, deployments, enterpriseContactHref, evidence, pitch, services } from "@/lib/content/enterprise";

const benefitIcons = [ShieldCheck, ClipboardCheck, Users, Settings2, ChartNoAxesCombined, GraduationCap] as const;
const deploymentIcons = [Building2, Cloud] as const;
const serviceIcons = [Settings2, Users, GraduationCap, ChartNoAxesCombined] as const;

export function DemoLink() {
  return <Link className="button primary" href="/demo">Explore the free demo <ArrowRight aria-hidden="true" size={17} /></Link>;
}

export function EnquiryLink() {
  return <Link className="button" href="/enterprise#enquiries">Discuss enterprise implementation <ArrowRight aria-hidden="true" size={17} /></Link>;
}

export function Benefits() {
  return <section className="exec-section exec-container" id="why-grade" aria-labelledby="benefits-title">
    <div className="exec-intro">
      <h2 id="benefits-title">{pitch.benefitsTitle}</h2>
      <p>{pitch.benefitsIntro}</p>
    </div>
    <div className="card-grid exec-benefits">{benefits.map(({ title, copy, source }, index) => {
      const Icon = benefitIcons[index];
      return <article key={title} className="card feature">
        <span className="icon-tile"><Icon size={20} aria-hidden="true" /></span>
        <h3>{title}</h3>
        <p>{copy}</p>
        <Link className="text-link exec-citation" href={`/enterprise#evidence-${source}`}>{evidence[source].short}<ArrowRight size={13} aria-hidden="true" /></Link>
      </article>;
    })}</div>
  </section>;
}

export function Deployment() {
  return <section className="exec-section exec-container" id="deployment" aria-labelledby="deployment-title">
    <div className="exec-intro"><h2 id="deployment-title">{pitch.deploymentTitle}</h2></div>
    <div className="exec-pair">{deployments.map(({ title, model, copy }, index) => {
      const Icon = deploymentIcons[index];
      return <article className="card exec-deployment" key={title}>
        <span className="icon-tile"><Icon aria-hidden="true" size={22} /></span>
        <h3>{title}</h3>
        <strong>{model}</strong>
        <p>{copy}</p>
      </article>;
    })}</div>
    <p className="exec-note">{pitch.deploymentNote}</p>
  </section>;
}

export function Training() {
  return <section className="exec-section exec-container exec-training" id="training" aria-labelledby="training-title">
    <div className="exec-intro"><h2 id="training-title">{pitch.trainingTitle}</h2><p>{pitch.trainingIntro}</p></div>
    <ul className="exec-services">{services.map(({ title, copy }, index) => {
      const Icon = serviceIcons[index];
      return <li key={title}>
        <span className="icon-tile"><Icon aria-hidden="true" size={20} /></span>
        <div><h3>{title}</h3><p>{copy}</p></div>
      </li>;
    })}</ul>
  </section>;
}

export function Evidence() {
  return <section className="exec-section exec-container" id="evidence" aria-labelledby="evidence-title">
    <div className="exec-intro">
      <h2 id="evidence-title">Evidence and guidance</h2>
      <p>These references inform the objectives of GRADE. Product effectiveness would be evaluated with customers during pilots.</p>
    </div>
    <ul className="exec-evidence">{Object.entries(evidence).map(([id, { short, title, scope, url }]) => <li key={id} id={`evidence-${id}`} tabIndex={-1}>
      <strong>{short} · {title}</strong>
      <p>{scope}</p>
      <a className="text-link" href={url}>Read {short} <ArrowRight size={14} aria-hidden="true" /></a>
    </li>)}</ul>
  </section>;
}

export function Closing({ enquiry = false }: { enquiry?: boolean }) {
  const contact = enterpriseContactHref(process.env.NEXT_PUBLIC_GRADE_CONTACT_EMAIL);
  return <section className="exec-closing" id={enquiry ? "enquiries" : undefined} aria-labelledby="closing-title">
    <div className="exec-container">
      <h2 id="closing-title">{pitch.closingTitle}</h2>
      <p>{pitch.closingCopy}</p>
      <div className="button-row">
        <DemoLink />
        {enquiry && contact ? <a className="button" href={contact}>Discuss enterprise implementation <ArrowRight aria-hidden="true" size={17} /></a> : null}
        {enquiry ? null : <EnquiryLink />}
      </div>
      {enquiry && <p className="exec-note">{contact ? "Please keep enquiries general and leave out sensitive event or plant information." : "Enterprise contact details are pending."}</p>}
    </div>
  </section>;
}
