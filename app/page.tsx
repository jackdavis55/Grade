import Link from "next/link";
import { ArrowRight, Bell, ClipboardList, Gauge, History, Layers, ShieldCheck } from "lucide-react";

const features = [
  [Gauge, "More consistent decisions", "A common assessment method gives leaders a shared basis for judging significance, documenting uncertainty and reviewing decisions across teams."],
  [Bell, "Clear ownership and follow-through", "Visible review pathways, owners and acknowledgements help teams coordinate and carry outstanding actions through handovers."],
  [ClipboardList, "Stronger organisational learning", "Reviewing repeat events and the effectiveness of previous actions helps focus investigation effort and improve corrective actions."]
] as const;
export default function Home() {
  const process = [
    ["Is it safe?", "Record known facts, event and discovery times, and safety status."],
    ["Consequences", "Separate observed effects from credible potential consequences."],
    ["Thresholds", "Review matched and unresolved reporting pathways."],
    ["Grade", "Inspect the calculated grade and explain any alternate selection."],
    ["Seen before?", "Check recurrence and whether prior actions were effective."],
    ["Who must know?", "Assign owners and track acknowledgements."],
    ["Investigation", "Choose the scope, leads and illustrative budget."],
    ["Re-grade", "Record new evidence, compare decisions and export a leadership brief."]
  ];
  return <>
    <section className="hero">
      <div>
        <span className="eyebrow"><span className="status-dot" /> EVENT ASSESSMENT COACH</span>
        <h1>Event Classification, Investigation &amp; Reporting</h1>
        <p>Assess event significance, identify who needs to review it, and commission a proportionate investigation. Built for senior leaders in the nuclear industry.</p>
        <div className="button-row"><Link className="button primary" href="/assessment">Start assessment <ArrowRight size={17} /></Link><Link className="button" href="/scenarios"><Layers size={17} /> Explore scenarios</Link></div>
      </div>
      <div className="hero-workflow">
        <div className="eyebrow">ASSESSMENT WORKFLOW</div>
        <div><span><ShieldCheck size={19} /></span><strong>Safety and consequences</strong></div>
        <div><span><Gauge size={19} /></span><strong>Thresholds and provisional grade</strong></div>
        <div><span><ClipboardList size={19} /></span><strong>Repeat review, actions and investigation</strong></div>
        <div><span><History size={19} /></span><strong>Re-grade and export</strong></div>
      </div>
    </section>
    <section className="home-section">
      <div className="section-heading"><h2>Benefits for the organisation</h2><Link className="text-link" href="/about">About GRADE <ArrowRight size={16} /></Link></div>
      <div className="card-grid">{features.map(([Icon, title, copy]) => <article key={title} className="card feature"><span className="icon-tile"><Icon size={21} /></span><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </section>
    <section className="card home-process">
      <h2>How GRADE works</h2>
      <p>Work through the stages in order or revisit an answer as evidence changes. The live summary keeps the provisional grade, candidate pathways and evidence gaps in view.</p>
      <ol className="process-grid">{process.map(([title, description]) => <li key={title}><strong>{title}</strong><p>{description}</p></li>)}</ol>
      <Link className="text-link" href="/assessment">Start the eight-stage assessment <ArrowRight size={16} /></Link>
    </section>
    <section className="card home-privacy"><ShieldCheck size={21} /><div><strong>Browser storage and local exports</strong><p>GRADE stores field values in this browser. If you use dictation, your browser may send microphone audio to its speech provider.</p></div></section>
  </>;
}
