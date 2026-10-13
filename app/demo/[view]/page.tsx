import { notFound } from "next/navigation";
import { demoLedgerLiftService, demoNavigation, isScenarioId, resolveFindingId } from "../adapter";
import { DemoApp } from "../demo-app";
import type { DemoView } from "../../../lib/service/types";

export function generateStaticParams() {
  return demoNavigation.filter((item) => item.view !== "dashboard").map((item) => ({ view: item.view }));
}

export default async function DemoViewPage({ params, searchParams }: { params: Promise<{ view: string }>; searchParams: Promise<{ scenario?: string; finding?: string }> }) {
  const { view } = await params;
  const query = await searchParams;
  const allowed = demoNavigation.some((item) => item.view === view && item.view !== "dashboard");
  if (!allowed) notFound();
  const scenario = isScenarioId(query.scenario) ? query.scenario : "happy_path";
  const snapshot = await demoLedgerLiftService.getDashboard(scenario);
  return <DemoApp view={view as DemoView} initialSnapshot={snapshot} initialFindingId={resolveFindingId(snapshot, query.finding)} />;
}
