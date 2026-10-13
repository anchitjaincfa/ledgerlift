import { describe,expect,it } from "vitest";
import { evaluateAmazonUsEligibility } from "../../lib/policies/amazon-us";
describe("Amazon US policy boundaries",()=>{
 it("treats the deadline as inclusive and expires the next day",()=>{
  const input={kind:"fc_operations" as const,occurredAt:"2026-08-14"};
  expect(evaluateAmazonUsEligibility(input,"2026-10-13").phase).toBe("claimable");
  expect(evaluateAmazonUsEligibility(input,"2026-10-14").phase).toBe("expired");
 });
 it("gives Oct 9 inbound one claimable day at the transition cutoff",()=>{
  const result=evaluateAmazonUsEligibility({kind:"inbound",occurredAt:"2026-10-09"},"2026-10-13");
  expect(result.claimableOn).toBe("2026-10-23");
  expect(result.deadline).toBe("2026-10-23");
  expect(evaluateAmazonUsEligibility({kind:"inbound",occurredAt:"2026-10-09"},"2026-10-23").phase)
   .toBe("claimable");
 });
 it.each(["2026-10-10","2026-10-22"])(
  "explicitly expires inbound %s when cutoff precedes maturity",(occurredAt)=>{
   const result=evaluateAmazonUsEligibility({kind:"inbound",occurredAt},"2026-10-13");
   expect(result.phase).toBe("expired");
   expect(result.claimableOn>result.deadline).toBe(true);
   expect(result.reason).toMatch(/before maturity/);
   expect(result.daysRemaining).toBeGreaterThanOrEqual(0);
  });
 it("does not cap inbound events occurring on the cutoff",()=>{
  const result=evaluateAmazonUsEligibility({kind:"inbound",occurredAt:"2026-10-23"},"2026-10-23");
  expect(result.deadline).toBe("2026-11-22");
  expect(result.phase).toBe("maturing");
 });
 it("normalizes timestamp inputs to the Pacific policy date",()=>{
  const result=evaluateAmazonUsEligibility(
   {kind:"fc_operations",occurredAt:"2026-08-15T06:30:00.000Z"},
   "2026-10-14T06:30:00.000Z");
  expect(result.deadline).toBe("2026-10-13");
  expect(result.phase).toBe("claimable");
 });
 it("uses 45 to 105 days for returns and marks removals for reverification",()=>{
  const returned=evaluateAmazonUsEligibility(
   {kind:"customer_return",occurredAt:"2026-08-29"},"2026-10-13");
  expect(returned.claimableOn).toBe("2026-10-13");
  expect(returned.deadline).toBe("2026-12-12");
  expect(evaluateAmazonUsEligibility(
   {kind:"removal_lost",occurredAt:"2026-10-01"},"2026-10-13").reverify).toBe(true);
 });
});
