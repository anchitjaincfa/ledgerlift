import type { ScenarioId } from "../service/types";
import type { DemoDashboardQuery } from "./types";
import { demoScenarios } from "./scenarios";
export const getScenarioDashboard=(scenario:ScenarioId):DemoDashboardQuery=>{
  const query=demoScenarios[scenario]?.dashboard;
  if(!query) throw new Error("Unknown demo scenario: "+scenario);
  return structuredClone(query);
};
export const listScenarioSummaries=()=>Object.values(demoScenarios).map(
  ({id,name,headline,description})=>({id,name,headline,description}));
