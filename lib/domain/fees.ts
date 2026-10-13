import { feeFor, subtractMoney, usd } from "./money";
import type { Attribution, FeeAssessment, FeeState, Settlement } from "./types";
export const emptyFeeState = (itemKey: string): FeeState => ({
  itemKey, attributableNet: usd(0), assessedFee: usd(0), processedSettlementIds: [],
});
export const assessManagedFee = (
  state: FeeState, settlement: Settlement, attribution: Attribution, feeBps = 2_000,
): { state: FeeState; assessment: FeeAssessment } => {
  if (state.processedSettlementIds.includes(settlement.id))
    return { state, assessment: {
      settlementId:settlement.id,itemKey:state.itemKey,attributableDelta:usd(0),
      feeDelta:usd(0),cumulativeAttributable:state.attributableNet,
      cumulativeFee:state.assessedFee,billable:false,reason:"Settlement already processed",
    }};
  const processedSettlementIds=[...state.processedSettlementIds,settlement.id];
  const nonbillable = !attribution.attributable ||
    settlement.kind === "automatic_reimbursement" ||
    settlement.kind === "inventory_reinstatement";
  if (nonbillable)
    return {
      state: { ...state, processedSettlementIds },
      assessment: { settlementId: settlement.id, itemKey: state.itemKey,
        attributableDelta: usd(0), feeDelta: usd(0),
        cumulativeAttributable: state.attributableNet, cumulativeFee: state.assessedFee,
        billable: false, reason: attribution.reason },
    };
  const requestedDelta = settlement.kind === "cash_reversal"
    ? -Math.abs(settlement.amount.minor) : Math.abs(settlement.amount.minor);
  const nextAttributable = usd(Math.max(0, state.attributableNet.minor + requestedDelta));
  const attributableDelta=usd(nextAttributable.minor-state.attributableNet.minor);
  const nextFee = feeFor(nextAttributable, feeBps);
  const feeDelta = subtractMoney(nextFee, state.assessedFee);
  const nextState: FeeState = { itemKey: state.itemKey, attributableNet: nextAttributable,
    assessedFee: nextFee, processedSettlementIds };
  return {
    state: nextState,
    assessment: { settlementId: settlement.id, itemKey: state.itemKey,
      attributableDelta, feeDelta, cumulativeAttributable: nextAttributable,
      cumulativeFee: nextFee, billable: feeDelta.minor !== 0,
      reason: feeDelta.minor < 0
        ? "Attributable reversal generated a retroactive fee credit"
        : "Managed fee assessed on attributable posted cash" },
  };
};
