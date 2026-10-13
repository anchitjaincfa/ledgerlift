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
const eligiblePayment=(entry:ProcessedSettlement):boolean=>
 entry.attribution.attributable&&entry.settlement.kind==="posted_cash";
const eligibleReversal=(entry:ProcessedSettlement):boolean=>
 entry.attribution.attributable&&entry.settlement.kind==="cash_reversal"&&
 Boolean(entry.settlement.reversesSettlementId);
const canonicalOrder=(a:ProcessedSettlement,b:ProcessedSettlement):number=>
 b.settlement.amount.minor-a.settlement.amount.minor||
 a.settlement.postedAt.localeCompare(b.settlement.postedAt)||
 a.settlement.id.localeCompare(b.settlement.id);
type Allocation=Readonly<{
 applied:ReadonlySet<string>;netMinor:number;quantity:number;
}>;
const allocateDeterministically=(
 entries:readonly ProcessedSettlement[],claimLimit:number|undefined,
):Allocation=>{
 const payments=entries.filter(eligiblePayment).sort(canonicalOrder);
 const reversals=entries.filter(eligibleReversal).sort((a,b)=>
  a.settlement.postedAt.localeCompare(b.settlement.postedAt)||
  a.settlement.id.localeCompare(b.settlement.id));
 const applied=new Set<string>();const reversedByOriginal=new Map<string,number>();
 let netMinor=0;let quantity=0;
 const applyReversalsFor=(original:ProcessedSettlement):void=>{
  const linked=reversals.filter((entry)=>
   entry.settlement.reversesSettlementId===original.settlement.id&&!applied.has(entry.settlement.id));
  for(const reversal of linked){
   const already=reversedByOriginal.get(original.settlement.id)??0;
   if(already+reversal.settlement.amount.minor>original.settlement.amount.minor)continue;
   applied.add(reversal.settlement.id);
   reversedByOriginal.set(original.settlement.id,already+reversal.settlement.amount.minor);
   netMinor-=reversal.settlement.amount.minor;
   quantity-=reversal.settlement.quantity??0;
  }
 };
 const canFit=(entry:ProcessedSettlement):boolean=>
  claimLimit===undefined||netMinor+entry.settlement.amount.minor<=claimLimit;
 let changed=true;
 while(changed){
  changed=false;
  for(const payment of payments){
   if(applied.has(payment.settlement.id)||!canFit(payment))continue;
   applied.add(payment.settlement.id);netMinor+=payment.settlement.amount.minor;
   quantity+=payment.settlement.quantity??0;changed=true;
   applyReversalsFor(payment);
  }
 }
 return{applied,netMinor,quantity};
};
const reconcile=(
 previous:FeeState,registry:Readonly<Record<string,ProcessedSettlement>>,triggerId:string,
 feeBps:number,
):{state:FeeState;assessment:FeeAssessment}=>{
 const allocation=allocateDeterministically(Object.values(registry),previous.claimedAmountMinor);
 const nextFee=feeFor(usd(Math.max(0,allocation.netMinor)),feeBps);
 const netDelta=usd(allocation.netMinor-previous.attributableNet.minor);
 const feeDelta=subtractMoney(nextFee,previous.assessedFee);
 const nextRegistry:Record<string,ProcessedSettlement>={};
 for(const [id,entry] of Object.entries(registry)){
  const isApplied=allocation.applied.has(id);
  const isTrigger=id===triggerId;
  const reason=isApplied
   ?entry.settlement.kind==="cash_reversal"
    ?"Reversal reconciled against an attributable applied original"
    :"Payment selected by deterministic claim-item allocation"
   :entry.settlement.kind==="cash_reversal"
    ?"Reversal held until its original payment is selected"
    :entry.attribution.attributable
     ?"Payment held outside the deterministic claim limit"
     :entry.attribution.reason;
  const assessment:FeeAssessment={
   settlementId:id,itemKey:previous.itemKey,
   attributableDelta:isTrigger?netDelta:usd(0),
   feeDelta:isTrigger?feeDelta:usd(0),
   cumulativeAttributable:usd(allocation.netMinor),cumulativeFee:nextFee,
   attributable:isApplied,billable:isTrigger&&feeDelta.minor!==0,reason,
  };
  nextRegistry[id]={...entry,attributionApplied:isApplied,assessment};
 }
 const state:FeeState={...previous,attributableNet:usd(allocation.netMinor),
  assessedFee:nextFee,attributableQuantity:allocation.quantity,
  processedSettlements:nextRegistry};
 return{state,assessment:nextRegistry[triggerId].assessment};
};
export const assessManagedFee=(
 state:FeeState,settlement:Settlement,attribution:Attribution,feeBps=2_000,
):{state:FeeState;assessment:FeeAssessment}=>{
 if(attribution.settlementId!==settlement.id)
  throw new Error("Attribution and settlement IDs must match");
 const fingerprint=settlementFingerprint(settlement);
 const prior=state.processedSettlements[settlement.id];
 if(prior&&prior.fingerprint!==fingerprint)
  throw new Error("Idempotency conflict for settlement "+settlement.id);
 if(prior&&prior.attributionApplied&&
    JSON.stringify(prior.attribution)===JSON.stringify(attribution))
  return{state,assessment:prior.assessment};
 if(attribution.attributable){
  const expected=(attribution.claimId??"")+":"+(settlement.fnsku??"");
  if(!attribution.claimId||!settlement.fnsku||state.itemKey!==expected)
   throw new Error("Fee state itemKey does not match attributed claim item");
 }
 const entry:ProcessedSettlement={
  fingerprint,attributionApplied:false,
  assessment:noChange(state,settlement,"Pending deterministic reconciliation"),
  settlement,attribution,
 };
 const registry={...state.processedSettlements,[settlement.id]:entry};
 return reconcile(state,registry,settlement.id,feeBps);
};
