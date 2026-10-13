import { describe,expect,it } from "vitest";
import { parseMarketplaceCsv } from "../../lib/imports/parser";
describe("marketplace CSV parser",()=>{
  it("parses quoted values and reports invalid rows without dropping good rows",()=>{
    const csv=[
      "transaction-id,transaction-type,posted-date,amount,case-id,fnsku,quantity",
      't1,"Claim, reimbursement",2026-10-13,$80.00,C1,F1,1',
      "t2,reimbursement,nope,abc,,,0",
    ].join("\n");
    const result=parseMarketplaceCsv(csv,{sourceFile:"payments.csv",report:"payments"});
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].amountMinor).toBe(8000);
    expect(result.rows[0].transactionType).toBe("Claim, reimbursement");
    expect(result.issues.map((issue)=>issue.field)).toEqual(
      expect.arrayContaining(["postedAt","amount","quantity"]));
  });
});
