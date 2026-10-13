import type { DashboardQuery, LedgerLiftService, ScenarioId } from "@/lib/service/types";
import { scenarioData } from "./fixtures";

/**
 * The demo adapter is the only UI boundary that knows about local fixtures.
 * Production can replace this object with an HTTP-backed LedgerLiftService
 * without changing route components or financial presentation.
 */
export const demoLedgerLiftService: LedgerLiftService = {
  async getDashboard(scenario: ScenarioId): Promise<DashboardQuery> {
    return scenarioData[scenario];
  },
  async reset(): Promise<void> {
    return Promise.resolve();
  },
};

export function getDemoSnapshot(scenario: ScenarioId): DashboardQuery {
  return scenarioData[scenario];
}
