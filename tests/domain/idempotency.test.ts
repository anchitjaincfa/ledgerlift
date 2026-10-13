import { describe,expect,it } from "vitest";
import { assessManagedFee,emptyFeeState } from "../../lib/domain/fees";
import { feeEntry,postJournalEntry } from "../../lib/domain/journal";
import { usd } from "../../lib/domain/money";
import type { Attribution,Settlement } from "../../lib/domain/types";
const settlement:Settlement={id:"s1",kind:"posted_cash",marketplace:"amazon_us",
 postedAt:"2026-10-13T00:00:00Z",amount:usd(8000),caseId:"C",fnsku:"F",
 quantity:1,sourceId:"row:1"};
const exact:Attribution={settlementId:"s1",claimId:"c1",
 method:"exact_case_item_quantity",attributable:true,reason:"exact"};
const noMatch:Attribution={settlementId:"s1",method:"unattributed",
 attributable:false,reason:"waiting for identity"};
describe("idempotency",()=>{
 it("returns the prior assessment when the same attributable settlement replays",()=>{
  const once=assessManagedFee(emptyFeeState("c1:F"),settlement,exact);
  const twice=assessManagedFee(once.state,settlement,exact);
  expect(twice.state).toBe(once.state);
  expect(twice.assessment).toBe(once.assessment);
 });
 it("conflicts when a processed settlement payload changes",()=>{
  const once=assessManagedFee(emptyFeeState("c1:F"),settlement,exact);
  expect(()=>assessManagedFee(once.state,{...settlement,amount:usd(7000)},exact))
   .toThrow(/conflict/);
 });
 it("permits later attribution of a previously nonbillable settlement",()=>{
  const waiting=assessManagedFee(emptyFeeState("c1:F"),settlement,noMatch);
  expect(waiting.assessment.feeDelta.minor).toBe(0);
  const attributed=assessManagedFee(waiting.state,settlement,exact);
  expect(attributed.assessment.feeDelta.minor).toBe(1600);
 });
 it("posts an identical journal event once and rejects changed payloads",()=>{
  const entry=feeEntry("j1","event-1","2026-10-13T00:00:00Z",usd(1600));
  const once=postJournalEntry({entries:[]},entry);
  expect(postJournalEntry(once,entry)).toBe(once);
  const changed=feeEntry("j2","event-1","2026-10-13T00:00:00Z",usd(1400));
  expect(()=>postJournalEntry(once,changed)).toThrow(/conflict/);
 });
});
