import { describe,expect,it } from "vitest";
import { demoScenarios } from "../../lib/demo/scenarios";
const unresolved=new Set(["candidate","maturing","claimable","in_claim"]);
describe("demo scenario consistency",()=>{
 it("counts only visible unresolved deadline-risk findings",()=>{
  for(const scenario of Object.values(demoScenarios)){
   const expected=scenario.dashboard.findings.filter((finding)=>unresolved.has(finding.status)).length;
   expect(scenario.dashboard.atRiskCount,scenario.id).toBe(expected);
  }
 });
 it("uses count metrics for rows and claim counts",()=>{
  const metrics=Object.values(demoScenarios).flatMap((scenario)=>scenario.dashboard.metrics);
  for(const metric of metrics.filter((item)=>item.kind==="count")){
   expect(Number.isSafeInteger(metric.value)).toBe(true);
   expect(metric.value).toBeGreaterThanOrEqual(0);
  }
  expect(demoScenarios.data_gaps.dashboard.metrics
   .find((metric)=>metric.label==="Rows needing review")?.kind).toBe("count");
  expect(demoScenarios.empty.dashboard.metrics
   .find((metric)=>metric.label==="Open claims")?.kind).toBe("count");
 });
});
