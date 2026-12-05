import { BookOpen } from "lucide-react";
import { getContent } from "@/lib/grade/content";
export const revalidate = 300;
export const metadata = { title: "Rule library" };
export default async function Page() {
  const { rules, source } = await getContent();
  return <><div className="page-heading"><div><span className="eyebrow"><BookOpen size={15} /> DEMO-1</span><h1>Rule library</h1><p>Screening thresholds and independent review pathways.</p></div><span className="pill">{source}</span></div>
    <div className="card-grid">{rules.map(rule => <article className="card" key={rule.id}><span className="pill">{rule.id}</span><h2>{rule.title}</h2><p>{rule.rationale}</p><ul>{rule.action_templates.map(action => <li key={action.action}>{action.action}{action.minutes && ` · ${action.minutes} demo minutes from ${action.anchor === "discoveredAt" ? "discovery" : "assessment"}`}</li>)}</ul><small>{rule.source_label}</small></article>)}</div></>;
}
