import type { DashboardQuery, LedgerLiftService, ScenarioId } from "../../lib/service/types";
import { navigation, scenarioData, scenarios } from "./fixtures";

export const scenarioOptions = scenarios;
export const demoNavigation = navigation;

export function isScenarioId(value: string | undefined): value is ScenarioId {
  return scenarioOptions.some((option) => option.id === value);
}

function snapshotFor(scenario: ScenarioId): DashboardQuery {
  return scenarioData[scenario];
}

/** The route and client both consume this boundary; only the adapter can access fixtures. */
export const demoLedgerLiftService: LedgerLiftService = {
  async getDashboard(scenario) {
    return snapshotFor(scenario);
  },
  async reset(scenario) {
    return snapshotFor(scenario);
  },
};

export function resolveFindingId(snapshot: DashboardQuery, requested: string | undefined): string | undefined {
  return snapshot.findings.some((finding) => finding.id === requested) ? requested : snapshot.findings[0]?.id;
}
