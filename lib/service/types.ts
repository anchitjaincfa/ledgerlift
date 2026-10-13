import type { Money } from "@/lib/domain/money";

export type DemoView = "dashboard" | "findings" | "claims" | "recoveries" | "billing" | "imports" | "operator" | "settings";
export type ScenarioId = "happy_path" | "external_case" | "disputes_reversals" | "data_gaps" | "empty" | "oct_23_cliff";
export type MetricKey = "recoverable" | "active_claims" | "recovered" | "attention";
export type Metric = { key: MetricKey; label: string; value: Money; delta: string; tone?: "default" | "good" | "warn" };
export type Finding = {
  id: string;
  type: string;
  marketplace: string;
  status: string;
  amount: Money;
  deadline: string;
  sku: string;
  confidence: number;
  reason: string;
  eligible: boolean;
  evidence: string[];
};
export type Claim = {
  id: string;
  findingId: string;
  caseId: string;
  status: string;
  settlement: string;
  amount: Money;
  items: number;
  deadline: string;
  assignee: string;
  channel: string;
  nonBillable: boolean;
  active: boolean;
};
export type Activity = { id: string; title: string; detail: string; at: string; actor: string };
export type Recovery = {
  id: string;
  claimId: string;
  findingId: string;
  caseId: string;
  status: "Recovered" | "Partially reversed" | "External · nonbillable";
  approved: Money;
  reversed: Money;
  billableBase: Money;
  fee: Money;
  feeCredit: Money;
  netFee: Money;
  netProceeds: Money;
  settlementId: string;
  invoiceId?: string;
  settledAt: string;
  reversalId?: string;
  reversedAt?: string;
  billable: boolean;
};
export type BillingSummary = {
  invoiceId: string;
  status: "Draft" | "No billable activity";
  recovered: Money;
  rateLabel: string;
  grossFee: Money;
  credit: Money;
  total: Money;
  lineItems: Array<{ id: string; label: string; amount: Money; kind: "fee" | "credit" }>;
};
export type ImportRecord = { id: string; name: string; status: "Completed" | "Failed"; importedAt: string; rows: number; size: string; detail: string };
export type ImportSource = {
  id: string;
  marketplace: string;
  mode: "Import only";
  lastSuccessfulAt: string;
  rowsProcessed: number;
  coveredDays: string[];
  missingDays: string[];
  records: ImportRecord[];
};
export type OperatorTask = {
  id: string;
  referenceId: string;
  column: "Evidence review" | "Ready to file" | "Awaiting response";
  title: string;
  detail: string;
  status: string;
  amount: Money;
  deadline: string;
  sla: string;
};
export type DeadlineSummary = { atRiskCount: number; onTrackCount: number; amountAtRisk: Money; nextDeadline?: string; daysRemaining?: number };
export type CoverageGap = { days: number; start: string; end: string; excludedAmount: Money } | null;
export type RecoveryPoint = { month: string; amount: Money; height: number };
export type Connection = { id: string; marketplace: string; detail: string; capabilities: Array<"Operational" | "Import only" | "Demo data" | "Beta waitlist" | "Planned"> };
export type DashboardQuery = {
  scenario: ScenarioId;
  metrics: Metric[];
  findings: Finding[];
  claims: Claim[];
  activities: Activity[];
  recoveries: Recovery[];
  billing: BillingSummary | null;
  imports: ImportSource[];
  operatorTasks: OperatorTask[];
  deadline: DeadlineSummary;
  coverageGap: CoverageGap;
  recoverySeries: RecoveryPoint[];
  connections: Connection[];
};
export interface LedgerLiftService {
  getDashboard(scenario: ScenarioId): Promise<DashboardQuery>;
  reset(scenario: ScenarioId): Promise<DashboardQuery>;
}
