import { AssessmentWorkspace } from "@/components/assessment";
import { getContent } from "@/lib/grade/content";
export const revalidate = 300;
export const metadata = { title: "Assessment" };
export default async function Page() {
  const { scenarios, priorEvents, options, source } = await getContent();
  return <AssessmentWorkspace scenarios={scenarios} priorEvents={priorEvents} options={options} source={source} />;
}
