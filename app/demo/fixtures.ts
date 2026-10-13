import { usd } from "../../lib/domain/money";
import type {
  Activity,
  Claim,
  DashboardQuery,
  Finding,
  ScenarioId,
} from "../../lib/service/types";

export const DEMO_TODAY = "2026-10-13";

export const scenarios: ReadonlyArray<{ id: ScenarioId; label: string; note: string }> = [
  { id: "happy_path", label: "Healthy account", note: "Connected data and active recoveries" },
  { id: "external_case", label: "External case", note: "A marketplace case was filed outside LedgerLift" },
  { id: "disputes_reversals", label: "Disputes & reversals", note: "Recovered funds include a later reversal" },
  { id: "data_gaps", label: "Data gaps", note: "Settlement evidence is incomplete" },
  { id: "empty", label: "New workspace", note: "No marketplace data imported yet" },
  { id: "oct_23_cliff", label: "Oct 23 deadline cliff", note: "Six findings expire within ten days" },
];

const findings: Finding[] = [
  { id: "F-1048", type: "Inbound shortage", marketplace: "Amazon US", status: "Ready to file", amount: usd(184520), deadline: "2026-10-23", sku: "NEST-CHAR-04", confidence: 97, reason: "18 units received short against carrier proof" },
  { id: "F-1047", type: "Customer return", marketplace: "Amazon US", status: "Evidence needed", amount: usd(68240), deadline: "2026-11-04", sku: "ARC-LAMP-BRS", confidence: 83, reason: "Refund issued; returned unit not received" },
  { id: "F-1042", type: "Fee overcharge", marketplace: "Amazon US", status: "Monitoring", amount: usd(49360), deadline: "2026-12-18", sku: "LINEN-DUV-QN", confidence: 91, reason: "Dimensional weight differs from catalog history" },
  { id: "F-1039", type: "Warehouse damage", marketplace: "Walmart", status: "Demo only", amount: usd(32700), deadline: "2026-10-21", sku: "GLASS-VASE-L", confidence: 78, reason: "Inventory disposition lacks reimbursement" },
];

const claims: Claim[] = [
  { id: "CL-882", caseId: "16643192811", status: "Marketplace review", settlement: "Pending", amount: usd(184520), items: 18, deadline: "2026-10-23", assignee: "LedgerLift ops", channel: "Amazon US" },
  { id: "CL-877", caseId: "16621840091", status: "Approved", settlement: "Expected Oct 16", amount: usd(91200), items: 7, deadline: "2026-11-01", assignee: "Maya Chen", channel: "Amazon US" },
  { id: "CL-869", caseId: "EXT-99104", status: "Externally filed", settlement: "Matched", amount: usd(48600), items: 4, deadline: "2026-10-29", assignee: "Northstar team", channel: "Amazon US" },
  { id: "CL-851", caseId: "16597318427", status: "Recovered", settlement: "Paid Sep 30", amount: usd(264300), items: 23, deadline: "2026-09-12", assignee: "LedgerLift ops", channel: "Amazon US" },
];

const activities: Activity[] = [
  { id: "A-1", title: "Settlement matched", detail: "$2,643.00 linked to case 16597318427", at: "2026-10-13T09:42:00-07:00", actor: "Reconciliation engine" },
  { id: "A-2", title: "Evidence packet completed", detail: "Carrier proof and receiving ledger attached to CL-882", at: "2026-10-13T08:18:00-07:00", actor: "LedgerLift ops" },
  { id: "A-3", title: "Finding moved to review", detail: "F-1047 needs return authorization detail", at: "2026-10-12T16:04:00-07:00", actor: "Detection engine" },
  { id: "A-4", title: "Import completed", detail: "Amazon settlement 21450001782 · 1,284 rows", at: "2026-10-12T05:32:00-07:00", actor: "Scheduled import" },
];

const base: DashboardQuery = {
  scenario: "happy_path",
  metrics: [
    { label: "Recoverable now", value: usd(302120), delta: "4 findings ready", tone: "good" },
    { label: "In active claims", value: usd(323720), delta: "2 awaiting Amazon", tone: "default" },
    { label: "Recovered this year", value: usd(1842900), delta: "+18% vs prior period", tone: "good" },
    { label: "Needs attention", value: usd(68240), delta: "1 evidence request", tone: "warn" },
  ],
  findings,
  claims,
  activities,
  atRiskCount: 1,
};

const cliffFindings: Finding[] = [
  ...findings,
  { id: "F-1038", type: "Lost removal", marketplace: "Amazon US", status: "Ready to file", amount: usd(72400), deadline: "2026-10-18", sku: "OAK-TRAY-M", confidence: 94, reason: "Removal order shows no carrier delivery" },
  { id: "F-1036", type: "Inbound shortage", marketplace: "Amazon US", status: "Evidence needed", amount: usd(118900), deadline: "2026-10-20", sku: "WOOL-THROW-SG", confidence: 88, reason: "Receiving discrepancy needs BOL page two" },
  { id: "F-1032", type: "Return mismatch", marketplace: "Amazon US", status: "Ready to file", amount: usd(55800), deadline: "2026-10-22", sku: "STONE-BOWL-2", confidence: 96, reason: "Returned ASIN does not match refunded item" },
  { id: "F-1029", type: "Warehouse loss", marketplace: "Amazon US", status: "Ready to file", amount: usd(69600), deadline: "2026-10-23", sku: "RATTAN-BSK-L", confidence: 92, reason: "Inventory adjustment has no reimbursement event" },
];

export const scenarioData: Record<ScenarioId, DashboardQuery> = {
  happy_path: base,
  external_case: { ...base, scenario: "external_case", claims: claims.map((claim) => claim.id === "CL-869" ? { ...claim, status: "Externally filed", assignee: "Northstar team" } : claim) },
  disputes_reversals: { ...base, scenario: "disputes_reversals", metrics: [
    { label: "Recoverable now", value: usd(253520), delta: "3 findings ready", tone: "good" },
    { label: "In active claims", value: usd(323720), delta: "Includes 1 disputed", tone: "warn" },
    { label: "Recovered this year", value: usd(1794300), delta: "$486 reversed Oct 9", tone: "warn" },
    { label: "Needs attention", value: usd(116840), delta: "2 operator actions", tone: "warn" },
  ] },
  data_gaps: { ...base, scenario: "data_gaps", atRiskCount: 3, activities: activities.slice(1), metrics: [
    { label: "Recoverable now", value: usd(233880), delta: "Excludes uncovered dates", tone: "warn" },
    { label: "In active claims", value: usd(323720), delta: "2 awaiting Amazon", tone: "default" },
    { label: "Recovered this year", value: usd(1678400), delta: "Coverage through Sep 28", tone: "warn" },
    { label: "Needs attention", value: usd(186500), delta: "3 data gaps", tone: "warn" },
  ] },
  empty: { scenario: "empty", metrics: [
    { label: "Recoverable now", value: usd(0), delta: "No data yet" },
    { label: "In active claims", value: usd(0), delta: "No claims yet" },
    { label: "Recovered this year", value: usd(0), delta: "No recoveries yet" },
    { label: "Needs attention", value: usd(0), delta: "Connect a source" },
  ], findings: [], claims: [], activities: [], atRiskCount: 0 },
  oct_23_cliff: { ...base, scenario: "oct_23_cliff", findings: cliffFindings, atRiskCount: 6, metrics: [
    { label: "Recoverable now", value: usd(549220), delta: "6 findings expire soon", tone: "warn" },
    { label: "In active claims", value: usd(323720), delta: "2 awaiting Amazon", tone: "default" },
    { label: "Recovered this year", value: usd(1842900), delta: "+18% vs prior period", tone: "good" },
    { label: "Needs attention", value: usd(315940), delta: "Deadline cliff Oct 23", tone: "warn" },
  ] },
};

export type DemoView = "dashboard" | "findings" | "claims" | "recoveries" | "billing" | "imports" | "operator" | "settings";

export const navigation: ReadonlyArray<{ view: DemoView; label: string; glyph: string }> = [
  { view: "dashboard", label: "Overview", glyph: "⌂" },
  { view: "findings", label: "Findings", glyph: "◇" },
  { view: "claims", label: "Claims", glyph: "◫" },
  { view: "recoveries", label: "Recoveries", glyph: "↗" },
  { view: "billing", label: "Billing", glyph: "$" },
  { view: "imports", label: "Data imports", glyph: "↓" },
  { view: "operator", label: "Operator queue", glyph: "◎" },
  { view: "settings", label: "Settings", glyph: "⚙" },
];

export const moneyDisplay = {
  approvedRecovery: usd(264300),
  fee: usd(52860),
  net: usd(211440),
  reversed: usd(48600),
  reversalFeeCredit: usd(9720),
  invoiceTotal: usd(52860),
  monthlyRecovered: [usd(118000), usd(204000), usd(165000), usd(287000), usd(221000), usd(264300)],
} as const;
