import { describe,expect,it } from "vitest";
import { attributeSettlement } from "../../lib/domain/attribution";
import { assessManagedFee,emptyFeeState } from "../../lib/domain/fees";
import { usd } from "../../lib/domain/money";
import type { ClaimCase,Settlement } from "../../lib/domain/types";
const claim:ClaimCase={
  id:"claim-1",discrepancyId:"disc-1",marketplace:"amazon_us",status:"accepted",
  caseId:"CASE-80",fnsku:"FNSKU-80",quantity:1,claimedAmount:usd(8000),history:[],
};
const settlement=(id:string,kind:Settlement["kind"],minor:number):Settlement=>({
  id,kind,marketplace:"amazon_us",postedAt:"2026-10-13T00:00:00Z",amount:usd(minor),
  caseId:"CASE-80",fnsku:"FNSKU-80",quantity:1,sourceId:"payments.csv:"+id,
});
describe("managed recovery thin slice",()=>{
  it("charges $16 on $80 then credits $4 on a $20 reversal",()=>{
    let state=emptyFeeState("claim-1:FNSKU-80");
    const paid=settlement("s1","posted_cash",8000);
    const first=assessManagedFee(state,paid,attributeSettlement([claim],paid));
    expect(first.assessment.feeDelta.minor).toBe(1600);
    state=first.state;
    const reversed=settlement("s2","cash_reversal",2000);
    const second=assessManagedFee(state,reversed,attributeSettlement([claim],reversed));
    expect(second.assessment.feeDelta.minor).toBe(-400);
    expect(second.state.attributableNet.minor).toBe(6000);
    expect(second.state.assessedFee.minor).toBe(1200);
  });
  it("does not bill automatic reimbursements",()=>{
    const automatic=settlement("s3","automatic_reimbursement",8000);
    const result=assessManagedFee(emptyFeeState("item"),automatic,
      attributeSettlement([claim],automatic));
    expect(result.assessment.billable).toBe(false);
    expect(result.state.assessedFee.minor).toBe(0);
  });
});
