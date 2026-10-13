import { describe,expect,it } from "vitest";
import { attributeSettlement } from "../../lib/domain/attribution";
import { assessManagedFee,feeStateForClaim } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import { transitionDiscrepancy } from "../../lib/domain/transitions";
import type { ClaimCase,Discrepancy,Settlement } from "../../lib/domain/types";
const claim:ClaimCase={id:"c1",discrepancyId:"d1",marketplace:"amazon_us",
 origin:"managed",status:"accepted",caseId:"CASE",fnsku:"F",quantity:2,
 claimedAmount:usd(8000),history:[]};
const make=(id:string,kind:Settlement["kind"],minor:number):Settlement=>({
 id,kind,marketplace:"amazon_us",postedAt:"2026-10-13T00:00:00Z",
 amount:usd(minor),caseId:"CASE",fnsku:"F",quantity:1,sourceId:"file:a",
 reversesSettlementId:kind==="cash_reversal"?"pay":undefined,
});
describe("review regressions",()=>{
 it("keeps the Oct 23 Pacific evening open",()=>{
  const discrepancy:Discrepancy={id:"d1",marketplace:"amazon_us",kind:"inbound",
   status:"claimable",fnsku:"F",quantity:1,detectedAt:"2026-10-01T00:00:00Z",
   occurredAt:"2026-10-01T00:00:00Z",estimatedRecovery:usd(100),history:[],
   deadline:"2026-10-23"};
  expect(transitionDiscrepancy(discrepancy,
   {id:"open",name:"open_claim",occurredAt:"2026-10-24T02:00:00Z"},
   {claimId:"c1",asOf:"2026-10-24T02:00:00Z"}).status).toBe("in_claim");
 });
 it("attributes a linked reversal before its original arrives",()=>{
  const reversal=make("rev","cash_reversal",2000);
  const reverseAttribution=attributeSettlement([claim],reversal,[]);
  expect(reverseAttribution.attributable).toBe(true);
  let state=feeStateForClaim(claim);
  state=assessManagedFee(state,reversal,reverseAttribution).state;
  const payment=make("pay","posted_cash",8000);
  state=assessManagedFee(state,payment,attributeSettlement([claim],payment)).state;
  expect(state.attributableNet.minor).toBe(6000);
  expect(state.assessedFee.minor).toBe(1200);
 });
 it("deduplicates the same settlement from an overlapping report export",()=>{
  const payment=make("pay","posted_cash",4000);
  const attribution=attributeSettlement([claim],payment);
  const once=assessManagedFee(feeStateForClaim(claim),payment,attribution);
  const replay=assessManagedFee(once.state,{...payment,sourceId:"file:b"},attribution);
  expect(replay.state).toBe(once.state);
 });
 it("flags cumulative quantity or amount beyond the claim limit",()=>{
  let state=feeStateForClaim(claim);
  const first=make("one","posted_cash",4000);
  state=assessManagedFee(state,first,attributeSettlement([claim],first)).state;
  const second=make("two","posted_cash",4000);
  state=assessManagedFee(state,second,attributeSettlement([claim],second)).state;
  const excess=make("three","posted_cash",1000);
  const result=assessManagedFee(state,excess,attributeSettlement([claim],excess));
  expect(result.assessment.attributable).toBe(false);
  expect(result.assessment.reason).toMatch(/claim limit/);
 });
});
