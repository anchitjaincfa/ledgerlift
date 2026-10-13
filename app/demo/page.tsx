import { demoLedgerLiftService, isScenarioId } from "./adapter";
import { DemoApp } from "./demo-app";

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ scenario?: string }> }) {
  const query = await searchParams;
  const scenario = isScenarioId(query.scenario) ? query.scenario : "happy_path";
  const snapshot = await demoLedgerLiftService.getDashboard(scenario);
  return <DemoApp view="dashboard" initialSnapshot={snapshot} />;
}
