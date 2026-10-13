import { getDemoSnapshot, isScenarioId } from "./adapter";
import { DemoApp } from "./demo-app";

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ scenario?: string }> }) {
  const query = await searchParams;
  const scenario = isScenarioId(query.scenario) ? query.scenario : "happy_path";
  return <DemoApp view="dashboard" initialSnapshot={getDemoSnapshot(scenario)} />;
}
