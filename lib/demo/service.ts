import type { DashboardQuery, LedgerLiftService, ScenarioId } from "../service/types";
import { getScenarioDashboard } from "./queries";
export class DemoLedgerLiftService implements LedgerLiftService {
  private resets=new Map<ScenarioId,number>();
  async getDashboard(scenario:ScenarioId):Promise<DashboardQuery>{
    return getScenarioDashboard(scenario);
  }
  async reset(scenario:ScenarioId):Promise<void>{
    this.resets.set(scenario,(this.resets.get(scenario) ?? 0)+1);
  }
  resetCount(scenario:ScenarioId):number{return this.resets.get(scenario) ?? 0;}
}
export const demoService=new DemoLedgerLiftService();
