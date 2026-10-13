import { notFound } from "next/navigation";
import { demoNavigation, getDemoSnapshot, isScenarioId } from "../adapter";
import { DemoApp } from "../demo-app";
import type { DemoView } from "../../../lib/service/types";

export function generateStaticParams() {
  return demoNavigation.filter((item) => item.view !== "dashboard").map((item) => ({ view: item.view }));
}

export default async function DemoViewPage({ params, searchParams }: { params: Promise<{ view: string }>; searchParams: Promise<{ scenario?: string }> }) {
  const { view } = await params;
  const query = await searchParams;
  const allowed = demoNavigation.some((item) => item.view === view && item.view !== "dashboard");
  if (!allowed) notFound();
  const scenario = isScenarioId(query.scenario) ? query.scenario : "happy_path";
  return <DemoApp view={view as DemoView} initialSnapshot={getDemoSnapshot(scenario)} />;
}
