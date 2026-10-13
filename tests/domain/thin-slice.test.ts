import { describe,expect,it } from "vitest";
import { attributeSettlement } from "../../lib/domain/attribution";
import { assessManagedFee,emptyFeeState } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import type { Attribution,ClaimCase,Settlement } from "../../lib/domain/types";
const claim:ClaimCase={
 id:"claim-1",discrepancyId:"disc-1",marketplace:"amazon_us",origin:"managed",
 status:"accepted",caseId:"CASE-80",fnsku:"FNSKU-80",quantity:2,
 claimedAmount:usd(8000),history:[],
};
const settlement=(
 id:string,kind:Settlement["kind"],minor:number,extra:Partial<Settlement>={},
):Settlement=>({
 id,kind,marketplace:"amazon_us",postedAt:"2026-10-13T00:00:00Z",amount:usd(minor),
 caseId:"CASE-80",fnsku:"FNSKU-80",quantity:1,sourceId:"payments.csv:"+id,...extra,
});
describe("managed recovery thin slice",()=>{
 it("charges $16 on $80 then credits $4 on a linked $20 reversal",()=>{
  let state=emptyFeeState("claim-1:FNSKU-80");
  const paid=settlement("s1","posted_cash",8000);
  const paidAttribution=attributeSettlement([claim],paid);
  const first=assessManagedFee(state,paid,paidAttribution);
  expect(first.assessment.feeDelta.minor).toBe(1600);state=first.state;
  const reversed=settlement("s2","cash_reversal",2000,{reversesSettlementId:"s1"});
  const reverseAttribution=attributeSettlement([claim],reversed,[paidAttribution]);
  const second=assessManagedFee(state,reversed,reverseAttribution);
  expect(reverseAttribution.method).toBe("linked_reversal");
  expect(second.assessment.feeDelta.minor).toBe(-400);
  expect(second.state.attributableNet.minor).toBe(6000);
  expect(second.state.assessedFee.minor).toBe(1200);
 });
 it("supports partial quantities under one case and item",()=>{
  const partial=settlement("part-1","posted_cash",4000);
  expect(attributeSettlement([claim],partial).method).toBe("case_item_partial_quantity");
 });
 it("does not bill automatic reimbursements or external claims",()=>{
  const automatic=settlement("s3","automatic_reimbursement",8000);
  expect(assessManagedFee(emptyFeeState("claim-1:FNSKU-80"),automatic,
   attributeSettlement([claim],automatic)).assessment.billable).toBe(false);
  const external={...claim,id:"external",origin:"external" as const};
  const paid=settlement("s4","posted_cash",8000);
  expect(attributeSettlement([external],paid).attributable).toBe(false);
 });
});
