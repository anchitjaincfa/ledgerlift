import type { Money } from "./money";
export type Marketplace = "amazon_us";
export type DiscrepancyKind = "inbound" | "fc_operations" | "customer_return" | "removal_lost";
export type DiscrepancyStatus =
  | "candidate" | "maturing" | "claimable" | "in_claim"
  | "self_resolved" | "suppressed" | "expired" | "rejected" | "recovered";
export type DiscrepancyEventName =
  | "start_maturity" | "become_claimable" | "open_claim" | "release_claim"
  | "self_resolve" | "suppress" | "expire" | "reject" | "recover";
export type ClaimStatus =
  | "draft" | "ready" | "filed" | "awaiting_marketplace"
  | "accepted" | "denied" | "withdrawn";
export type ClaimEventName =
  | "prepare" | "file" | "marketplace_acknowledge" | "accept" | "deny" | "withdraw";
export type SettlementStatus =
  | "none" | "pending" | "partially_paid" | "paid" | "partially_reversed" | "reversed";
export type DomainEvent = Readonly<{
  id: string; name: string; occurredAt: string; reason?: string;
  payload?: Readonly<Record<string,string>>;
}>;
export type Discrepancy = Readonly<{
  id: string; marketplace: Marketplace; kind: DiscrepancyKind;
  status: DiscrepancyStatus; fnsku: string; quantity: number;
  detectedAt: string; occurredAt: string; estimatedRecovery: Money;
  history: readonly DomainEvent[]; policyVersion?: string; claimId?: string;
  claimableOn?: string; deadline?: string;
}>;
export type ClaimOrigin = "managed" | "external";
export type ClaimCase = Readonly<{
  id: string; discrepancyId: string; marketplace: Marketplace;
  origin: ClaimOrigin; status: ClaimStatus; caseId?: string; fnsku: string;
  quantity: number; claimedAmount: Money; filedAt?: string; closedAt?: string;
  history: readonly DomainEvent[];
}>;
export type SettlementKind =
  | "posted_cash" | "cash_reversal" | "automatic_reimbursement" | "inventory_reinstatement";
export type Settlement = Readonly<{
  id: string; kind: SettlementKind; marketplace: Marketplace;
  postedAt: string; amount: Money; caseId?: string; fnsku?: string;
  quantity?: number; sourceId: string; reversesSettlementId?: string;
}>;
export type AttributionMethod =
  | "exact_case_item_quantity" | "case_item_partial_quantity" | "linked_reversal"
  | "manual" | "unattributed";
export type Attribution = Readonly<{
  settlementId: string; claimId?: string; method: AttributionMethod;
  attributable: boolean; reason: string; originSettlementId?: string;
}>;
export type FeeAssessment = Readonly<{
  settlementId: string; itemKey: string; attributableDelta: Money; feeDelta: Money;
  cumulativeAttributable: Money; cumulativeFee: Money; attributable: boolean;
  billable: boolean; reason: string;
}>;
export type ProcessedSettlement = Readonly<{
  fingerprint: string; attributionApplied: boolean; assessment: FeeAssessment;
  settlement: Settlement; attribution: Attribution;
}>;
export type FeeState = Readonly<{
  itemKey: string; attributableNet: Money; assessedFee: Money;
  attributableQuantity: number; claimQuantity?: number; claimedAmountMinor?: number;
  processedSettlements: Readonly<Record<string,ProcessedSettlement>>;
}>;
export type SourceReference = Readonly<{
  id: string; type: "import_row" | "discrepancy" | "claim" | "settlement" | "fee" | "journal";
  source?: string; sourceRow?: number; checksum?: string;
}>;
