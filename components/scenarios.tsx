"use client";

import { DictationField } from "./dictation-field";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Layers, Search } from "lucide-react";
import type { Scenario } from "@/lib/grade/fixtures";

export function ScenarioLibrary({ scenarios, source }: { scenarios: Scenario[]; source: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [comparison, setComparison] = useState<string[]>([]);
  const [error, setError] = useState("");
  const filtered = scenarios.filter(item => `${item.id} ${item.title} ${item.summary}`.toLowerCase().includes(query.trim().toLowerCase()));
  function select(id: string) {
    try {
      sessionStorage.setItem("grade-requested-scenario", id);
      router.push("/assessment");
    } catch {
      setError("Browser storage is unavailable. Open Assessment to choose a scenario there.");
    }
  }
  return <>
    <div className="page-heading"><div><span className="eyebrow"><Layers size={15} /> SAMPLE EVENTS</span><h1>Scenario library</h1><p>Six sample events at Alder Reach Energy Centre.</p></div><span className="pill">{source}</span></div>
    <div className="scenario-search"><DictationField label="Search scenarios" placeholder="Title, ID or keyword" value={query} onChange={setQuery} icon={<Search size={18} aria-hidden="true" />} /></div>
    {error && <p role="alert">{error}</p>}
    <div className="card-grid">{filtered.map(item => <article className="card scenario" key={item.id}><span className="pill">{item.id}</span><h2>{item.title}</h2><p>{item.summary}</p><div className="scenario-actions">
      <button className="text-link" onClick={() => select(item.id)}>Use scenario <ArrowRight size={16} /></button>
      <label className="inline"><input type="checkbox" checked={comparison.includes(item.id)} onChange={event => setComparison(event.target.checked ? [...comparison, item.id] : comparison.filter(id => id !== item.id))} /> Compare</label>
    </div></article>)}</div>
    {!filtered.length && <p>No scenarios match your search.</p>}
    {comparison.length > 0 && <section className="card spaced"><h2>Scenario comparison</h2><p>Compare expected grades and example KPI impacts.</p><div className="table-wrap"><table><thead><tr><th>Scenario</th><th>Expected grade</th><th>Generation interruption</th><th>Injury-free period</th><th>Repeat-event count</th></tr></thead><tbody>{scenarios.filter(item => comparison.includes(item.id)).map(item => <tr key={item.id}><th scope="row">{item.title}</th><td>G{item.expected.grade}{item.expected.incomplete ? " · Incomplete" : ""}</td><td>{item.id === "S03" ? "Confirmed" : "No impact"}</td><td>{item.id === "S02" ? "Confirmed" : item.id === "S01" ? "Possible" : "No impact"}</td><td>{item.id === "S04" ? "Confirmed" : "No impact"}</td></tr>)}</tbody></table></div></section>}
  </>;
}
