import { describe, expect, it } from "vitest";
import type { ScenarioId } from "../../lib/service/types";
import { demoLedgerLiftService, resolveFindingId } from "./adapter";
import { scenarioData, scenarios } from "./fixtures";

const scenarioIds = scenarios.map((item) => item.id);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const metric = (scenario: ScenarioId, key: string) => {
  const item = scenarioData[scenario].metrics.find((candidate) => candidate.key === key);
  if (!item) return undefined;
  return item.kind === "count" ? item.value : item.value.minor;
};

describe("demo scenario query contract", () => {
  it("keeps every supported scenario addressable through the service", async () => {
    expect(Object.keys(scenarioData).sort()).toEqual([...scenarioIds].sort());
    await expect(demoLedgerLiftService.getDashboard("happy_path")).resolves.toBe(scenarioData.happy_path);
    await expect(demoLedgerLiftService.reset("empty")).resolves.toBe(scenarioData.empty);
  });

  it("clears data for every empty-workspace view", () => {
    const empty = scenarioData.empty;
    expect(empty.findings).toEqual([]);
    expect(empty.claims).toEqual([]);
    expect(empty.recoveries).toEqual([]);
    expect(empty.billing).toBeNull();
    expect(empty.imports).toEqual([]);
    expect(empty.operatorTasks).toEqual([]);
    expect(empty.activities).toEqual([]);
    expect(empty.recoverySeries).toEqual([]);
    expect(empty.connections).toEqual([]);
    expect(empty.deadline).toMatchObject({ atRiskCount: 0, onTrackCount: 0, amountAtRisk: { minor: 0 } });
    expect(empty.metrics.every((item) => item.kind === "count" ? item.value === 0 : item.value.minor === 0)).toBe(true);
  });

  it.each(scenarioIds)("derives %s headline metrics from source rows", (scenario) => {
    const snapshot = scenarioData[scenario];
    const eligibleFindings = sum(snapshot.findings.filter((item) => item.eligible).map((item) => item.amount.minor));
    const activeClaims = sum(snapshot.claims.filter((item) => item.active).map((item) => item.amount.minor));
    const verifiedRecovery = sum(snapshot.recoveries.map((item) => item.approved.minor - item.reversed.minor));
    expect(metric(scenario, "recoverable")).toBe(eligibleFindings);
    expect(metric(scenario, "active_claims")).toBe(activeClaims);
    expect(metric(scenario, "recovered")).toBe(verifiedRecovery);
  });

  it.each(scenarioIds)("derives %s deadline counts and totals from eligible findings", (scenario) => {
    const snapshot = scenarioData[scenario];
    const eligible = snapshot.findings.filter((item) => item.eligible);
    const atRisk = eligible.filter((item) => item.deadline >= "2026-10-13" && item.deadline <= "2026-10-23");
    expect(snapshot.deadline.atRiskCount).toBe(atRisk.length);
    expect(snapshot.deadline.onTrackCount).toBe(eligible.length - atRisk.length);
    expect(snapshot.deadline.amountAtRisk.minor).toBe(sum(atRisk.map((item) => item.amount.minor)));
  });

  it.each(scenarioIds)("reconciles %s annual metric with chart points", (scenario) => {
    const snapshot = scenarioData[scenario];
    expect(sum(snapshot.recoverySeries.map((point) => point.amount.minor))).toBe(metric(scenario, "recovered"));
  });

  it("places the Sep 30 recovery in September", () => {
    const series = scenarioData.happy_path.recoverySeries;
    expect(series.find((point) => point.month === "Sep")?.amount.minor).toBe(264300);
    expect(series.find((point) => point.month === "Oct")?.amount.minor).toBe(0);
  });

  it("reconciles fee, credit, billable base, and net proceeds", () => {
    for (const snapshot of Object.values(scenarioData)) {
      for (const recovery of snapshot.recoveries) {
        expect(recovery.billableBase.minor).toBe(recovery.billable ? recovery.approved.minor - recovery.reversed.minor : 0);
        expect(recovery.netFee.minor).toBe(recovery.fee.minor - recovery.feeCredit.minor);
        expect(recovery.netProceeds.minor).toBe(recovery.approved.minor - recovery.reversed.minor - recovery.netFee.minor);
      }
      if (snapshot.billing) expect(snapshot.billing.total.minor).toBe(snapshot.billing.grossFee.minor - snapshot.billing.credit.minor);
    }
  });

  it("models a settled external case as recovered, inactive, and nonbillable", () => {
    const external = scenarioData.external_case;
    expect(external.claims).toHaveLength(1);
    expect(external.claims[0]).toMatchObject({ nonBillable: true, active: false });
    expect(metric("external_case", "active_claims")).toBe(0);
    expect(metric("external_case", "recovered")).toBe(48600);
    expect(external.recoveries[0]).toMatchObject({ billable: false, status: "External · nonbillable" });
    expect(external.recoveries[0].invoiceId).toBeUndefined();
    expect(external.billing?.total.minor).toBe(0);
  });

  it("suppresses unverifiable Sep 30 recovery and billing in the gap scenario", () => {
    const gap = scenarioData.data_gaps;
    expect(gap.recoveries).toEqual([]);
    expect(gap.billing).toBeNull();
    expect(metric("data_gaps", "recovered")).toBe(0);
    expect(gap.recoverySeries.every((point) => point.amount.minor === 0)).toBe(true);
    expect(gap.claims.some((claim) => claim.id === "CL-851")).toBe(false);
  });

  it("derives the six-item cliff with eight eligible findings and two on track", () => {
    const cliff = scenarioData.oct_23_cliff;
    expect(cliff.findings.filter((item) => item.eligible)).toHaveLength(8);
    expect(cliff.deadline).toMatchObject({ atRiskCount: 6, onTrackCount: 2, amountAtRisk: { minor: 565540 } });
  });

  it("derives coverage gap dates and count from missing import days", () => {
    const gap = scenarioData.data_gaps;
    expect(gap.imports[0].missingDays).toHaveLength(14);
    expect(gap.coverageGap).toMatchObject({ days: 14, start: "2026-09-29", end: "2026-10-12", excludedAmount: { minor: 68240 } });
    expect(gap.imports[0].lastSuccessfulAt.startsWith("2026-09-28")).toBe(true);
    expect(gap.activities[0].title).toBe("Import failed");
  });

  it("resolves a dashboard finding query to the clicked row", () => {
    expect(resolveFindingId(scenarioData.happy_path, "F-1042")).toBe("F-1042");
    expect(resolveFindingId(scenarioData.happy_path, "unknown")).toBe("F-1048");
  });

  it.each(scenarioIds)("does not duplicate operator references in %s", (scenario) => {
    const references = scenarioData[scenario].operatorTasks.map((task) => task.referenceId);
    expect(new Set(references).size).toBe(references.length);
  });
});
