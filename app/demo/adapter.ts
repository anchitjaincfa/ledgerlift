import type { DashboardQuery, LedgerLiftService, ScenarioId } from "../../lib/service/types";
import { navigation, scenarioData, scenarios } from "./fixtures";

export const scenarioOptions = scenarios;
export const demoNavigation = navigation;

export function isScenarioId(value: string | undefined): value is ScenarioId {
  return scenarioOptions.some((option) => option.id === value);
}

export function getDemoSnapshot(scenario: ScenarioId): DashboardQuery {
  return scenarioData[scenario];
}

/** The UI depends on this contract; only this adapter can access fixtures. */
export const demoLedgerLiftService: LedgerLiftService = {
  async getDashboard(scenario) {
    return getDemoSnapshot(scenario);
  },
  async reset(scenario) {
    return getDemoSnapshot(scenario);
  },
};
