import { describe,expect,it } from "vitest";
import { assessManagedFee,emptyFeeState } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import type { Attribution,Settlement } from "../../lib/domain/types";
const make=(id:string,kind:Settlement["kind"],minor:number):Settlement=>({
 id,kind,marketplace:"amazon_us",postedAt:"2026-10-13T00:00:00Z",amount:usd(minor),
 caseId:"C",fnsku:"F",quantity:1,sourceId:"row:"+id,
 reversesSettlementId:kind==="cash_reversal"?"payment":undefined,
});
const attribution=(id:string):Attribution=>({
 settlementId:id,claimId:"c1",method:id==="reverse"?"linked_reversal":"exact_case_item_quantity",
 attributable:true,reason:"test",
});
describe("fee ordering and cumulative rounding",()=>{
 it("is order-independent when a reversal arrives before its payment",()=>{
  const reversal=make("reverse","cash_reversal",2000);
  const first=assessManagedFee(emptyFeeState("c1:F"),reversal,attribution("reverse"));
  expect(first.state.attributableNet.minor).toBe(0);
  expect(first.state.processedSettlements.reverse.attributionApplied).toBe(false);
  expect(first.state.assessedFee.minor).toBe(0);
  const payment=make("payment","posted_cash",8000);
  const second=assessManagedFee(first.state,payment,attribution("payment"));
  expect(second.state.attributableNet.minor).toBe(6000);
  expect(second.state.assessedFee.minor).toBe(1200);
 });
 it("rounds on the cumulative item balance",()=>{
  let state=emptyFeeState("c1:F");
  for(const id of ["a","b","c"]){
   const payment=make(id,"posted_cash",33);
   state=assessManagedFee(state,payment,attribution(id)).state;
  }
  expect(state.attributableNet.minor).toBe(99);
  expect(state.assessedFee.minor).toBe(20);
 });
});
