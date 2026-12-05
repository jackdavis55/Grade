import { ScenarioLibrary } from "@/components/scenarios";
import { getContent } from "@/lib/grade/content";
export const revalidate = 300;
export const metadata = { title: "Scenario library" };
export default async function Page() {
  const { scenarios, source } = await getContent();
  return <ScenarioLibrary scenarios={scenarios} source={source} />;
}
