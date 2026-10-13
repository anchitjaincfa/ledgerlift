export type ImportReport = "payments" | "reimbursements" | "inventory";
export type ImportIssue = Readonly<{
  row: number; field?: string; message: string; severity: "error" | "warning";
}>;
export type ImportedTransaction = Readonly<{
  sourceFile: string; sourceRow: number; transactionId: string;
  report: ImportReport; transactionType: string; postedAt: string;
  amountMinor: number; caseId?: string; fnsku?: string; quantity?: number;
  raw: Readonly<Record<string, string>>;
}>;
export type ImportResult = Readonly<{
  rows: readonly ImportedTransaction[];
  issues: readonly ImportIssue[];
}>;
