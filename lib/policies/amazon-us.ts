import type { Discrepancy, DiscrepancyKind } from "../domain/types";
export const AMAZON_US_POLICY_VERSION="amazon-us-demo-2026-10-13";
export const AMAZON_US_INBOUND_TRANSITION_CUTOFF="2026-10-23";
export const AMAZON_US_POLICY_TIME_ZONE="America/Los_Angeles";
type Window=Readonly<{maturityDays:number;deadlineDays:number;reverify:boolean}>;
export const AMAZON_US_WINDOWS:Readonly<Record<DiscrepancyKind,Window>>={
 inbound:{maturityDays:14,deadlineDays:30,reverify:false},
 fc_operations:{maturityDays:30,deadlineDays:60,reverify:false},
 customer_return:{maturityDays:45,deadlineDays:105,reverify:false},
 removal_lost:{maturityDays:15,deadlineDays:135,reverify:true},
};
export const toAmazonUsPolicyDate=(value:string):string=>{
 if(/^\d{4}-\d{2}-\d{2}$/.test(value))return value;
 const parsed=new Date(value);
 if(!Number.isFinite(parsed.getTime()))throw new Error("Invalid date: "+value);
 const parts=new Intl.DateTimeFormat("en-US",{timeZone:AMAZON_US_POLICY_TIME_ZONE,
  year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(parsed);
 const get=(type:string)=>parts.find((part)=>part.type===type)?.value;
 return get("year")+"-"+get("month")+"-"+get("day");
};
const parseDate=(date:string):Date=>{
 const parsed=new Date(date+"T00:00:00.000Z");
 if(!Number.isFinite(parsed.getTime()))throw new Error("Invalid date: "+date);
 return parsed;
};
const addDays=(date:string,days:number):string=>{
 const value=parseDate(date);value.setUTCDate(value.getUTCDate()+days);
 return value.toISOString().slice(0,10);
};
export type Eligibility=Readonly<{
 phase:"maturing"|"claimable"|"expired";claimableOn:string;deadline:string;
 daysRemaining:number;reverify:boolean;policyVersion:string;reason:string;
}>;
export const evaluateAmazonUsEligibility=(
 discrepancy:Pick<Discrepancy,"kind"|"occurredAt">,asOf:string,
):Eligibility=>{
 const window=AMAZON_US_WINDOWS[discrepancy.kind];
 const occurred=toAmazonUsPolicyDate(discrepancy.occurredAt);const current=toAmazonUsPolicyDate(asOf);
 const claimableOn=addDays(occurred,window.maturityDays);
 const naturalDeadline=addDays(occurred,window.deadlineDays);
 const deadline=discrepancy.kind==="inbound"&&
  occurred<AMAZON_US_INBOUND_TRANSITION_CUTOFF&&
  naturalDeadline>AMAZON_US_INBOUND_TRANSITION_CUTOFF
   ?AMAZON_US_INBOUND_TRANSITION_CUTOFF:naturalDeadline;
 const impossible=claimableOn>deadline;
 const daysRemaining=Math.max(0,Math.ceil(
  (parseDate(deadline).getTime()-parseDate(current).getTime())/86_400_000));
 const phase=impossible||current>deadline?"expired":
  current<claimableOn?"maturing":"claimable";
 return{phase,claimableOn,deadline,daysRemaining,reverify:window.reverify,
  policyVersion:AMAZON_US_POLICY_VERSION,
  reason:impossible
   ?"Policy transition closes this window before maturity"
   :discrepancy.kind==="inbound"&&deadline===AMAZON_US_INBOUND_TRANSITION_CUTOFF
    ?"Inbound transition cutoff shortens the filing window"
    :window.reverify
     ?"Policy window requires reverification before filing"
     :"Evaluated against configured Amazon US policy window"};
};
