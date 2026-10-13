import type { Discrepancy, DiscrepancyKind } from "../domain/types";
export const AMAZON_US_POLICY_VERSION = "amazon-us-demo-2026-10-13";
export const AMAZON_US_INBOUND_TRANSITION_CUTOFF = "2026-10-23";
type Window = Readonly<{ maturityDays: number; deadlineDays: number; reverify: boolean }>;
export const AMAZON_US_WINDOWS: Readonly<Record<DiscrepancyKind, Window>> = {
  inbound: { maturityDays: 14, deadlineDays: 30, reverify: false },
  fc_operations: { maturityDays: 30, deadlineDays: 60, reverify: false },
  customer_return: { maturityDays: 45, deadlineDays: 105, reverify: false },
  removal_lost: { maturityDays: 15, deadlineDays: 135, reverify: true },
};
const parseDate = (date: string): Date => {
  const parsed = new Date(date.slice(0, 10) + "T00:00:00.000Z");
  if (!Number.isFinite(parsed.getTime())) throw new Error("Invalid date: " + date);
  return parsed;
};
const addDays = (date: string, days: number): string => {
  const value = parseDate(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
export type Eligibility = Readonly<{
  phase: "maturing" | "claimable" | "expired";
  claimableOn: string; deadline: string; daysRemaining: number; reverify: boolean;
  policyVersion: string; reason: string;
}>;
export const evaluateAmazonUsEligibility = (
  discrepancy: Pick<Discrepancy, "kind" | "occurredAt">, asOf: string,
): Eligibility => {
  const window = AMAZON_US_WINDOWS[discrepancy.kind];
  const occurred = discrepancy.occurredAt.slice(0, 10);
  const claimableOn = addDays(occurred, window.maturityDays);
  const naturalDeadline = addDays(occurred, window.deadlineDays);
  const deadline = discrepancy.kind === "inbound" &&
    occurred < AMAZON_US_INBOUND_TRANSITION_CUTOFF &&
    naturalDeadline > AMAZON_US_INBOUND_TRANSITION_CUTOFF
      ? AMAZON_US_INBOUND_TRANSITION_CUTOFF : naturalDeadline;
  const daysRemaining = Math.ceil(
    (parseDate(deadline).getTime() - parseDate(asOf).getTime()) / 86_400_000);
  const phase = asOf.slice(0, 10) < claimableOn
    ? "maturing" : asOf.slice(0, 10) <= deadline ? "claimable" : "expired";
  return {
    phase, claimableOn, deadline, daysRemaining, reverify: window.reverify,
    policyVersion: AMAZON_US_POLICY_VERSION,
    reason: discrepancy.kind === "inbound" && deadline === AMAZON_US_INBOUND_TRANSITION_CUTOFF
      ? "Inbound transition cutoff shortens the filing window"
      : window.reverify
        ? "Policy window requires reverification before filing"
        : "Evaluated against configured Amazon US policy window",
  };
};
