import { usd } from "../domain/money";
import type { Settlement, SettlementKind } from "../domain/types";
import type { ImportedTransaction } from "./types";
export type ImportRule = Readonly<{
  id: string; report: ImportedTransaction["report"];
  typeIncludes: readonly string[]; kind: SettlementKind;
  requireCaseId?: boolean; requireItemIdentity?: boolean;
}>;
export const AMAZON_IMPORT_RULES: readonly ImportRule[] = [
  { id:"payment-recovery",report:"payments",typeIncludes:["reimbursement","claim"],
    kind:"posted_cash",requireCaseId:true,requireItemIdentity:true },
  { id:"payment-reversal",report:"payments",typeIncludes:["reversal"],
    kind:"cash_reversal",requireCaseId:true,requireItemIdentity:true },
  { id:"automatic-reimbursement",report:"reimbursements",typeIncludes:["reimbursement"],
    kind:"automatic_reimbursement",requireItemIdentity:true },
  { id:"inventory-reinstatement",report:"inventory",typeIncludes:["reinstatement","found"],
    kind:"inventory_reinstatement",requireItemIdentity:true },
];
export const classifyImport = (
  row: ImportedTransaction, rules: readonly ImportRule[]=AMAZON_IMPORT_RULES,
): ImportRule | undefined => {
  const type=row.transactionType.toLowerCase();
  return rules.find((rule)=>rule.report===row.report &&
    rule.typeIncludes.some((needle)=>type.includes(needle)) &&
    (!rule.requireCaseId || Boolean(row.caseId)) &&
    (!rule.requireItemIdentity || Boolean(row.fnsku && row.quantity)));
};
export const importToSettlement = (
  row: ImportedTransaction, rule: ImportRule,
): Settlement => ({
  id:row.transactionId,kind:rule.kind,marketplace:"amazon_us",
  postedAt:row.postedAt,amount:usd(Math.abs(row.amountMinor)),
  caseId:row.caseId,fnsku:row.fnsku,quantity:row.quantity,
  sourceId:row.sourceFile+":"+row.sourceRow,
});
