import { ShieldCheck } from "lucide-react";
export const metadata = { title: "About" };
export default function Page() {
  return <><div className="page-heading"><div><span className="eyebrow"><ShieldCheck size={16} /> EVENT CLASSIFICATION</span><h1>About GRADE</h1><p>Event assessment and investigation commissioning for senior leaders.</p></div></div>
    <div className="card-grid">
      <section className="card"><h2>Assessment workflow</h2><p>Assess actual and potential consequences, review independent reporting candidates, and define an investigation scope.</p></section>
      <section className="card"><h2>Browser storage</h2><p>Assessment details, actions and revisions are stored in this browser. Reset removes them. Exports are generated locally. If you use dictation, your browser may send microphone audio to its speech provider.</p></section>
      <section className="card"><h2>Safety and accountability</h2><p>Use approved arrangements without waiting for GRADE. Consequences inform the investigation process. Preserve evidence through approved arrangements and treat people fairly.</p></section>
      <section className="card"><h2>INES and operating experience</h2><p>INES appears as an educational reference for specialist review. Operating experience review and internal grading have independent pathways.</p></section>
    </div></>;
}
