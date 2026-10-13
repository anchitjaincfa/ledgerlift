import type { Attribution, ClaimCase, Discrepancy, Settlement } from "./types";
export const assertPositiveQuantity = (quantity: number): void => {
  if (!Number.isSafeInteger(quantity) || quantity <= 0)
    throw new Error("Quantity must be a positive integer");
};
export const assertIsoInstant = (value: string, label = "timestamp"): void => {
  if (!Number.isFinite(Date.parse(value))) throw new Error(label + " must be an ISO timestamp");
};
export const assertUniqueEventId = (
  history: readonly { id: string; name: string; occurredAt?: string; reason?: string }[],
  event: { id: string; name: string; occurredAt?: string; reason?: string },
): "new" | "duplicate" => {
  const prior = history.find((item) => item.id === event.id);
  if (!prior) return "new";
  if (prior.name !== event.name || prior.occurredAt !== event.occurredAt ||
      prior.reason !== event.reason)
    throw new Error("Idempotency conflict for event " + event.id);
  return "duplicate";
};
export const isExactCaseItemQuantityMatch = (claim: ClaimCase, settlement: Settlement): boolean =>
  Boolean(claim.caseId) &&
  claim.caseId === settlement.caseId &&
  claim.fnsku === settlement.fnsku &&
  claim.quantity === settlement.quantity;
export const canAutoAttribute = (claim: ClaimCase, settlement: Settlement): Attribution => {
  if (settlement.kind === "automatic_reimbursement")
    return { settlementId: settlement.id, method: "unattributed", attributable: false,
      reason: "Automatic reimbursements are nonbillable" };
  if (settlement.kind === "inventory_reinstatement")
    return { settlementId: settlement.id, method: "unattributed", attributable: false,
      reason: "Inventory reinstatements are nonbillable" };
  if (!isExactCaseItemQuantityMatch(claim, settlement))
    return { settlementId: settlement.id, method: "unattributed", attributable: false,
      reason: "Case ID, FNSKU, and quantity must all match" };
  return { settlementId: settlement.id, claimId: claim.id,
    method: "exact_case_item_quantity", attributable: true,
    reason: "Exact case ID, FNSKU, and quantity match" };
};
export const assertDiscrepancyInvariant = (value: Discrepancy): void => {
  assertPositiveQuantity(value.quantity);
  assertIsoInstant(value.detectedAt, "detectedAt");
  assertIsoInstant(value.occurredAt, "occurredAt");
  if (value.estimatedRecovery.minor < 0) throw new Error("Estimated recovery cannot be negative");
  if (value.status === "in_claim" && !value.claimId)
    throw new Error("An in-claim discrepancy requires claimId");
};
