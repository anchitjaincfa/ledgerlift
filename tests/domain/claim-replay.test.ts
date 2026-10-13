import { describe,expect,it } from "vitest";
import { usd } from "../../lib/domain/money";
import { transitionClaim } from "../../lib/domain/transitions";
import type { ClaimCase } from "../../lib/domain/types";
describe("claim event replay",()=>{
 it("replays prepare and file after a later case ID without rewriting historical payload",()=>{
  const draft:ClaimCase={id:"c",discrepancyId:"d",marketplace:"amazon_us",
   origin:"managed",status:"draft",fnsku:"F",quantity:1,claimedAmount:usd(8000),history:[]};
  const prepare={id:"prepare",name:"prepare" as const,occurredAt:"2026-10-10T00:00:00Z"};
  const ready=transitionClaim(draft,prepare);
  const file={id:"file",name:"file" as const,occurredAt:"2026-10-11T00:00:00Z"};
  const filed=transitionClaim(ready,file);
  const accepted=transitionClaim(filed,
   {id:"accept",name:"accept",occurredAt:"2026-10-12T00:00:00Z"},{caseId:"CASE"});
  expect(transitionClaim(accepted,prepare)).toBe(accepted);
  expect(transitionClaim(accepted,file)).toBe(accepted);
 });
});
