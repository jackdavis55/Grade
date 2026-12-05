import "server-only";
import { z } from "zod";
import { options, optionSchema, priorEvents, priorSchema, references, referenceSchema, rules, ruleSchema, scenarios, scenarioSchema } from "./fixtures";
import { packVersion } from "./schemas";

function canonical(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value !== null && typeof value === "object") {
    return "{" + Object.entries(value).sort(([left], [right]) => left.localeCompare(right))
      .map(([name, entry]) => JSON.stringify(name) + ":" + canonical(entry)).join(",") + "}";
  }
  return JSON.stringify(value);
}

const bundle = { rules, scenarios, priorEvents, references, options };
export async function getContent() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { ...bundle, source: "Bundled demo content" };
  try {
    const headers: Record<string, string> = { apikey: key };
    if (key.startsWith("sb_secret_")) throw new Error("Use an anonymous read key");
    if (key.split(".").length === 3) {
      const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8")) as { role?: string };
      if (payload.role !== "anon") throw new Error("Use an anonymous read key");
      headers.Authorization = `Bearer ${key}`;
    }
    async function read<T>(table: string, schema: z.ZodType<T>) {
      const endpoint = new URL(`/rest/v1/${table}`, url);
      if (endpoint.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(endpoint.hostname)) throw new Error("Invalid content URL");
      endpoint.searchParams.set("order", "id");
      const response = await fetch(endpoint, { headers, next: { revalidate: 300 }, signal: AbortSignal.timeout(3000) });
      if (!response.ok) throw new Error("Content unavailable");
      return z.array(schema).parse(await response.json());
    }
    const [packs, publishedRules, publishedScenarios, publishedPrior, publishedReferences, publishedOptions] = await Promise.all([
      read("rule_packs", z.object({ id: z.literal(packVersion), version: z.literal(packVersion), name: z.string(), fictional: z.literal(true), published: z.literal(true) })),
      read("rules", ruleSchema), read("scenarios", scenarioSchema), read("prior_events", priorSchema),
      read("reference_sources", referenceSchema), read("investigation_options", optionSchema)
    ]);
    const matches = <T extends { id: string }>(received: T[], expected: T[]) =>
      received.length === expected.length && expected.every(item => canonical(item) === canonical(received.find(row => row.id === item.id)));
    if (packs.length !== 1 || !matches(publishedRules, rules) || !matches(publishedScenarios, scenarios) ||
      !matches(publishedPrior, priorEvents) || !matches(publishedReferences, references) || !matches(publishedOptions, options)) throw new Error("DEMO-1 content mismatch");
    return { rules: publishedRules, scenarios: publishedScenarios, priorEvents: publishedPrior, references: publishedReferences, options: publishedOptions, source: "Published Supabase demo content" };
  } catch {
    return { ...bundle, source: "Bundled demo content · Supabase unavailable or mismatched" };
  }
}
