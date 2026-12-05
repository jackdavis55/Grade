// Run after compiling lib/grade/fixtures.ts to CommonJS. See README.
import { pathToFileURL } from "node:url";
const { default: { options, priorEvents, references, rules, scenarios } } = await import(pathToFileURL(process.argv[2]).href);
const rows = {
  rule_packs: [{ id: "DEMO-1", name: "GRADE fictional rules", version: "DEMO-1", fictional: true, published: true }],
  rules,
  scenarios,
  prior_events: priorEvents,
  reference_sources: references,
  investigation_options: options
};
function sql(value) {
  if (value === null) return "null";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  const content = typeof value === "object" ? JSON.stringify(value) : value;
  return "'" + content.replaceAll("'", "''") + "'" + (typeof value === "object" ? "::jsonb" : "");
}
const statements = Object.entries(rows).map(([name, records]) => {
  const columns = Object.keys(records[0]);
  return `insert into public.${name} (${columns.join(", ")})
values
${records.map(row => `  (${columns.map(column => sql(row[column])).join(", ")})`).join(",\n")}
on conflict (id) do update set
  ${columns.slice(1).map(column => `${column} = excluded.${column}`).join(",\n  ")};`;
});
console.log("-- Generated from bundled DEMO-1 fixtures.\nbegin;\n\n" + statements.join("\n\n") + "\n\ncommit;");
