import { describe, expect, it } from "vitest";
import type { ScenarioId } from "../../lib/service/types";
import { demoLedgerLiftService } from "./adapter";
import { scenarioData, scenarios } from "./fixtures";

const scenarioIds = scenarios.map((item) => item.id);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const metric = (scenario: ScenarioId, key: string) => scenarioData[scenario].metrics.find((item) => item.key === key)?.value.minor;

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
    expect(empty.metrics.every((item) => item.value.minor === 0)).toBe(true);
  });

  it.each(scenarioIds)("reconciles %s headline metrics with detail rows", (scenario) => {
    const snapshot = scenarioData[scenario];
    const eligibleFindings = sum(snapshot.findings.filter((item) => item.eligible).map((item) => item.amount.minor));
    const activeClaims = sum(snapshot.claims.filter((item) => item.status !== "Recovered").map((item) => item.amount.minor));
    const verifiedRecovery = sum(snapshot.recoveries.map((item) => item.approved.minor - item.reversed.minor));
    expect(metric(scenario, "recoverable")).toBe(eligibleFindings);
    expect(metric(scenario, "active_claims")).toBe(activeClaims);
    expect(metric(scenario, "recovered")).toBe(verifiedRecovery);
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

  it("models external work as materially distinct and nonbillable", () => {
    const external = scenarioData.external_case;
    expect(external.claims).toHaveLength(1);
    expect(external.claims[0].nonBillable).toBe(true);
    expect(external.recoveries[0]).toMatchObject({ billable: false, status: "External · nonbillable" });
    expect(external.recoveries[0].invoiceId).toBeUndefined();
    expect(external.billing?.total.minor).toBe(0);
  });

  it("derives the six-item deadline cliff and exact amount", () => {
    const cliff = scenarioData.oct_23_cliff;
    const atRisk = cliff.findings.filter((item) => item.deadline <= "2026-10-23");
    expect(atRisk).toHaveLength(6);
    expect(cliff.deadline.atRiskCount).toBe(atRisk.length);
    expect(cliff.deadline.amountAtRisk.minor).toBe(sum(atRisk.map((item) => item.amount.minor)));
    expect(cliff.deadline.amountAtRisk.minor).toBe(565540);
  });

  it("keeps coverage-gap imports and activity consistent", () => {
    const gap = scenarioData.data_gaps;
    expect(gap.coverageGap?.days).toBe(14);
    expect(gap.imports[0].missingDays).toHaveLength(14);
    expect(gap.imports[0].lastSuccessfulAt.startsWith("2026-09-28")).toBe(true);
    expect(gap.imports[0].records.find((item) => item.status === "Failed")?.importedAt.startsWith("2026-10-12")).toBe(true);
    expect(gap.activities[0].title).toBe("Import failed");
    expect(gap.deadline.atRiskCount).toBe(1);
  });

  it.each(scenarioIds)("does not duplicate operator references in %s", (scenario) => {
    const references = scenarioData[scenario].operatorTasks.map((task) => task.referenceId);
    expect(new Set(references).size).toBe(references.length);
  });
});
