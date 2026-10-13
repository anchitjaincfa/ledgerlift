"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatMoney } from "@/lib/domain/money";
import type { Claim, Finding, ScenarioId } from "@/lib/service/types";
import {
  DEMO_TODAY,
  moneyDisplay,
  navigation,
  scenarioData,
  scenarios,
  type DemoView,
} from "./fixtures";

import { getDemoSnapshot } from "./adapter";
const titleByView: Record<DemoView, { eyebrow: string; title: string; description: string }> = {
  dashboard: { eyebrow: "Recovery control room", title: "Good morning, Maya", description: "Here’s what changed across Northstar Home since your last review." },
  findings: { eyebrow: "Detection", title: "Findings", description: "Potential reimbursements, ranked by evidence quality and filing deadline." },
  claims: { eyebrow: "Casework", title: "Claims", description: "Every open case, marketplace response, and next action in one queue." },
  recoveries: { eyebrow: "Reconciliation", title: "Recoveries", description: "Settlement matches with the full path from approved amount to net proceeds." },
  billing: { eyebrow: "Transparent pricing", title: "Billing", description: "Success fees follow verified settlement events, with reversals credited back." },
  imports: { eyebrow: "Evidence coverage", title: "Data imports", description: "Source freshness, date coverage, and import health for every marketplace file." },
  operator: { eyebrow: "Managed recovery", title: "Operator queue", description: "Human review for evidence, filing, responses, and deadline control." },
  settings: { eyebrow: "Workspace", title: "Settings", description: "Connections, authorizations, members, notifications, and audit controls." },
};

const capabilityTone: Record<string, string> = {
  Operational: "green",
  "Import only": "blue",
  "Demo data": "purple",
  "Beta waitlist": "amber",
  Planned: "neutral",
};

function Capability({ children }: { children: keyof typeof capabilityTone }) {
  return <span className={`capability capability-${capabilityTone[children]}`}>{children}</span>;
}

function Status({ children }: { children: string }) {
  const tone = /Recovered|Approved|Ready|Matched|Completed|Operational/.test(children)
    ? "positive"
    : /needed|risk|Failed|disputed|reversal|expires/i.test(children)
      ? "warning"
      : "neutral";
  return <span className={`status status-${tone}`}>{children}</span>;
}

function PageHeader({ view }: { view: DemoView }) {
  const copy = titleByView[view];
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="page-description">{copy.description}</p>
      </div>
      <div className="date-card" aria-label="Frozen demo date">
        <span>Demo date</span>
        <strong>Oct 13, 2026</strong>
      </div>
    </header>
  );
}

function EmptyState({ view }: { view: DemoView }) {
  const noun = view === "findings" ? "findings" : view === "claims" ? "claims" : "activity";
  return (
    <section className="empty-state" aria-labelledby="empty-title">
      <div className="empty-icon" aria-hidden="true">↗</div>
      <p className="eyebrow">Nothing to review yet</p>
      <h2 id="empty-title">Your {noun} will appear here</h2>
      <p>Import an Amazon settlement or connect a supported source to begin building evidence coverage.</p>
      <Link className="button button-primary" href="/demo/imports">Set up an import</Link>
    </section>
  );
}

function MetricCards({ scenario }: { scenario: ScenarioId }) {
  return (
    <section className="metric-grid" aria-label="Recovery metrics">
      {getDemoSnapshot(scenario).metrics.map((metric) => (
        <article className={`metric-card metric-${metric.tone ?? "default"}`} key={metric.label}>
          <div className="metric-label"><span>{metric.label}</span><span aria-hidden="true">↗</span></div>
          <strong>{formatMoney(metric.value)}</strong>
          <span className="metric-delta">{metric.delta}</span>
        </article>
      ))}
    </section>
  );
}

function CoverageBanner({ scenario }: { scenario: ScenarioId }) {
  if (scenario === "data_gaps") return (
    <section className="alert alert-warning" role="status">
      <div className="alert-icon" aria-hidden="true">!</div>
      <div><strong>Settlement coverage has a 14-day gap</strong><p>Sep 29–Oct 12 is missing. Three amounts are excluded until the next settlement file is imported.</p></div>
      <Link href="/demo/imports">Review coverage →</Link>
    </section>
  );
  if (scenario === "oct_23_cliff") return (
    <section className="alert alert-danger" role="status">
      <div className="alert-icon" aria-hidden="true">!</div>
      <div><strong>Six findings reach their filing deadline by Oct 23</strong><p>Prioritize $3,159.40 of evidence and filing work over the next 10 days.</p></div>
      <Link href="/demo/operator">Open deadline queue →</Link>
    </section>
  );
  if (scenario === "disputes_reversals") return (
    <section className="alert alert-warning" role="status">
      <div className="alert-icon" aria-hidden="true">↶</div>
      <div><strong>A prior recovery was reversed</strong><p>Amazon reversed $486.00 on Oct 9. The related $97.20 success fee credit is queued.</p></div>
      <Link href="/demo/recoveries">Inspect lineage →</Link>
    </section>
  );
  return null;
}

function FindingsTable({ rows, compact = false }: { rows: Finding[]; compact?: boolean }) {
  return (
    <div className="table-wrap">
      <table>
        <caption className="sr-only">Recovery findings with amount, deadline, confidence, and status</caption>
        <thead><tr><th>Finding</th><th>Potential</th><th>Deadline</th>{!compact && <th>Confidence</th>}<th>Status</th><th><span className="sr-only">Open</span></th></tr></thead>
        <tbody>
          {rows.map((finding) => (
            <tr key={finding.id}>
              <td><Link className="primary-cell" href={`/demo/findings#${finding.id}`}>{finding.type}<small>{finding.id} · {finding.sku}</small></Link></td>
              <td className="money-cell">{formatMoney(finding.amount)}</td>
              <td><time dateTime={finding.deadline}>{new Date(`${finding.deadline}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time><small>{finding.marketplace}</small></td>
              {!compact && <td><span className="confidence"><i style={{ width: `${finding.confidence}%` }} /> </span><small>{finding.confidence}%</small></td>}
              <td><Status>{finding.status}</Status></td>
              <td><Link className="row-link" aria-label={`Open ${finding.id}`} href={`/demo/findings#${finding.id}`}>→</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard({ scenario }: { scenario: ScenarioId }) {
  const data = getDemoSnapshot(scenario);
  if (!data.findings.length) return <><MetricCards scenario={scenario} /><EmptyState view="dashboard" /></>;
  const bars = [44, 72, 58, 91, 70, 84];
  return (
    <>
      <CoverageBanner scenario={scenario} />
      <MetricCards scenario={scenario} />
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-head"><div><p className="eyebrow">Verified settlements</p><h2>Recovery momentum</h2></div><span className="subtle">Last 6 months</span></div>
          <div className="bar-chart" role="img" aria-label="Monthly recoveries increased from 1,180 dollars in May to 2,643 dollars in October">
            {bars.map((height, index) => <div className="bar-column" key={index}><div className="bar-value">{formatMoney(moneyDisplay.monthlyRecovered[index])}</div><i style={{ height: `${height}%` }} /><span>{["May", "Jun", "Jul", "Aug", "Sep", "Oct"][index]}</span></div>)}
          </div>
        </section>
        <section className="panel deadline-panel">
          <div className="panel-head"><div><p className="eyebrow">Deadline control</p><h2>{data.atRiskCount ? `${data.atRiskCount} item${data.atRiskCount > 1 ? "s" : ""} at risk` : "No deadlines at risk"}</h2></div><Link href="/demo/operator">View queue</Link></div>
          <div className="deadline-ring"><span><strong>{data.atRiskCount || 12}</strong><small>{data.atRiskCount ? "at risk" : "on track"}</small></span></div>
          <p className="centered">Next hard deadline <strong>Oct 23</strong> · 10 days remaining</p>
        </section>
      </div>
      <section className="panel flush">
        <div className="panel-head padded"><div><p className="eyebrow">Highest value opportunities</p><h2>Findings ready for review</h2></div><Link href="/demo/findings">View all →</Link></div>
        <FindingsTable rows={data.findings.slice(0, 3)} compact />
      </section>
      <section className="panel activity-panel">
        <div className="panel-head"><div><p className="eyebrow">Audit stream</p><h2>Recent activity</h2></div><span className="live-dot">Live demo</span></div>
        <ol className="activity-list">{data.activities.map((activity) => <li key={activity.id}><span className="activity-mark" aria-hidden="true" /><div><strong>{activity.title}</strong><p>{activity.detail}</p><small>{activity.actor} · {new Date(activity.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</small></div></li>)}</ol>
      </section>
    </>
  );
}

function Findings({ scenario }: { scenario: ScenarioId }) {
  const rows = getDemoSnapshot(scenario).findings;
  if (!rows.length) return <EmptyState view="findings" />;
  const selected = rows[0];
  return <>
    <CoverageBanner scenario={scenario} />
    <div className="filter-row"><label className="search-field"><span className="sr-only">Search findings</span><span aria-hidden="true">⌕</span><input placeholder="Search by SKU, type, or ID" /></label><button className="button button-secondary">All statuses⌄</button><button className="button button-secondary">All deadlines⌄</button><span className="filter-count">{rows.length} findings</span></div>
    <section className="panel flush"><FindingsTable rows={rows} /></section>
    <section className="detail-drawer" id={selected.id} aria-labelledby="finding-detail-title">
      <div className="detail-main"><p className="eyebrow">{selected.id} · {selected.marketplace}</p><h2 id="finding-detail-title">{selected.type}</h2><p>{selected.reason}. LedgerLift compared the inventory event, shipment record, and reimbursement ledger.</p><div className="evidence-grid"><div><span>Potential recovery</span><strong>{formatMoney(selected.amount)}</strong></div><div><span>Evidence confidence</span><strong>{selected.confidence}%</strong></div><div><span>Filing deadline</span><strong>Oct 23, 2026</strong></div></div></div>
      <aside><p className="eyebrow">Evidence packet</p><ul className="check-list"><li>✓ Shipment manifest</li><li>✓ Carrier delivery proof</li><li>✓ Receiving discrepancy</li><li>✓ Reimbursement ledger</li></ul><button className="button button-primary">Review draft claim</button></aside>
    </section>
  </>;
}

function ClaimTimeline({ claim }: { claim: Claim }) {
  const external = claim.status === "Externally filed";
  return <section className="panel timeline-panel" aria-labelledby="timeline-title">
    <div className="panel-head"><div><p className="eyebrow">Claim {claim.id}</p><h2 id="timeline-title">Case {claim.caseId}</h2></div><Status>{claim.status}</Status></div>
    {external && <div className="inline-note"><strong>Filed outside LedgerLift</strong><span>Imported evidence is read-only. Settlement matching remains active.</span></div>}
    <ol className="timeline">
      <li className="done"><span>✓</span><div><strong>Finding approved</strong><small>Oct 8 · Maya Chen</small></div></li>
      <li className="done"><span>✓</span><div><strong>{external ? "External case linked" : "Evidence packet filed"}</strong><small>Oct 10 · {claim.assignee}</small></div></li>
      <li className="current"><span>3</span><div><strong>{external ? "Monitoring settlement ledger" : "Marketplace review"}</strong><small>Current · response due Oct 20</small></div></li>
      <li><span>4</span><div><strong>Settlement verification</strong><small>Pending marketplace decision</small></div></li>
    </ol>
    <div className="claim-summary"><div><span>Amount claimed</span><strong>{formatMoney(claim.amount)}</strong></div><div><span>Items</span><strong>{claim.items}</strong></div><div><span>Hard deadline</span><strong>{claim.deadline}</strong></div><div><span>Owner</span><strong>{claim.assignee}</strong></div></div>
  </section>;
}

function Claims({ scenario }: { scenario: ScenarioId }) {
  const rows = getDemoSnapshot(scenario).claims;
  if (!rows.length) return <EmptyState view="claims" />;
  const focus = scenario === "external_case" ? rows.find((claim) => claim.status === "Externally filed") ?? rows[0] : rows[0];
  return <div className="split-layout"><section className="panel claim-list"><div className="panel-head"><h2>Active cases</h2><span className="subtle">{rows.length} total</span></div>{rows.map((claim) => <a href={`#claim-${claim.id}`} className={`claim-row ${claim.id === focus.id ? "active" : ""}`} key={claim.id}><div><strong>{claim.id}</strong><small>{claim.caseId} · {claim.channel}</small></div><div><strong>{formatMoney(claim.amount)}</strong><Status>{claim.status}</Status></div></a>)}</section><div id={`claim-${focus.id}`}><ClaimTimeline claim={focus} /></div></div>;
}

function Recoveries({ scenario }: { scenario: ScenarioId }) {
  const reversed = scenario === "disputes_reversals";
  return <>
    {reversed && <CoverageBanner scenario={scenario} />}
    <section className="lineage-card">
      <div className="lineage-title"><div><p className="eyebrow">REC-294 · Paid Sep 30</p><h2>Inbound shortage settlement</h2><p>Amazon case 16597318427 · 23 units · Northstar Home</p></div><Status>{reversed ? "Partially reversed" : "Recovered"}</Status></div>
      <div className="money-lineage" aria-label="Recovery amount lineage"><div><span>Marketplace approved</span><strong>{formatMoney(moneyDisplay.approvedRecovery)}</strong><small>Settlement 21450001782</small></div><i aria-hidden="true">→</i><div><span>LedgerLift fee · 20%</span><strong>−{formatMoney(moneyDisplay.fee)}</strong><small>Invoice INV-1092</small></div><i aria-hidden="true">→</i><div className="net-box"><span>Net to Northstar</span><strong>{formatMoney(moneyDisplay.net)}</strong><small>Verified Sep 30</small></div></div>
      {reversed && <div className="reversal-line"><span>↶</span><div><strong>Partial reversal posted Oct 9</strong><p>{formatMoney(moneyDisplay.reversed)} removed by Amazon · {formatMoney(moneyDisplay.reversalFeeCredit)} fee credit queued for next invoice.</p></div><button className="button button-secondary">View source event</button></div>}
      <div className="audit-proof"><span>✓</span><p><strong>Source verified</strong> Every amount is linked to a settlement row, marketplace case, detection finding, and invoice line.</p><button className="text-button">Open audit trail →</button></div>
    </section>
    <section className="panel"><div className="panel-head"><div><p className="eyebrow">Reconciliation journal</p><h2>Settlement events</h2></div><button className="button button-secondary">Export CSV</button></div><div className="event-list"><div><span className="event-icon green">✓</span><div><strong>Recovery payment matched</strong><small>Sep 30 · settlement 21450001782 · 09:42 PT</small></div><strong>{formatMoney(moneyDisplay.approvedRecovery)}</strong></div><div><span className="event-icon">⌁</span><div><strong>Claim approved by Amazon</strong><small>Sep 27 · case 16597318427</small></div><strong>23 units</strong></div><div><span className="event-icon">↑</span><div><strong>Evidence packet submitted</strong><small>Sep 18 · LedgerLift ops</small></div><strong>8 files</strong></div></div></section>
  </>;
}

function Billing({ scenario }: { scenario: ScenarioId }) {
  return <>
    <section className="billing-hero"><div><p className="eyebrow">Current period · Oct 1–31</p><h2>{formatMoney(moneyDisplay.invoiceTotal)}</h2><p>Due only after a verified marketplace recovery.</p></div><div className="billing-formula"><span>{formatMoney(moneyDisplay.approvedRecovery)} recovered</span><b>×</b><span>20% success fee</span><b>=</b><strong>{formatMoney(moneyDisplay.fee)}</strong></div></section>
    <div className="two-column"><section className="panel"><div className="panel-head"><div><p className="eyebrow">Invoice preview</p><h2>INV-1092</h2></div><Status>Draft</Status></div><div className="invoice-lines"><div><span>REC-294 · Inbound shortage</span><strong>{formatMoney(moneyDisplay.fee)}</strong></div>{scenario === "disputes_reversals" && <div className="credit"><span>Credit · REC-287 partial reversal</span><strong>−{formatMoney(moneyDisplay.reversalFeeCredit)}</strong></div>}<div className="invoice-total"><span>Current total</span><strong>{scenario === "disputes_reversals" ? "$431.40" : formatMoney(moneyDisplay.invoiceTotal)}</strong></div></div><p className="fine-print">Recovery-based fees are attributed for 6 months after claim closure, capped at 18 months after filing. Reversal credits remain eligible for 12 months.</p></section><section className="panel"><p className="eyebrow">Price protection</p><h2>Only pay on verified value</h2><ul className="promise-list"><li><span>01</span><div><strong>Settlement required</strong><p>No fee from a marketplace approval alone.</p></div></li><li><span>02</span><div><strong>Source-level lineage</strong><p>Each fee links to the exact paid settlement row.</p></div></li><li><span>03</span><div><strong>Reversal credits</strong><p>Later marketplace reversals reduce a future invoice.</p></div></li></ul></section></div>
  </>;
}

function Imports({ scenario }: { scenario: ScenarioId }) {
  const gap = scenario === "data_gaps";
  return <>
    {gap && <CoverageBanner scenario={scenario} />}
    <section className="panel source-card"><div className="source-brand"><div className="amazon-mark">a</div><div><h2>Amazon US</h2><p>Seller Central settlement reports</p></div></div><div className="source-meta"><div><span>Mode</span><Capability>Import only</Capability></div><div><span>Last successful import</span><strong>{gap ? "Sep 28, 2026" : "Oct 12, 2026 · 5:32 AM"}</strong></div><div><span>Rows processed</span><strong>18,402</strong></div><div><span>Next action</span><button className="button button-primary">Import file</button></div></div></section>
    <section className="panel coverage-panel"><div className="panel-head"><div><p className="eyebrow">90-day source map</p><h2>Settlement coverage</h2></div><div className="coverage-legend"><span><i className="covered" />Covered</span><span><i className="missing" />Missing</span></div></div><div className="coverage-month"><span>Aug</span><div>{Array.from({ length: 31 }, (_, index) => <i className="covered" key={index} />)}</div></div><div className="coverage-month"><span>Sep</span><div>{Array.from({ length: 30 }, (_, index) => <i className={gap && index > 27 ? "missing" : "covered"} key={index} />)}</div></div><div className="coverage-month"><span>Oct</span><div>{Array.from({ length: 13 }, (_, index) => <i className={gap ? "missing" : index === 12 ? "pending" : "covered"} key={index} />)}</div></div></section>
    <section className="panel flush"><div className="panel-head padded"><div><p className="eyebrow">Import history</p><h2>Recent files</h2></div></div><div className="import-row"><span className="file-icon">CSV</span><div><strong>Amazon_Settlement_21450001782.csv</strong><small>Oct 12 · 1,284 rows · 2.8 MB</small></div><Status>Completed</Status><button className="row-link" aria-label="Open import details">→</button></div>{gap && <div className="import-row error-row"><span className="file-icon">CSV</span><div><strong>Amazon_Settlement_21449988201.csv</strong><small>Oct 12 · Date column could not be parsed</small><button className="text-button">Download error report</button></div><Status>Failed</Status><button className="button button-secondary">Retry</button></div>}</section>
  </>;
}

function Operator({ scenario }: { scenario: ScenarioId }) {
  const rows = getDemoSnapshot(scenario).findings;
  return <>
    <section className="operator-banner"><div className="operator-avatar">LL</div><div><p className="eyebrow">Managed recovery access</p><h2>LedgerLift operators can work this queue</h2><p>Scope: evidence review, draft filing, marketplace responses, and settlement matching. Operators cannot change payouts, members, or billing settings.</p></div><button className="button button-light">Review access</button></section>
    {rows.length ? <section className="panel queue-board"><div className="panel-head"><div><p className="eyebrow">Priority queue</p><h2>Today’s operator work</h2></div><span className="subtle">SLA measured from {DEMO_TODAY}</span></div><div className="queue-columns"><div><h3>Evidence review <span>{Math.min(2, rows.length)}</span></h3>{rows.slice(0, 2).map((row) => <article className="task-card" key={row.id}><div><span className="task-id">{row.id}</span><Status>{row.deadline <= "2026-10-23" ? "Deadline risk" : "On track"}</Status></div><h4>{row.type}</h4><p>{row.reason}</p><footer><strong>{formatMoney(row.amount)}</strong><span>Due {row.deadline.slice(5)}</span></footer></article>)}</div><div><h3>Ready to file <span>1</span></h3>{rows.slice(0, 1).map((row) => <article className="task-card selected" key={row.id}><div><span className="task-id">{row.id}</span><Status>Ready to file</Status></div><h4>Packet quality checked</h4><p>Four source documents validated. Draft claim matches approved scope.</p><footer><button className="button button-primary">Open workspace</button><span>18 min SLA</span></footer></article>)}</div><div><h3>Awaiting response <span>2</span></h3><article className="task-card"><div><span className="task-id">CL-882</span><Status>Marketplace review</Status></div><h4>Amazon reviewing case</h4><p>Next follow-up becomes available Oct 20. No action needed today.</p><footer><strong>{formatMoney(moneyDisplay.approvedRecovery)}</strong><span>7 days</span></footer></article></div></div></section> : <EmptyState view="findings" />}
  </>;
}

function Settings() {
  return <div className="settings-grid"><nav className="settings-nav" aria-label="Settings sections"><a className="active" href="#connections">Connections</a><a href="#authorization">Operator authorization</a><a href="#members">Members</a><a href="#notifications">Notifications</a><a href="#audit">Audit log</a></nav><div className="settings-content"><section className="panel" id="connections"><div className="panel-head"><div><p className="eyebrow">Marketplace sources</p><h2>Connections</h2></div><button className="button button-secondary">Add source</button></div><div className="connection-row"><div className="amazon-mark">a</div><div><strong>Amazon US</strong><span>Settlement file imports</span></div><Capability>Operational</Capability><Capability>Import only</Capability><button className="text-button">Manage</button></div><div className="connection-row"><div className="walmart-mark">✦</div><div><strong>Walmart</strong><span>Sample workspace data</span></div><Capability>Demo data</Capability><button className="text-button">Learn more</button></div><div className="connection-row"><div className="tiktok-mark">♪</div><div><strong>TikTok Shop</strong><span>Automated connection</span></div><Capability>Planned</Capability><button className="text-button">Join waitlist</button></div></section><section className="panel" id="authorization"><p className="eyebrow">Standing authorization</p><h2>Managed filing limits</h2><p className="section-copy">Operators may file eligible claims up to the approved limits after evidence review.</p><div className="authorization-grid"><div><span>Per-claim limit</span><strong>$250.00</strong></div><div><span>Weekly authorization cap</span><strong>$2,500.00</strong></div><div><span>Requires owner approval</span><strong>Above either limit</strong></div></div><button className="button button-secondary">Edit authorization</button></section><section className="panel" id="audit"><div className="panel-head"><div><p className="eyebrow">Security & control</p><h2>Audit log</h2></div><button className="button button-secondary">Export log</button></div><p className="section-copy">Every operator view, file access, edit, filing action, and settlement match is timestamped and attributed.</p></section></div></div>;
}

function ViewContent({ view, scenario }: { view: DemoView; scenario: ScenarioId }) {
  if (view === "dashboard") return <Dashboard scenario={scenario} />;
  if (view === "findings") return <Findings scenario={scenario} />;
  if (view === "claims") return <Claims scenario={scenario} />;
  if (view === "recoveries") return <Recoveries scenario={scenario} />;
  if (view === "billing") return <Billing scenario={scenario} />;
  if (view === "imports") return <Imports scenario={scenario} />;
  if (view === "operator") return <Operator scenario={scenario} />;
  return <Settings />;
}

export function DemoApp({ view }: { view: DemoView }) {
  const [scenario, setScenario] = useState<ScenarioId>("happy_path");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const selectedScenario = useMemo(() => scenarios.find((item) => item.id === scenario) ?? scenarios[0], [scenario]);

  useEffect(() => {
    const stored = window.localStorage.getItem("ledgerlift-demo-scenario") as ScenarioId | null;
    if (stored && scenarios.some((item) => item.id === stored)) setScenario(stored);
  }, []);

  function chooseScenario(next: ScenarioId) {
    setLoading(true);
    setScenario(next);
    window.localStorage.setItem("ledgerlift-demo-scenario", next);
    window.setTimeout(() => setLoading(false), 380);
  }

  function resetDemo() {
    chooseScenario("happy_path");
  }

  return (
    <div className="demo-root">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="demo-banner"><span><b>Interactive demo</b> · Sample data frozen on Oct 13, 2026</span><span>Actions don’t contact a marketplace</span></div>
      <div className="app-shell">
        <aside className={`sidebar ${menuOpen ? "open" : ""}`} aria-label="Primary navigation">
          <div className="brand"><span className="brand-mark">L</span><span>LedgerLift<small>Northstar Home</small></span><button className="mobile-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button></div>
          <nav>{navigation.map((item) => <Link key={item.view} className={item.view === view ? "active" : ""} aria-current={item.view === view ? "page" : undefined} href={item.view === "dashboard" ? "/demo" : `/demo/${item.view}`} onClick={() => setMenuOpen(false)}><span aria-hidden="true">{item.glyph}</span>{item.label}{item.view === "operator" && getDemoSnapshot(scenario).atRiskCount > 0 && <b>{getDemoSnapshot(scenario).atRiskCount}</b>}</Link>)}</nav>
          <div className="sidebar-footer"><div className="avatar">MC</div><div><strong>Maya Chen</strong><small>Workspace owner</small></div><button aria-label="Open account menu">•••</button></div>
        </aside>
        {menuOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
        <div className="workspace">
          <div className="topbar"><button className="menu-button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>☰</button><label className="scenario-select"><span>Scenario</span><select value={scenario} onChange={(event) => chooseScenario(event.target.value as ScenarioId)}>{scenarios.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select><small>{selectedScenario.note}</small></label><button className="reset-button" onClick={resetDemo}>↺ Reset demo</button><button className="help-button" aria-label="Open help">?</button></div>
          <main id="main-content" tabIndex={-1}><PageHeader view={view} />{loading ? <div className="loading-state" role="status" aria-live="polite"><span /><span /><span /><p>Loading {selectedScenario.label.toLowerCase()}…</p></div> : <ViewContent view={view} scenario={scenario} />}</main>
        </div>
      </div>
    </div>
  );
}
