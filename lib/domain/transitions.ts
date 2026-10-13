import { assertUniqueEventId } from "./guards";
import type {
 ClaimCase,ClaimEventName,ClaimStatus,Discrepancy,DiscrepancyEventName,
 DiscrepancyStatus,DomainEvent,
} from "./types";
type EligibilityInput=Readonly<{
 phase:"maturing"|"claimable"|"expired";claimableOn:string;deadline:string;policyVersion:string;
}>;
const discrepancyTransitions:Readonly<
 Record<DiscrepancyStatus,Partial<Record<DiscrepancyEventName,DiscrepancyStatus>>>
>={
 candidate:{start_maturity:"maturing",self_resolve:"self_resolved",suppress:"suppressed"},
 maturing:{become_claimable:"claimable",self_resolve:"self_resolved",
  suppress:"suppressed",expire:"expired"},
 claimable:{open_claim:"in_claim",self_resolve:"self_resolved",
  suppress:"suppressed",expire:"expired"},
 in_claim:{release_claim:"claimable",self_resolve:"self_resolved",
  reject:"rejected",recover:"recovered"},
 self_resolved:{},suppressed:{},expired:{},rejected:{},recovered:{},
};
const claimTransitions:Readonly<
 Record<ClaimStatus,Partial<Record<ClaimEventName,ClaimStatus>>>
>={
 draft:{prepare:"ready",withdraw:"withdrawn"},
 ready:{file:"filed",withdraw:"withdrawn"},
 filed:{marketplace_acknowledge:"awaiting_marketplace",accept:"accepted",
  deny:"denied",withdraw:"withdrawn"},
 awaiting_marketplace:{accept:"accepted",deny:"denied",withdraw:"withdrawn"},
 accepted:{},denied:{},withdrawn:{},
};
const dateOnly=(value:string):string=>value.slice(0,10);
export const transitionDiscrepancy=(
 current:Discrepancy,event:DomainEvent&{name:DiscrepancyEventName},
 options:{claimId?:string;asOf?:string;eligibility?:EligibilityInput}={},
):Discrepancy=>{
 const payload={...(event.payload ?? {})};
 if(options.claimId)payload.claimId=options.claimId;
 if(options.asOf)payload.asOf=options.asOf;
 const storedEvent={...event,payload:Object.keys(payload).length?payload:undefined};
 if(assertUniqueEventId(current.history,storedEvent)==="duplicate")return current;
 const next=discrepancyTransitions[current.status][event.name];
 if(!next)throw new Error("Cannot "+event.name+" from discrepancy status "+current.status);
 if(event.name==="become_claimable"){
  if(!options.eligibility||options.eligibility.phase!=="claimable")
   throw new Error("become_claimable requires claimable policy eligibility");
  if(!options.asOf||dateOnly(options.asOf)>options.eligibility.deadline)
   throw new Error("Cannot become claimable after the policy deadline");
 }
 if(next==="in_claim"){
  if(!options.claimId)throw new Error("open_claim requires claimId");
  if(!options.asOf||!current.deadline||dateOnly(options.asOf)>current.deadline)
   throw new Error("open_claim requires an asOf within the policy deadline");
 }
 return{...current,status:next,claimId:event.name==="release_claim"?undefined:
  options.claimId??current.claimId,
  claimableOn:options.eligibility?.claimableOn??current.claimableOn,
  deadline:options.eligibility?.deadline??current.deadline,
  policyVersion:options.eligibility?.policyVersion??current.policyVersion,
  history:[...current.history,storedEvent]};
};
export const transitionClaim=(
 current:ClaimCase,event:DomainEvent&{name:ClaimEventName},
 options:{caseId?:string}={},
):ClaimCase=>{
 if(options.caseId&&current.caseId&&options.caseId!==current.caseId)
  throw new Error("Marketplace caseId is immutable once set");
 if(options.caseId&&!["marketplace_acknowledge","accept","deny"].includes(event.name))
  throw new Error("caseId can only be set by a marketplace outcome");
 const caseId=options.caseId??current.caseId;
 if(["marketplace_acknowledge","accept","deny"].includes(event.name)&&!caseId)
  throw new Error(event.name+" requires caseId");
 const storedEvent={...event,payload:caseId?{...(event.payload??{}),caseId}:event.payload};
 if(assertUniqueEventId(current.history,storedEvent)==="duplicate")return current;
 const next=claimTransitions[current.status][event.name];
 if(!next)throw new Error("Cannot "+event.name+" from claim status "+current.status);
 return{...current,status:next,caseId,
  filedAt:event.name==="file"?event.occurredAt:current.filedAt,
  closedAt:event.name==="accept"||event.name==="deny"||event.name==="withdraw"
   ?event.occurredAt:current.closedAt,history:[...current.history,storedEvent]};
};
export const transitionClaimLifecycle=(
 claim:ClaimCase,discrepancy:Discrepancy,
 event:DomainEvent&{name:ClaimEventName},options:{caseId?:string}={},
):{claim:ClaimCase;discrepancy:Discrepancy}=>{
 if(discrepancy.claimId!==claim.id)throw new Error("Claim and discrepancy are not linked");
 const wasPreFile=claim.status==="draft"||claim.status==="ready";
 const nextClaim=transitionClaim(claim,event,options);
 if(event.name==="withdraw"&&wasPreFile)
  return{claim:nextClaim,discrepancy:transitionDiscrepancy(discrepancy,
   {...event,name:"release_claim"})};
 if(event.name==="deny")
  return{claim:nextClaim,discrepancy:transitionDiscrepancy(discrepancy,
   {...event,name:"reject"})};
 return{claim:nextClaim,discrepancy};
};
