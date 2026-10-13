import { feeFor, subtractMoney, usd } from "./money";
import type { Attribution, ClaimCase, FeeAssessment, FeeState, Settlement } from "./types";
export const emptyFeeState=(itemKey:string):FeeState=>({
 itemKey,attributableNet:usd(0),assessedFee:usd(0),attributableQuantity:0,processedSettlements:{},
});
export const feeStateForClaim=(claim:ClaimCase):FeeState=>({
 ...emptyFeeState(claim.id+":"+claim.fnsku),claimQuantity:claim.quantity,
 claimedAmountMinor:claim.claimedAmount.minor,
});
const settlementFingerprint=(value:Settlement):string=>JSON.stringify({
 kind:value.kind,amount:value.amount.minor,currency:value.amount.currency,
 caseId:value.caseId,fnsku:value.fnsku,quantity:value.quantity,
 postedAt:value.postedAt,reversesSettlementId:value.reversesSettlementId,
});
const noChange=(state:FeeState,settlement:Settlement,reason:string):FeeAssessment=>({
 settlementId:settlement.id,itemKey:state.itemKey,attributableDelta:usd(0),
 feeDelta:usd(0),cumulativeAttributable:state.attributableNet,
 cumulativeFee:state.assessedFee,attributable:false,billable:false,reason,
});
export const assessManagedFee=(
 state:FeeState,settlement:Settlement,attribution:Attribution,feeBps=2_000,
):{state:FeeState;assessment:FeeAssessment}=>{
 if(attribution.settlementId!==settlement.id)
  throw new Error("Attribution and settlement IDs must match");
 const fingerprint=settlementFingerprint(settlement);
 const prior=state.processedSettlements[settlement.id];
 if(prior&&prior.fingerprint!==fingerprint)
  throw new Error("Idempotency conflict for settlement "+settlement.id);
 if(prior?.attributionApplied)return{state,assessment:prior.assessment};
 if(attribution.attributable){
  const expected=(attribution.claimId ?? "")+":"+(settlement.fnsku ?? "");
  if(!attribution.claimId||!settlement.fnsku||state.itemKey!==expected)
   throw new Error("Fee state itemKey does not match attributed claim item");
 }
 const quantityDelta=settlement.kind==="cash_reversal"
  ?-(settlement.quantity??0):(settlement.quantity??0);
 const projectedQuantity=state.attributableQuantity+quantityDelta;
 const projectedMinor=state.attributableNet.minor+
  (settlement.kind==="cash_reversal"?-Math.abs(settlement.amount.minor):Math.abs(settlement.amount.minor));
 const exceedsLimit=attribution.attributable&&(
  (state.claimQuantity!==undefined&&projectedQuantity>state.claimQuantity)||
  (state.claimedAmountMinor!==undefined&&projectedMinor>state.claimedAmountMinor));
 const nonbillable=!attribution.attributable||exceedsLimit||
  settlement.kind==="automatic_reimbursement"||
  settlement.kind==="inventory_reinstatement";
 if(nonbillable){
  const assessment=noChange(state,settlement,exceedsLimit
   ?"Settlement exceeds cumulative claim limit and requires review":attribution.reason);
  return{state:{...state,processedSettlements:{...state.processedSettlements,
   [settlement.id]:{fingerprint,attributionApplied:false,assessment}}},assessment};
 }
 const deltaMinor=settlement.kind==="cash_reversal"
  ?-Math.abs(settlement.amount.minor):Math.abs(settlement.amount.minor);
 const nextAttributable=usd(state.attributableNet.minor+deltaMinor);
 const nextFee=feeFor(usd(Math.max(0,nextAttributable.minor)),feeBps);
 const feeDelta=subtractMoney(nextFee,state.assessedFee);
 const assessment:FeeAssessment={
  settlementId:settlement.id,itemKey:state.itemKey,attributableDelta:usd(deltaMinor),
  feeDelta,cumulativeAttributable:nextAttributable,cumulativeFee:nextFee,
  attributable:true,billable:feeDelta.minor!==0,
  reason:feeDelta.minor<0
   ?"Attributable reversal generated a retroactive fee credit"
   :"Managed fee assessed on cumulative attributable posted cash",
 };
 const nextState:FeeState={itemKey:state.itemKey,attributableNet:nextAttributable,
  assessedFee:nextFee,attributableQuantity:projectedQuantity,
  claimQuantity:state.claimQuantity,claimedAmountMinor:state.claimedAmountMinor,
  processedSettlements:{...state.processedSettlements,
   [settlement.id]:{fingerprint,attributionApplied:true,assessment}}};
 return{state:nextState,assessment};
};
