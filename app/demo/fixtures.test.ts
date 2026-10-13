import { describe, expect, it } from "vitest";
import { scenarioData, scenarios } from "./fixtures";

describe("demo scenario view models", () => {
  it("keeps every scenario addressable and the empty workspace genuinely empty", () => {
    expect(Object.keys(scenarioData)).toHaveLength(scenarios.length);
    expect(scenarioData.empty.findings).toEqual([]);
    expect(scenarioData.empty.claims).toEqual([]);
  });

  it("models the deadline cliff without calculating money in the UI", () => {
    expect(scenarioData.oct_23_cliff.atRiskCount).toBe(6);
    expect(scenarioData.oct_23_cliff.metrics[0].value.minor).toBe(549220);
    expect(scenarioData.oct_23_cliff.findings.filter((item) => item.deadline <= "2026-10-23").length).toBeGreaterThanOrEqual(6);
  });
});
