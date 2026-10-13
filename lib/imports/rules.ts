import { usd } from "../domain/money";
import type { Settlement,SettlementKind } from "../domain/types";
import type { ImportedTransaction } from "./types";
export type ImportRule=Readonly<{
 id:string;report:ImportedTransaction["report"];typeIncludes:readonly string[];
 kind:SettlementKind;amountSign:"positive"|"negative"|"any";
 requireCaseId?:boolean;requireItemIdentity?:boolean;
}>;
export const AMAZON_IMPORT_RULES:readonly ImportRule[]=[
 {id:"payment-reversal",report:"payments",typeIncludes:["reversal"],
  kind:"cash_reversal",amountSign:"negative",requireCaseId:true,requireItemIdentity:true},
 {id:"payment-recovery",report:"payments",typeIncludes:["reimbursement","claim"],
  kind:"posted_cash",amountSign:"positive",requireCaseId:true,requireItemIdentity:true},
 {id:"automatic-reimbursement",report:"reimbursements",typeIncludes:["reimbursement"],
  kind:"automatic_reimbursement",amountSign:"positive",requireItemIdentity:true},
 {id:"inventory-reinstatement",report:"inventory",typeIncludes:["reinstatement","found"],
  kind:"inventory_reinstatement",amountSign:"any",requireItemIdentity:true},
];
const signMatches=(rule:ImportRule,amount:number):boolean=>
 rule.amountSign==="any"||(rule.amountSign==="positive"?amount>0:amount<0);
export const classifyImport=(
 row:ImportedTransaction,rules:readonly ImportRule[]=AMAZON_IMPORT_RULES,
):ImportRule|undefined=>{
 const type=row.transactionType.toLowerCase();
 const candidates=type.includes("reversal")
  ?rules.filter((rule)=>rule.kind==="cash_reversal")
  :rules.filter((rule)=>rule.kind!=="cash_reversal");
 return candidates.find((rule)=>rule.report===row.report&&signMatches(rule,row.amountMinor)&&
  rule.typeIncludes.some((needle)=>type.includes(needle))&&
  (!rule.requireCaseId||Boolean(row.caseId))&&
  (!rule.requireItemIdentity||Boolean(row.fnsku&&row.quantity)));
};
export const importToSettlement=(row:ImportedTransaction,rule:ImportRule):Settlement=>{
 if(!signMatches(rule,row.amountMinor))throw new Error("Import amount sign does not match rule");
 const minor=rule.kind==="cash_reversal"?-row.amountMinor:row.amountMinor;
 if(minor<0)throw new Error("Settlement amount must normalize to a positive magnitude");
 return{id:row.transactionId+":"+(row.fnsku??"none"),
  kind:rule.kind,marketplace:"amazon_us",postedAt:row.postedAt,amount:usd(minor),
  caseId:row.caseId,fnsku:row.fnsku,quantity:row.quantity,
  sourceId:row.fileChecksum+":"+row.sourceRow,
  reversesSettlementId:row.reversesTransactionId
   ?row.reversesTransactionId+":"+(row.fnsku??"none"):undefined};
};
