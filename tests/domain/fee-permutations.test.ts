import { describe,expect,it } from "vitest";
import { assessManagedFee,feeStateForClaim } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import type { Attribution,ClaimCase,Settlement } from "../../lib/domain/types";
const claim:ClaimCase={id:"c",discrepancyId:"d",marketplace:"amazon_us",
 origin:"managed",status:"accepted",caseId:"CASE",fnsku:"F",quantity:1,
 claimedAmount:usd(8000),history:[]};
const pay=(id:string,minor:number):Settlement=>({
 id,kind:"posted_cash",marketplace:"amazon_us",postedAt:"2026-10-13T00:00:00Z",
 amount:usd(minor),caseId:"CASE",fnsku:"F",quantity:1,sourceId:"file:"+id,
});
const reverse=(id:string,original:string,minor:number):Settlement=>({
 ...pay(id,minor),kind:"cash_reversal",reversesSettlementId:original,
});
const attribution=(entry:Settlement):Attribution=>({
 settlementId:entry.id,claimId:"c",
 method:entry.kind==="cash_reversal"?"linked_reversal":"exact_case_item_quantity",
 attributable:true,reason:"test",originSettlementId:entry.reversesSettlementId,
});
const run=(events:readonly Settlement[])=>{
 let state=feeStateForClaim(claim);
 for(const event of events)state=assessManagedFee(state,event,attribution(event)).state;
 return state;
};
describe("deterministic fee allocation",()=>{
 it.each([
  [pay("duplicate",2000),pay("legitimate",8000)],
  [pay("legitimate",8000),pay("duplicate",2000)],
 ])("selects the legitimate $80 payment in every arrival order",(...events)=>{
  const state=run(events);
  expect(state.attributableNet.minor).toBe(8000);
  expect(state.assessedFee.minor).toBe(1600);
  expect(state.processedSettlements.legitimate.attributionApplied).toBe(true);
  expect(state.processedSettlements.duplicate.attributionApplied).toBe(false);
 });
 it("reconsiders a held payment when a selected original is reversed",()=>{
  const original=pay("original",8000);const held=pay("held",2000);
  const undo=reverse("undo","original",2000);
  const state=run([original,held,undo]);
  expect(state.attributableNet.minor).toBe(8000);
  expect(state.assessedFee.minor).toBe(1600);
  expect(state.processedSettlements.held.attributionApplied).toBe(true);
  expect(state.processedSettlements.undo.attributionApplied).toBe(true);
 });
});
