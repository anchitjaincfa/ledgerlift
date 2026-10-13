import { describe,expect,it } from "vitest";
import { assessManagedFee,feeStateForClaim } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import type { Attribution,ClaimCase,Settlement } from "../../lib/domain/types";
const claim:ClaimCase={id:"c",discrepancyId:"d",marketplace:"amazon_us",
 origin:"managed",status:"accepted",caseId:"CASE",fnsku:"F",quantity:1,
 claimedAmount:usd(8000),history:[]};
const payment=(id:string):Settlement=>({id,kind:"posted_cash",marketplace:"amazon_us",
 postedAt:"2026-10-13T00:00:00Z",amount:usd(4000),caseId:"CASE",fnsku:"F",
 quantity:1,sourceId:"file:"+id});
const attribution=(id:string):Attribution=>({settlementId:id,claimId:"c",
 method:"exact_case_item_quantity",attributable:true,reason:"exact"});
describe("immutable fee assessments",()=>{
 it("preserves the original first-settlement fee assessment after later reconciliation",()=>{
  const s1=payment("s1");const s2=payment("s2");
  const first=assessManagedFee(feeStateForClaim(claim),s1,attribution("s1"));
  expect(first.assessment.feeDelta.minor).toBe(800);
  expect(first.assessment.billable).toBe(true);
  const second=assessManagedFee(first.state,s2,attribution("s2"));
  expect(second.assessment.feeDelta.minor).toBe(800);
  const replay=assessManagedFee(second.state,s1,attribution("s1"));
  expect(replay.state).toBe(second.state);
  expect(replay.assessment).toBe(first.assessment);
  expect(replay.assessment.feeDelta.minor).toBe(800);
  expect(replay.assessment.billable).toBe(true);
 });
});
