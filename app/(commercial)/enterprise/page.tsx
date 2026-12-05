import { Closing, DemoLink, Deployment, EnquiryLink, Evidence, Training } from "@/components/enterprise";
import { enterpriseMetadata, journey, pilot, pitch } from "@/lib/content/enterprise";

export const metadata = enterpriseMetadata;

export default function EnterprisePage() {
  return <article>
    <header className="exec-hero exec-article-hero">
      <div className="exec-container">
        <p className="eyebrow">{pitch.eyebrow}</p>
        <h1>GRADE enterprise solutions</h1>
        <p className="exec-lead">Digital decision support, nuclear subject matter expertise and implementation support to build lasting in-house event management capability.</p>
        <div className="button-row"><DemoLink /><EnquiryLink /></div>
      </div>
    </header>
    <Deployment />
    <div className="exec-band"><Training /></div>
    <section className="exec-section exec-container" aria-labelledby="journey-title">
      <div className="exec-intro"><h2 id="journey-title">Implementation journey</h2></div>
      <ol className="exec-journey">{journey.map(({ title, copy }) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </section>
    <div className="exec-band">
      <section className="exec-section exec-container exec-pilot" aria-labelledby="pilot-title">
        <div className="exec-intro"><h2 id="pilot-title">Measuring value in future pilots</h2><p>{pilot.introduction}</p></div>
        <ul>{pilot.indicators.map(indicator => <li key={indicator}>{indicator}</li>)}</ul>
        <p>{pilot.interpretation}</p>
      </section>
    </div>
    <Evidence />
    <Closing enquiry />
  </article>;
}
