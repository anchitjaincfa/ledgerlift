import { describe,expect,it } from "vitest";
import { classifyImport,importToSettlement } from "../../lib/imports/rules";
import type { ImportedTransaction } from "../../lib/imports/types";
const row=(overrides:Partial<ImportedTransaction>):ImportedTransaction=>({
 sourceFile:"payments.csv",fileChecksum:"sha256:test",sourceRow:2,
 transactionId:"tx-1",report:"payments",transactionType:"Claim reimbursement",
 postedAt:"2026-10-13T00:00:00.000Z",amountMinor:8000,caseId:"C",fnsku:"F",
 quantity:1,raw:{},...overrides,
});
describe("import classification",()=>{
 it("classifies reversal reimbursement before recovery without losing sign",()=>{
  const value=row({transactionType:"REVERSAL_REIMBURSEMENT",amountMinor:-2000,
   reversesTransactionId:"tx-original"});
  const rule=classifyImport(value);
  expect(rule?.kind).toBe("cash_reversal");
  const settlement=importToSettlement(value,rule!);
  expect(settlement.amount.minor).toBe(2000);
  expect(settlement.reversesSettlementId).toBe("tx-original:F");
 });
 it("quarantines a negative recovery row",()=>{
  expect(classifyImport(row({amountMinor:-8000}))).toBeUndefined();
 });
 it("uses transaction and item as settlement identity",()=>{
  const value=row({});
  const rule=classifyImport(value);
  expect(importToSettlement(value,rule!).id).toBe("tx-1:F");
 });
});
