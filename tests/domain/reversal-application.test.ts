import { describe,expect,it } from "vitest";
import { assessManagedFee,feeStateForClaim } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import type { Attribution,ClaimCase,Settlement } from "../../lib/domain/types";
const claim:ClaimCase={id:"c",discrepancyId:"d",marketplace:"amazon_us",
 origin:"managed",status:"accepted",caseId:"CASE",fnsku:"F",quantity:1,
 claimedAmount:usd(8000),history:[]};
const payment=(id:string,minor:number):Settlement=>({
 id,kind:"posted_cash",marketplace:"amazon_us",postedAt:"2026-10-13T00:00:00Z",
 amount:usd(minor),caseId:"CASE",fnsku:"F",quantity:1,sourceId:"file:"+id,
});
const reversal=(id:string,original:string,minor:number):Settlement=>({
 ...payment(id,minor),kind:"cash_reversal",reversesSettlementId:original,
});
const exact=(value:Settlement):Attribution=>({
 settlementId:value.id,claimId:"c",method:"exact_case_item_quantity",
 attributable:true,reason:"exact",
});
const linked=(value:Settlement):Attribution=>({
 settlementId:value.id,claimId:"c",method:"linked_reversal",attributable:true,
 reason:"linked",originSettlementId:value.reversesSettlementId,
});
const runDuplicateOrder=(reverseFirst:boolean)=>{
 let state=feeStateForClaim(claim);
 const a=payment("A",8000);state=assessManagedFee(state,a,exact(a)).state;
 const b=payment("B",2000);const rb=reversal("RB","B",2000);
 for(const item of reverseFirst?[rb,b]:[b,rb])
  state=assessManagedFee(state,item,item.kind==="cash_reversal"?linked(item):exact(item)).state;
 return state;
};
describe("reversal application",()=>{
 it("does not let an over-limit duplicate and its reversal change fees in either order",()=>{
  for(const state of [runDuplicateOrder(false),runDuplicateOrder(true)]){
   expect(state.attributableNet.minor).toBe(8000);
   expect(state.assessedFee.minor).toBe(1600);
   expect(state.processedSettlements.B.attributionApplied).toBe(false);
   expect(state.processedSettlements.RB.attributionApplied).toBe(false);
  }
 });
 it("ignores a reversal of an unattributed $120 original, then applies a legitimate $80",()=>{
  let state=feeStateForClaim(claim);
  const oversized=payment("oversized",12000);
  state=assessManagedFee(state,oversized,exact(oversized)).state;
  const undo=reversal("undo","oversized",12000);
  state=assessManagedFee(state,undo,linked(undo)).state;
  const legitimate=payment("legit",8000);
  state=assessManagedFee(state,legitimate,exact(legitimate)).state;
  expect(state.attributableNet.minor).toBe(8000);
  expect(state.assessedFee.minor).toBe(1600);
  expect(state.processedSettlements.undo.attributionApplied).toBe(false);
 });
 it("holds a reversal until its attributable original arrives, then settles it",()=>{
  let state=feeStateForClaim(claim);
  const undo=reversal("undo","original",2000);
  state=assessManagedFee(state,undo,linked(undo)).state;
  expect(state.processedSettlements.undo.attributionApplied).toBe(false);
  const original=payment("original",8000);
  state=assessManagedFee(state,original,exact(original)).state;
  expect(state.processedSettlements.undo.attributionApplied).toBe(true);
  expect(state.attributableNet.minor).toBe(6000);
  expect(state.assessedFee.minor).toBe(1200);
 });
});
