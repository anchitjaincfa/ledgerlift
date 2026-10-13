import { describe,expect,it } from "vitest";
import { evaluateAmazonUsEligibility } from "../../lib/policies/amazon-us";
describe("Amazon US policy boundaries",()=>{
  it("treats the deadline as inclusive and expires the next day",()=>{
    const input={kind:"fc_operations" as const,occurredAt:"2026-08-14"};
    expect(evaluateAmazonUsEligibility(input,"2026-10-13").phase).toBe("claimable");
    expect(evaluateAmazonUsEligibility(input,"2026-10-14").phase).toBe("expired");
  });
  it("applies the Oct 23 transition cutoff to old inbound findings",()=>{
    const result=evaluateAmazonUsEligibility(
      {kind:"inbound",occurredAt:"2026-10-01"},"2026-10-13");
    expect(result.claimableOn).toBe("2026-10-15");
    expect(result.deadline).toBe("2026-10-23");
    expect(result.reason).toMatch(/cutoff/);
  });
  it("uses 45 to 105 days for returns and marks removal lost for reverification",()=>{
    const returned=evaluateAmazonUsEligibility(
      {kind:"customer_return",occurredAt:"2026-08-29"},"2026-10-13");
    expect(returned.claimableOn).toBe("2026-10-13");
    expect(returned.deadline).toBe("2026-12-12");
    const removal=evaluateAmazonUsEligibility(
      {kind:"removal_lost",occurredAt:"2026-10-01"},"2026-10-13");
    expect(removal.reverify).toBe(true);
  });
});
