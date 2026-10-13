import { feeFor,subtractMoney,usd } from "./money";
import type {
 Attribution,ClaimCase,FeeAssessment,FeeState,ProcessedSettlement,Settlement,
} from "./types";
export const emptyFeeState=(itemKey:string):FeeState=>({
 itemKey,attributableNet:usd(0),assessedFee:usd(0),attributableQuantity:0,
 processedSettlements:{},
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
const withPending=(
 state:FeeState,settlement:Settlement,attribution:Attribution,
 fingerprint:string,reason:string,
):{state:FeeState;assessment:FeeAssessment}=>{
 const assessment=noChange(state,settlement,reason);
 return{state:{...state,processedSettlements:{...state.processedSettlements,
  [settlement.id]:{fingerprint,attributionApplied:false,assessment,
   settlement,attribution}}},assessment};
};
const applyEntry=(
 state:FeeState,entry:ProcessedSettlement,
):{state:FeeState;assessment:FeeAssessment}=>{
 const settlement=entry.settlement;const reversing=settlement.kind==="cash_reversal";
 const deltaMinor=reversing?-Math.abs(settlement.amount.minor):Math.abs(settlement.amount.minor);
 const quantityDelta=reversing?-(settlement.quantity??0):(settlement.quantity??0);
 const nextAttributable=usd(state.attributableNet.minor+deltaMinor);
 const nextFee=feeFor(usd(Math.max(0,nextAttributable.minor)),2_000);
 const feeDelta=subtractMoney(nextFee,state.assessedFee);
 const assessment:FeeAssessment={
  settlementId:settlement.id,itemKey:state.itemKey,attributableDelta:usd(deltaMinor),
  feeDelta,cumulativeAttributable:nextAttributable,cumulativeFee:nextFee,
  attributable:true,billable:feeDelta.minor!==0,
  reason:feeDelta.minor<0
   ?"Attributable reversal generated a retroactive fee credit"
   :"Managed fee assessed on cumulative attributable posted cash",
 };
 return{state:{...state,attributableNet:nextAttributable,assessedFee:nextFee,
  attributableQuantity:state.attributableQuantity+quantityDelta,
  processedSettlements:{...state.processedSettlements,
   [settlement.id]:{...entry,attributionApplied:true,assessment}}},assessment};
};
const originalCanSupportReversal=(
 state:FeeState,reversal:Settlement,
):{ok:boolean;reason:string}=>{
 const originalId=reversal.reversesSettlementId;
 if(!originalId)return{ok:false,reason:"Reversal is missing its original settlement ID"};
 const original=state.processedSettlements[originalId];
 if(!original)return{ok:false,reason:"Reversal held until its original settlement is processed"};
 if(!original.attributionApplied)
  return{ok:false,reason:"Original settlement was not fee-attributable"};
 if(original.settlement.kind==="cash_reversal")
  return{ok:false,reason:"A reversal cannot reverse another reversal"};
 const priorReversed=Object.values(state.processedSettlements)
  .filter((item)=>item.attributionApplied&&item.settlement.kind==="cash_reversal"&&
    item.settlement.reversesSettlementId===originalId)
  .reduce((sum,item)=>sum+item.settlement.amount.minor,0);
 if(priorReversed+reversal.amount.minor>original.settlement.amount.minor)
  return{ok:false,reason:"Reversals exceed the attributable original settlement"};
 return{ok:true,reason:"Linked original settlement is fee-attributable"};
};
const applyWaitingReversals=(state:FeeState,originalId:string):FeeState=>{
 let next=state;
 const waiting=Object.values(next.processedSettlements)
  .filter((item)=>!item.attributionApplied&&item.attribution.attributable&&
    item.settlement.kind==="cash_reversal"&&
    item.settlement.reversesSettlementId===originalId);
 for(const entry of waiting)
  if(originalCanSupportReversal(next,entry.settlement).ok)next=applyEntry(next,entry).state;
 return next;
};
export const assessManagedFee=(
 state:FeeState,settlement:Settlement,attribution:Attribution,feeBps=2_000,
):{state:FeeState;assessment:FeeAssessment}=>{
 if(feeBps!==2_000)throw new Error("Managed fee policy must be configured at 20%");
 if(attribution.settlementId!==settlement.id)
  throw new Error("Attribution and settlement IDs must match");
 const fingerprint=settlementFingerprint(settlement);
 const prior=state.processedSettlements[settlement.id];
 if(prior&&prior.fingerprint!==fingerprint)
  throw new Error("Idempotency conflict for settlement "+settlement.id);
 if(prior?.attributionApplied)return{state,assessment:prior.assessment};
 if(attribution.attributable){
  const expected=(attribution.claimId??"")+":"+(settlement.fnsku??"");
  if(!attribution.claimId||!settlement.fnsku||state.itemKey!==expected)
   throw new Error("Fee state itemKey does not match attributed claim item");
 }
 if(!attribution.attributable||settlement.kind==="automatic_reimbursement"||
    settlement.kind==="inventory_reinstatement")
  return withPending(state,settlement,attribution,fingerprint,attribution.reason);
 const entry:ProcessedSettlement={fingerprint,attributionApplied:false,
  assessment:noChange(state,settlement,"Pending fee attribution"),settlement,attribution};
 const registered={...state,processedSettlements:{...state.processedSettlements,
  [settlement.id]:entry}};
 if(settlement.kind==="cash_reversal"){
  const support=originalCanSupportReversal(registered,settlement);
  if(!support.ok)return withPending(state,settlement,attribution,fingerprint,support.reason);
  return applyEntry(registered,entry);
 }
 const projectedQuantity=registered.attributableQuantity+(settlement.quantity??0);
 const projectedMinor=registered.attributableNet.minor+Math.abs(settlement.amount.minor);
 const exceedsLimit=
  (registered.claimQuantity!==undefined&&projectedQuantity>registered.claimQuantity)||
  (registered.claimedAmountMinor!==undefined&&projectedMinor>registered.claimedAmountMinor);
 if(exceedsLimit)
  return withPending(state,settlement,attribution,fingerprint,
   "Settlement exceeds cumulative claim limit and requires review");
 const applied=applyEntry(registered,entry);
 return{state:applyWaitingReversals(applied.state,settlement.id),assessment:applied.assessment};
};
