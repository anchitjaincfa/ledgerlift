import { describe,expect,it } from "vitest";
import { usd } from "../../lib/domain/money";
import { transitionDiscrepancy,transitionClaimLifecycle } from "../../lib/domain/transitions";
import type { ClaimCase,Discrepancy } from "../../lib/domain/types";
const eligibility={phase:"claimable" as const,claimableOn:"2026-10-10",
 deadline:"2026-10-23",policyVersion:"test"};
const candidate:Discrepancy={
 id:"d1",marketplace:"amazon_us",kind:"inbound",status:"candidate",fnsku:"F1",
 quantity:1,detectedAt:"2026-10-01T00:00:00Z",occurredAt:"2026-09-15T00:00:00Z",
 estimatedRecovery:usd(8000),history:[],
};
describe("discrepancy transitions",()=>{
 it("follows policy-guarded candidate to maturing to claimable to in_claim",()=>{
  const maturing=transitionDiscrepancy(candidate,
   {id:"e1",name:"start_maturity",occurredAt:"2026-10-01T00:00:00Z"});
  const claimable=transitionDiscrepancy(maturing,
   {id:"e2",name:"become_claimable",occurredAt:"2026-10-10T00:00:00Z"},
   {asOf:"2026-10-10",eligibility});
  const inClaim=transitionDiscrepancy(claimable,
   {id:"e3",name:"open_claim",occurredAt:"2026-10-11T00:00:00Z"},
   {claimId:"c1",asOf:"2026-10-11"});
  expect(inClaim.status).toBe("in_claim");expect(inClaim.claimId).toBe("c1");
 });
 it("rejects becoming claimable without live policy eligibility",()=>{
  const maturing={...candidate,status:"maturing" as const};
  expect(()=>transitionDiscrepancy(maturing,
   {id:"bad",name:"become_claimable",occurredAt:"2026-10-24T00:00:00Z"}))
   .toThrow(/policy/);
 });
 it("releases a pre-file withdrawn claim back to claimable",()=>{
  const discrepancy:Discrepancy={...candidate,status:"in_claim",claimId:"c1",
   deadline:"2026-10-23"};
  const claim:ClaimCase={id:"c1",discrepancyId:"d1",marketplace:"amazon_us",
   origin:"managed",status:"ready",fnsku:"F1",quantity:1,claimedAmount:usd(8000),history:[]};
  const result=transitionClaimLifecycle(claim,discrepancy,
   {id:"withdraw-1",name:"withdraw",occurredAt:"2026-10-12T00:00:00Z"});
  expect(result.discrepancy.status).toBe("claimable");
  expect(result.discrepancy.claimId).toBeUndefined();
 });
 it("conflicts when an event ID is replayed with a different claim ID",()=>{
  const claimable:Discrepancy={...candidate,status:"claimable",deadline:"2026-10-23"};
  const once=transitionDiscrepancy(claimable,
   {id:"open-1",name:"open_claim",occurredAt:"2026-10-11T00:00:00Z"},
   {claimId:"c1",asOf:"2026-10-11"});
  expect(()=>transitionDiscrepancy(once,
   {id:"open-1",name:"open_claim",occurredAt:"2026-10-11T00:00:00Z"},
   {claimId:"c2",asOf:"2026-10-11"})).toThrow(/conflict/);
 });
});
