import { canAutoAttribute } from "./guards";
import type { Attribution, ClaimCase, Settlement, SettlementStatus } from "./types";
export const attributeSettlement = (
  claims: readonly ClaimCase[], settlement: Settlement,
): Attribution => {
  const exact = claims.filter((claim) =>
    claim.caseId === settlement.caseId &&
    claim.fnsku === settlement.fnsku &&
    claim.quantity === settlement.quantity);
  if (exact.length !== 1)
    return { settlementId: settlement.id, method: "unattributed", attributable: false,
      reason: exact.length === 0
        ? "No exact case ID, FNSKU, and quantity match"
        : "Ambiguous exact match requires manual review" };
  return canAutoAttribute(exact[0], settlement);
};
export const deriveSettlementStatus = (
  claimedMinor: number, postedMinor: number, reversedMinor: number,
): SettlementStatus => {
  if (postedMinor === 0 && reversedMinor === 0) return "none";
  const net = postedMinor - reversedMinor;
  if (net <= 0 && postedMinor > 0) return "reversed";
  if (reversedMinor > 0) return "partially_reversed";
  if (net >= claimedMinor) return "paid";
  if (net > 0) return "partially_paid";
  return "pending";
};
