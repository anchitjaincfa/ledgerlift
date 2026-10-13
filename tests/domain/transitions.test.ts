import { describe,expect,it } from "vitest";
import { usd } from "../../lib/domain/money";
import { transitionDiscrepancy } from "../../lib/domain/transitions";
import type { Discrepancy } from "../../lib/domain/types";
const candidate:Discrepancy={
  id:"d1",marketplace:"amazon_us",kind:"inbound",status:"candidate",fnsku:"F1",
  quantity:1,detectedAt:"2026-10-01T00:00:00Z",occurredAt:"2026-09-15T00:00:00Z",
  estimatedRecovery:usd(8000),history:[],
};
describe("discrepancy transitions",()=>{
  it("follows candidate to maturing to claimable to in_claim",()=>{
    const maturing=transitionDiscrepancy(candidate,
      {id:"e1",name:"start_maturity",occurredAt:"2026-10-01T00:00:00Z"});
    const claimable=transitionDiscrepancy(maturing,
      {id:"e2",name:"become_claimable",occurredAt:"2026-10-10T00:00:00Z"});
    const inClaim=transitionDiscrepancy(claimable,
      {id:"e3",name:"open_claim",occurredAt:"2026-10-11T00:00:00Z"},{claimId:"c1"});
    expect(inClaim.status).toBe("in_claim");
    expect(inClaim.claimId).toBe("c1");
  });
  it("rejects illegal transitions",()=>expect(()=>transitionDiscrepancy(candidate,
    {id:"bad",name:"open_claim",occurredAt:"2026-10-01T00:00:00Z"},{claimId:"c1"}))
    .toThrow(/Cannot/));
});
