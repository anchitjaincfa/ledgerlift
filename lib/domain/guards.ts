import type { Attribution, ClaimCase, Discrepancy, Settlement } from "./types";
export const ATTRIBUTABLE_CLAIM_STATUSES:readonly ClaimCase["status"][]=[
  "filed","awaiting_marketplace","accepted",
];
export const assertPositiveQuantity=(quantity:number):void=>{
  if(!Number.isSafeInteger(quantity)||quantity<=0)throw new Error("Quantity must be a positive integer");
};
export const assertIsoInstant=(value:string,label="timestamp"):void=>{
  if(!Number.isFinite(Date.parse(value)))throw new Error(label+" must be an ISO timestamp");
};
const stablePayload=(payload:Readonly<Record<string,string>>|undefined):string=>
  JSON.stringify(Object.entries(payload ?? {}).sort(([a],[b])=>a.localeCompare(b)));
export const assertUniqueEventId=(
 history:readonly {id:string;name:string;occurredAt?:string;reason?:string;
 payload?:Readonly<Record<string,string>>}[],
 event:{id:string;name:string;occurredAt?:string;reason?:string;
 payload?:Readonly<Record<string,string>>},
):"new"|"duplicate"=>{
 const prior=history.find((item)=>item.id===event.id);
 if(!prior)return"new";
 if(prior.name!==event.name||prior.occurredAt!==event.occurredAt||
    prior.reason!==event.reason||stablePayload(prior.payload)!==stablePayload(event.payload))
   throw new Error("Idempotency conflict for event "+event.id);
 return"duplicate";
};
export const isCaseItemMatch=(claim:ClaimCase,settlement:Settlement):boolean=>
 Boolean(claim.caseId)&&claim.caseId===settlement.caseId&&claim.fnsku===settlement.fnsku;
export const canAutoAttribute=(
 claim:ClaimCase,settlement:Settlement,prior:readonly Attribution[]=[],
):Attribution=>{
 if(settlement.kind==="automatic_reimbursement")
  return{settlementId:settlement.id,method:"unattributed",attributable:false,
   reason:"Automatic reimbursements are nonbillable"};
 if(settlement.kind==="inventory_reinstatement")
  return{settlementId:settlement.id,method:"unattributed",attributable:false,
   reason:"Inventory reinstatements are nonbillable"};
 if(claim.origin!=="managed")
  return{settlementId:settlement.id,claimId:claim.id,method:"unattributed",
   attributable:false,reason:"External claims are observed but not managed-fee eligible"};
 if(!ATTRIBUTABLE_CLAIM_STATUSES.includes(claim.status))
  return{settlementId:settlement.id,claimId:claim.id,method:"unattributed",
   attributable:false,reason:"Claim status is not eligible for attribution"};
 if(settlement.kind==="cash_reversal"){
  const linked=prior.find((item)=>item.settlementId===settlement.reversesSettlementId &&
    item.claimId===claim.id&&item.attributable);
  if(!settlement.reversesSettlementId)
   return{settlementId:settlement.id,claimId:claim.id,method:"unattributed",
    attributable:false,reason:"Reversal must name its original settlement"};
  if(linked?.method==="linked_reversal")
   return{settlementId:settlement.id,claimId:claim.id,method:"unattributed",
    attributable:false,reason:"A reversal cannot link to another reversal"};
  return{settlementId:settlement.id,claimId:claim.id,method:"linked_reversal",
   attributable:true,originSettlementId:settlement.reversesSettlementId,
   reason:linked
    ?"Reversal linked to its attributable original settlement"
    :"Reversal identity accepted pending original settlement verification"};
 }
 if(!isCaseItemMatch(claim,settlement)||!settlement.quantity||
    settlement.quantity>claim.quantity)
  return{settlementId:settlement.id,method:"unattributed",attributable:false,
   reason:"Case ID, FNSKU, and a valid claim quantity must match"};
 return{settlementId:settlement.id,claimId:claim.id,
  method:settlement.quantity===claim.quantity
   ?"exact_case_item_quantity":"case_item_partial_quantity",
  attributable:true,reason:settlement.quantity===claim.quantity
   ?"Exact case ID, FNSKU, and quantity match"
   :"Case ID and FNSKU match a partial claim quantity"};
};
export const assertDiscrepancyInvariant=(value:Discrepancy):void=>{
 assertPositiveQuantity(value.quantity);assertIsoInstant(value.detectedAt,"detectedAt");
 assertIsoInstant(value.occurredAt,"occurredAt");
 if(value.estimatedRecovery.minor<0)throw new Error("Estimated recovery cannot be negative");
 if(value.status==="in_claim"&&!value.claimId)
  throw new Error("An in-claim discrepancy requires claimId");
};
