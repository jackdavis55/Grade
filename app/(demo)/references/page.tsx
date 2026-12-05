import { ExternalLink, Library } from "lucide-react";
import { getContent } from "@/lib/grade/content";
export const revalidate = 300;
export const metadata = { title: "References" };
export default async function Page() {
  const { references, source } = await getContent();
  return <><div className="page-heading"><div><span className="eyebrow"><Library size={15} /> PUBLIC RESEARCH</span><h1>Reference library</h1><p>Public sources behind the assessment workflow.</p></div><span className="pill">{source}</span></div>
    <div className="card-grid">{references.map(item => <article className="card" key={item.id}><span className="pill">{item.jurisdiction}</span><h2>{item.title}</h2><p>{item.note}</p><a className="text-link" href={item.url} target="_blank" rel="noreferrer">Open source (new tab) <ExternalLink size={15} /></a></article>)}</div></>;
}
