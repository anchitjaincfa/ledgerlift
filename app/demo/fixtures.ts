import { usd } from "../../lib/domain/money";
import type {
  Activity,
  BillingSummary,
  Claim,
  Connection,
  DashboardQuery,
  DemoView,
  Finding,
  ImportSource,
  OperatorTask,
  Recovery,
  RecoveryPoint,
  ScenarioId,
} from "../../lib/service/types";

export const DEMO_TODAY = "2026-10-13";
export const DEMO_TIME_ZONE = "America/Los_Angeles";
const DEADLINE_WINDOW_END = "2026-10-23";

export const scenarios: ReadonlyArray<{ id: ScenarioId; label: string; note: string }> = [
  { id: "happy_path", label: "Healthy account", note: "Connected data and active recoveries" },
  { id: "external_case", label: "External case", note: "A settled, nonbillable case filed outside LedgerLift" },
  { id: "disputes_reversals", label: "Disputes & reversals", note: "A recovery includes a later reversal" },
  { id: "data_gaps", label: "Data gaps", note: "Settlement evidence is incomplete" },
  { id: "empty", label: "New workspace", note: "No marketplace data imported yet" },
  { id: "oct_23_cliff", label: "Oct 23 deadline cliff", note: "Six findings expire within ten days" },
];

export const navigation: ReadonlyArray<{ view: DemoView; label: string; glyph: string }> = [
  { view: "dashboard", label: "Overview", glyph: "⌂" }, { view: "findings", label: "Findings", glyph: "◇" },
  { view: "claims", label: "Claims", glyph: "◫" }, { view: "recoveries", label: "Recoveries", glyph: "↗" },
  { view: "billing", label: "Billing", glyph: "$" }, { view: "imports", label: "Data imports", glyph: "↓" },
  { view: "operator", label: "Operator queue", glyph: "◎" }, { view: "settings", label: "Settings", glyph: "⚙" },
];

const finding = (value: Omit<Finding, "eligible" | "evidence"> & Partial<Pick<Finding, "eligible" | "evidence">>): Finding => ({ eligible: true, evidence: ["Shipment manifest", "Carrier delivery proof", "Receiving discrepancy", "Reimbursement ledger"], ...value });
const F1048 = finding({ id: "F-1048", type: "Inbound shortage", marketplace: "Amazon US", status: "Ready to file", amount: usd(184520), deadline: "2026-10-23", sku: "NEST-CHAR-04", confidence: 97, reason: "18 units received short against carrier proof" });
const F1047 = finding({ id: "F-1047", type: "Customer return", marketplace: "Amazon US", status: "Evidence needed", amount: usd(68240), deadline: "2026-11-04", sku: "ARC-LAMP-BRS", confidence: 83, reason: "Refund issued; returned unit not received", evidence: ["Customer refund", "Return authorization", "Inventory ledger"] });
const F1042 = finding({ id: "F-1042", type: "Fee overcharge", marketplace: "Amazon US", status: "Monitoring", amount: usd(49360), deadline: "2026-12-18", sku: "LINEN-DUV-QN", confidence: 91, reason: "Dimensional weight differs from catalog history", evidence: ["Fee detail", "Catalog dimensions", "Shipment history"] });
const BASE_FINDINGS = [F1048, F1047, F1042];
const CLIFF_FINDINGS: Finding[] = [
  ...BASE_FINDINGS,
  finding({ id: "F-1038", type: "Lost removal", marketplace: "Amazon US", status: "Ready to file", amount: usd(72400), deadline: "2026-10-18", sku: "OAK-TRAY-M", confidence: 94, reason: "Removal order shows no carrier delivery" }),
  finding({ id: "F-1036", type: "Inbound shortage", marketplace: "Amazon US", status: "Evidence needed", amount: usd(118900), deadline: "2026-10-20", sku: "WOOL-THROW-SG", confidence: 88, reason: "Receiving discrepancy needs BOL page two" }),
  finding({ id: "F-1032", type: "Return mismatch", marketplace: "Amazon US", status: "Ready to file", amount: usd(55800), deadline: "2026-10-22", sku: "STONE-BOWL-2", confidence: 96, reason: "Returned ASIN does not match refunded item" }),
  finding({ id: "F-1029", type: "Warehouse loss", marketplace: "Amazon US", status: "Ready to file", amount: usd(69600), deadline: "2026-10-23", sku: "RATTAN-BSK-L", confidence: 92, reason: "Inventory adjustment has no reimbursement event" }),
  finding({ id: "F-1027", type: "Carrier loss", marketplace: "Amazon US", status: "Ready to file", amount: usd(64320), deadline: "2026-10-19", sku: "MARBLE-BOOK-2", confidence: 95, reason: "Carrier scan stopped before fulfillment-center receipt" }),
];

const CL882: Claim = { id: "CL-882", findingId: "F-1048", caseId: "16643192811", status: "Marketplace review", settlement: "Pending", amount: usd(184520), items: 18, deadline: "2026-10-23", assignee: "LedgerLift ops", channel: "Amazon US", nonBillable: false, active: true };
const CL877: Claim = { id: "CL-877", findingId: "F-1044", caseId: "16621840091", status: "Approved", settlement: "Expected Oct 16", amount: usd(91200), items: 7, deadline: "2026-11-01", assignee: "Maya Chen", channel: "Amazon US", nonBillable: false, active: true };
const CL851: Claim = { id: "CL-851", findingId: "F-1014", caseId: "16597318427", status: "Recovered", settlement: "Paid Sep 30", amount: usd(264300), items: 23, deadline: "2026-09-12", assignee: "LedgerLift ops", channel: "Amazon US", nonBillable: false, active: false };
const CL869: Claim = { id: "CL-869", findingId: "F-1009", caseId: "EXT-99104", status: "Externally filed", settlement: "Matched Oct 8", amount: usd(48600), items: 4, deadline: "2026-10-29", assignee: "Northstar team", channel: "Amazon US", nonBillable: true, active: false };

const REC294: Recovery = { id: "REC-294", claimId: "CL-851", findingId: "F-1014", caseId: "16597318427", status: "Recovered", approved: usd(264300), reversed: usd(0), billableBase: usd(264300), fee: usd(52860), feeCredit: usd(0), netFee: usd(52860), netProceeds: usd(211440), settlementId: "21450001782", invoiceId: "INV-1092", settledAt: "2026-09-30T09:42:00-07:00", billable: true };
const REC294_REVERSED: Recovery = { ...REC294, status: "Partially reversed", reversed: usd(48600), billableBase: usd(215700), feeCredit: usd(9720), netFee: usd(43140), netProceeds: usd(172560), reversalId: "REV-044", reversedAt: "2026-10-09T11:14:00-07:00" };
const REC287_EXTERNAL: Recovery = { id: "REC-287", claimId: "CL-869", findingId: "F-1009", caseId: "EXT-99104", status: "External · nonbillable", approved: usd(48600), reversed: usd(0), billableBase: usd(0), fee: usd(0), feeCredit: usd(0), netFee: usd(0), netProceeds: usd(48600), settlementId: "21449970114", settledAt: "2026-10-08T14:16:00-07:00", billable: false };
const BILLING: BillingSummary = { invoiceId: "INV-1092", status: "Draft", recovered: usd(264300), rateLabel: "20%", grossFee: usd(52860), credit: usd(0), total: usd(52860), lineItems: [{ id: "LINE-294", label: "REC-294 · Inbound shortage", amount: usd(52860), kind: "fee" }] };
const BILLING_REVERSED: BillingSummary = { ...BILLING, credit: usd(9720), total: usd(43140), lineItems: [...BILLING.lineItems, { id: "CREDIT-044", label: "REV-044 · Partial reversal credit", amount: usd(9720), kind: "credit" }] };
const BILLING_EXTERNAL: BillingSummary = { invoiceId: "No invoice", status: "No billable activity", recovered: usd(48600), rateLabel: "Nonbillable", grossFee: usd(0), credit: usd(0), total: usd(0), lineItems: [] };

const dayRange = (prefix: string, count: number) => Array.from({ length: count }, (_, index) => `${prefix}-${String(index + 1).padStart(2, "0")}`);
const IMPORT_HEALTHY: ImportSource = { id: "AMZ-US", marketplace: "Amazon US", mode: "Import only", lastSuccessfulAt: "2026-10-12T05:32:00-07:00", rowsProcessed: 18402, coveredDays: [...dayRange("2026-08", 31), ...dayRange("2026-09", 30), ...dayRange("2026-10", 12)], missingDays: [], records: [{ id: "IMP-501", name: "Amazon_Settlement_21450001782.csv", status: "Completed", importedAt: "2026-10-12T05:32:00-07:00", rows: 1284, size: "2.8 MB", detail: "All rows accepted" }] };
const IMPORT_GAP: ImportSource = { id: "AMZ-US", marketplace: "Amazon US", mode: "Import only", lastSuccessfulAt: "2026-09-28T05:31:00-07:00", rowsProcessed: 17118, coveredDays: [...dayRange("2026-08", 31), ...dayRange("2026-09", 28)], missingDays: [...[29, 30].map((day) => `2026-09-${day}`), ...dayRange("2026-10", 12)], records: [{ id: "IMP-498", name: "Amazon_Settlement_21449911002.csv", status: "Completed", importedAt: "2026-09-28T05:31:00-07:00", rows: 1102, size: "2.4 MB", detail: "All rows accepted" }, { id: "IMP-501", name: "Amazon_Settlement_21450001782.csv", status: "Failed", importedAt: "2026-10-12T05:32:00-07:00", rows: 0, size: "2.8 MB", detail: "Date column could not be parsed" }] };
const CONNECTIONS: Connection[] = [
  { id: "AMZ-US", marketplace: "Amazon US", detail: "Settlement file imports", capabilities: ["Operational", "Import only"] },
  { id: "WMT", marketplace: "Walmart", detail: "Sample workspace data", capabilities: ["Demo data"] },
  { id: "TTS", marketplace: "TikTok Shop", detail: "Automated connection", capabilities: ["Planned"] },
];
const series = (september: number, october: number): RecoveryPoint[] => [
  { month: "May", amount: usd(0), height: 0 }, { month: "Jun", amount: usd(0), height: 0 }, { month: "Jul", amount: usd(0), height: 0 },
  { month: "Aug", amount: usd(0), height: 0 }, { month: "Sep", amount: usd(september), height: september ? 84 : 0 }, { month: "Oct", amount: usd(october), height: october ? 38 : 0 },
];
const ACTIVITIES: Activity[] = [
  { id: "A-1", title: "Settlement matched", detail: "$2,643.00 linked to REC-294 and case 16597318427", at: "2026-09-30T09:42:00-07:00", actor: "Reconciliation engine" },
  { id: "A-2", title: "Evidence packet completed", detail: "Four evidence files attached to CL-882", at: "2026-10-13T08:18:00-07:00", actor: "LedgerLift ops" },
  { id: "A-3", title: "Finding moved to review", detail: "F-1047 needs return authorization detail", at: "2026-10-12T16:04:00-07:00", actor: "Detection engine" },
  { id: "A-4", title: "Import completed", detail: "IMP-501 accepted 1,284 rows", at: "2026-10-12T05:32:00-07:00", actor: "Scheduled import" },
];
const task = (value: OperatorTask): OperatorTask => value;
const BASE_TASKS: OperatorTask[] = [
  task({ id: "OP-201", referenceId: "F-1047", column: "Evidence review", title: "Return proof needed", detail: F1047.reason, status: "Evidence needed", amount: usd(68240), deadline: "2026-11-04", sla: "4 hours" }),
  task({ id: "OP-202", referenceId: "F-1048", column: "Ready to file", title: "Packet quality checked", detail: "Four source documents validated against the draft claim.", status: "Ready to file", amount: usd(184520), deadline: "2026-10-23", sla: "18 minutes" }),
  task({ id: "OP-203", referenceId: "CL-877", column: "Awaiting response", title: "Approval pending settlement", detail: "Amazon approved the case; settlement match is still pending.", status: "Approved", amount: usd(91200), deadline: "2026-11-01", sla: "3 days" }),
];
const CLIFF_TASKS = CLIFF_FINDINGS.filter((item) => item.deadline >= DEMO_TODAY && item.deadline <= DEADLINE_WINDOW_END).map((item, index) => task({ id: `OP-CL-${index + 1}`, referenceId: item.id, column: item.status === "Evidence needed" ? "Evidence review" : "Ready to file", title: item.type, detail: item.reason, status: item.status, amount: item.amount, deadline: item.deadline, sla: `${index + 1} hour${index ? "s" : ""}` }));

const sumMinor = (values: Array<{ minor: number }>) => values.reduce((total, value) => total + value.minor, 0);
const daysFromDemo = (date: string) => Math.round((Date.parse(`${date}T12:00:00-07:00`) - Date.parse(`${DEMO_TODAY}T12:00:00-07:00`)) / 86400000);
type ScenarioRows = Omit<DashboardQuery, "metrics" | "deadline" | "coverageGap">;
function buildScenario(rows: ScenarioRows): DashboardQuery {
  const eligible = rows.findings.filter((item) => item.eligible);
  const attention = rows.findings.filter((item) => /Evidence needed|Coverage blocked/.test(item.status));
  const atRisk = eligible.filter((item) => item.deadline >= DEMO_TODAY && item.deadline <= DEADLINE_WINDOW_END);
  const onTrack = eligible.filter((item) => !atRisk.includes(item));
  const future = eligible.filter((item) => item.deadline >= DEMO_TODAY).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const activeClaims = rows.claims.filter((item) => item.active);
  const verifiedMinor = rows.recoveries.reduce((total, item) => total + item.approved.minor - item.reversed.minor, 0);
  const missing = rows.imports.flatMap((source) => source.missingDays).sort();
  const coverageGap = missing.length ? { days: missing.length, start: missing[0], end: missing[missing.length - 1], excludedAmount: usd(sumMinor(rows.findings.filter((item) => !item.eligible).map((item) => item.amount))) } : null;
  return {
    ...rows,
    metrics: [
      { key: "recoverable", label: "Recoverable now", value: usd(sumMinor(eligible.map((item) => item.amount))), delta: `${eligible.length} eligible finding${eligible.length === 1 ? "" : "s"}`, tone: eligible.length ? "good" : "default" },
      { key: "active_claims", label: "In active claims", value: usd(sumMinor(activeClaims.map((item) => item.amount))), delta: `${activeClaims.length} active claim${activeClaims.length === 1 ? "" : "s"}` },
      { key: "recovered", label: "Recovered this year", value: usd(verifiedMinor), delta: rows.recoveries.length && rows.recoveries.every((item) => !item.billable) ? "Nonbillable external match" : `${rows.recoveries.length} verified recover${rows.recoveries.length === 1 ? "y" : "ies"}`, tone: verifiedMinor ? "good" : "default" },
      { key: "attention", label: "Needs attention", value: usd(sumMinor(attention.map((item) => item.amount))), delta: `${attention.length} evidence or coverage issue${attention.length === 1 ? "" : "s"}`, tone: attention.length ? "warn" : "default" },
    ],
    deadline: { atRiskCount: atRisk.length, onTrackCount: onTrack.length, amountAtRisk: usd(sumMinor(atRisk.map((item) => item.amount))), nextDeadline: future[0]?.deadline, daysRemaining: future[0] ? daysFromDemo(future[0].deadline) : undefined },
    coverageGap,
  };
}

const GAP_FINDINGS = BASE_FINDINGS.map((item) => item.id === "F-1047" ? { ...item, status: "Coverage blocked", eligible: false } : item);
export const scenarioData: Record<ScenarioId, DashboardQuery> = {
  happy_path: buildScenario({ scenario: "happy_path", findings: BASE_FINDINGS, claims: [CL882, CL877, CL851], activities: ACTIVITIES, recoveries: [REC294], billing: BILLING, imports: [IMPORT_HEALTHY], operatorTasks: BASE_TASKS, recoverySeries: series(264300, 0), connections: CONNECTIONS }),
  external_case: buildScenario({ scenario: "external_case", findings: BASE_FINDINGS, claims: [CL869], activities: [{ id: "A-EXT-1", title: "External settlement matched", detail: "$486.00 linked to EXT-99104; no fee created", at: "2026-10-08T14:16:00-07:00", actor: "Reconciliation engine" }], recoveries: [REC287_EXTERNAL], billing: BILLING_EXTERNAL, imports: [IMPORT_HEALTHY], operatorTasks: [task({ id: "OP-EXT-1", referenceId: "CL-869", column: "Awaiting response", title: "External case monitored", detail: "Settlement matched. This case is read-only and nonbillable.", status: "External · nonbillable", amount: usd(48600), deadline: "2026-10-29", sla: "Complete" })], recoverySeries: series(0, 48600), connections: CONNECTIONS }),
  disputes_reversals: buildScenario({ scenario: "disputes_reversals", findings: BASE_FINDINGS, claims: [CL882, CL877, CL851], activities: [{ id: "A-REV-1", title: "Partial reversal posted", detail: "REV-044 reduced REC-294 by $486.00 and created a $97.20 fee credit", at: "2026-10-09T11:14:00-07:00", actor: "Reconciliation engine" }, ...ACTIVITIES.slice(1)], recoveries: [REC294_REVERSED], billing: BILLING_REVERSED, imports: [IMPORT_HEALTHY], operatorTasks: [...BASE_TASKS, task({ id: "OP-204", referenceId: "REV-044", column: "Awaiting response", title: "Reversal source verified", detail: "Credit is queued for INV-1092; no operator action remains.", status: "Verified reversal", amount: usd(48600), deadline: "2026-10-31", sla: "Complete" })], recoverySeries: series(215700, 0), connections: CONNECTIONS }),
  data_gaps: buildScenario({ scenario: "data_gaps", findings: GAP_FINDINGS, claims: [CL882, CL877], activities: [{ id: "A-GAP-1", title: "Import failed", detail: "IMP-501 could not parse the settlement date column", at: "2026-10-12T05:32:00-07:00", actor: "Scheduled import" }, { id: "A-GAP-2", title: "Last complete import", detail: "IMP-498 accepted 1,102 rows through Sep 28", at: "2026-09-28T05:31:00-07:00", actor: "Scheduled import" }], recoveries: [], billing: null, imports: [IMPORT_GAP], operatorTasks: BASE_TASKS.filter((item) => item.referenceId !== "CL-877"), recoverySeries: series(0, 0), connections: CONNECTIONS }),
  empty: buildScenario({ scenario: "empty", findings: [], claims: [], activities: [], recoveries: [], billing: null, imports: [], operatorTasks: [], recoverySeries: [], connections: [] }),
  oct_23_cliff: buildScenario({ scenario: "oct_23_cliff", findings: CLIFF_FINDINGS, claims: [CL882, CL877, CL851], activities: ACTIVITIES, recoveries: [REC294], billing: BILLING, imports: [IMPORT_HEALTHY], operatorTasks: CLIFF_TASKS, recoverySeries: series(264300, 0), connections: CONNECTIONS }),
};
