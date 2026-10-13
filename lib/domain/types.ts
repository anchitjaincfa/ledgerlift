import type { Money } from "./money";
export type Marketplace = "amazon_us";
export type DiscrepancyKind = "inbound" | "fc_operations" | "customer_return" | "removal_lost";
export type DiscrepancyStatus =
  | "candidate" | "maturing" | "claimable" | "in_claim"
  | "self_resolved" | "suppressed" | "expired" | "rejected";
export type DiscrepancyEventName =
  | "start_maturity" | "become_claimable" | "open_claim"
  | "self_resolve" | "suppress" | "expire" | "reject";
export type ClaimStatus =
  | "draft" | "ready" | "filed" | "awaiting_marketplace"
  | "accepted" | "denied" | "withdrawn";
export type ClaimEventName =
  | "prepare" | "file" | "marketplace_acknowledge" | "accept" | "deny" | "withdraw";
export type SettlementStatus =
  | "none" | "pending" | "partially_paid" | "paid" | "partially_reversed" | "reversed";
export type DomainEvent = Readonly<{
  id: string; name: string; occurredAt: string; reason?: string;
}>;
export type Discrepancy = Readonly<{
  id: string; marketplace: Marketplace; kind: DiscrepancyKind;
  status: DiscrepancyStatus; fnsku: string; quantity: number;
  detectedAt: string; occurredAt: string; estimatedRecovery: Money;
  history: readonly DomainEvent[]; policyVersion?: string; claimId?: string;
}>;
export type ClaimCase = Readonly<{
  id: string; discrepancyId: string; marketplace: Marketplace;
  status: ClaimStatus; caseId?: string; fnsku: string; quantity: number;
  claimedAmount: Money; filedAt?: string; closedAt?: string;
  history: readonly DomainEvent[];
}>;
export type SettlementKind =
  | "posted_cash" | "cash_reversal" | "automatic_reimbursement" | "inventory_reinstatement";
export type Settlement = Readonly<{
  id: string; kind: SettlementKind; marketplace: Marketplace;
  postedAt: string; amount: Money; caseId?: string; fnsku?: string;
  quantity?: number; sourceId: string;
}>;
export type AttributionMethod = "exact_case_item_quantity" | "manual" | "unattributed";
export type Attribution = Readonly<{
  settlementId: string; claimId?: string; method: AttributionMethod;
  attributable: boolean; reason: string;
}>;
export type FeeState = Readonly<{
  itemKey: string; attributableNet: Money; assessedFee: Money;
  processedSettlementIds: readonly string[];
}>;
export type FeeAssessment = Readonly<{
  settlementId: string; itemKey: string; attributableDelta: Money; feeDelta: Money;
  cumulativeAttributable: Money; cumulativeFee: Money; billable: boolean; reason: string;
}>;
export type SourceReference = Readonly<{
  id: string; type: "import_row" | "discrepancy" | "claim" | "settlement" | "fee" | "journal";
  source?: string; sourceRow?: number; checksum?: string;
}>;
