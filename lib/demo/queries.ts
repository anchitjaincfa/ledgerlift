import type { DashboardQuery, ScenarioId } from "../service/types";
import { demoScenarios } from "./scenarios";
export const getScenarioDashboard=(scenario:ScenarioId):DashboardQuery=>{
  const query=demoScenarios[scenario]?.dashboard;
  if(!query) throw new Error("Unknown demo scenario: "+scenario);
  return structuredClone(query);
};
export const listScenarioSummaries=()=>Object.values(demoScenarios).map(
  ({id,name,headline,description})=>({id,name,headline,description}));
