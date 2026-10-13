import { assertUniqueEventId } from "./guards";
import type {
  ClaimCase, ClaimEventName, ClaimStatus, Discrepancy, DiscrepancyEventName,
  DiscrepancyStatus, DomainEvent,
} from "./types";
const discrepancyTransitions: Readonly<
  Record<DiscrepancyStatus, Partial<Record<DiscrepancyEventName, DiscrepancyStatus>>>
> = {
  candidate: { start_maturity: "maturing", self_resolve: "self_resolved", suppress: "suppressed" },
  maturing: { become_claimable: "claimable", self_resolve: "self_resolved",
    suppress: "suppressed", expire: "expired" },
  claimable: { open_claim: "in_claim", self_resolve: "self_resolved",
    suppress: "suppressed", expire: "expired" },
  in_claim: { self_resolve: "self_resolved", expire: "expired", reject: "rejected" },
  self_resolved: {}, suppressed: {}, expired: {}, rejected: {},
};
const claimTransitions: Readonly<
  Record<ClaimStatus, Partial<Record<ClaimEventName, ClaimStatus>>>
> = {
  draft: { prepare: "ready", withdraw: "withdrawn" },
  ready: { file: "filed", withdraw: "withdrawn" },
  filed: { marketplace_acknowledge: "awaiting_marketplace", accept: "accepted",
    deny: "denied", withdraw: "withdrawn" },
  awaiting_marketplace: { accept: "accepted", deny: "denied", withdraw: "withdrawn" },
  accepted: {}, denied: {}, withdrawn: {},
};
export const transitionDiscrepancy = (
  current: Discrepancy,
  event: DomainEvent & { name: DiscrepancyEventName },
  options: { claimId?: string } = {},
): Discrepancy => {
  if (assertUniqueEventId(current.history, event) === "duplicate") return current;
  const next = discrepancyTransitions[current.status][event.name];
  if (!next) throw new Error("Cannot " + event.name + " from discrepancy status " + current.status);
  if (next === "in_claim" && !options.claimId) throw new Error("open_claim requires claimId");
  return { ...current, status: next, claimId: options.claimId ?? current.claimId,
    history: [...current.history, event] };
};
export const transitionClaim = (
  current: ClaimCase,
  event: DomainEvent & { name: ClaimEventName },
  options: { caseId?: string } = {},
): ClaimCase => {
  if (assertUniqueEventId(current.history, event) === "duplicate") return current;
  const next = claimTransitions[current.status][event.name];
  if (!next) throw new Error("Cannot " + event.name + " from claim status " + current.status);
  if (event.name === "marketplace_acknowledge" && !(options.caseId ?? current.caseId))
    throw new Error("Marketplace acknowledgement requires caseId");
  return {
    ...current, status: next, caseId: options.caseId ?? current.caseId,
    filedAt: event.name === "file" ? event.occurredAt : current.filedAt,
    closedAt: event.name === "accept" || event.name === "deny" || event.name === "withdraw"
      ? event.occurredAt : current.closedAt,
    history: [...current.history, event],
  };
};
