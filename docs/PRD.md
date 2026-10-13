# Product requirements document

**Status:** pilot specification  
**Product:** LedgerLift  
**Decision owner:** product lead  
**Last reviewed:** 2026-10-13

## Problem and promise

Marketplace operators reconcile millions of granular inventory, shipment, return, fee, and reimbursement events. Reports arrive with different identifiers and time windows; a valid resolution may be cash, a fee credit, an inventory reinstatement, a denial, or no action. Spreadsheet work loses lineage and encourages duplicate filing.

LedgerLift converts seller-provided Amazon US FBA CSV exports into explainable candidate cases. It preserves the source evidence and math, requires human review, produces a filing packet, records operator activity, and matches marketplace outcomes back to each case. It does not guarantee recovery and does not autonomously file.

## Users and jobs

1. **Owner/CFO:** understand exposure, approve commercial terms, and see attributable realized value.
2. **Recovery analyst:** import reports, inspect candidates, resolve conflicts, assemble evidence, and recommend action.
3. **Seller approver:** authorize a filing or reject it with a reason.
4. **Operator:** submit approved cases in Seller Central, record marketplace identifiers, and manage responses.
5. **Accountant:** reconcile posted value, reversals, exclusions, credits, and invoice lines.
6. **Security/admin:** manage tenant access, retention, export, deletion, and incident evidence.

## Pilot scope

### Pilot — onboarding; filing and billing gated

- Amazon US FBA CSV/manual import.
- Schema validation, file fingerprinting, period checks, and import diagnostics.
- Explainable detection for supported recovery categories.
- Evidence bundle with source-row lineage, calculation, policy version, conflicts, and missing items.
- Seller approval before operator-led filing.
- Manual recording of filing and marketplace responses.
- Outcome matching to posted cash, retroactive fee credit, inventory reinstatement, reversal, or non-recovery.
- Invoice preview for billable outcomes.
- Audit history and tenant-scoped exports.
- Self-File packet generation.

### Demo, beta, and planned

- Amazon SP-API sync: beta only after authorization and security gates.
- Walmart: demo workflows and synthetic data.
- TikTok Shop, eBay, Shopify: planned.
- Autonomous filing, credential sharing, and unattended Seller Central browser automation: out of scope.

## Requirements

### Import

- Accept only allow-listed CSV types and configured size limits.
- Require tenant, marketplace, report type, and period context.
- Compute a content fingerprint; an exact duplicate is idempotent.
- Preserve immutable raw object metadata; never silently repair source data.
- Produce row-level parse errors and a usable/invalid summary.
- Quarantine files that fail malware, encoding, schema, or tenant checks.

### Detection and evidence

- Run versioned deterministic rules against an immutable import snapshot.
- Assign stable candidate identity to prevent duplicate hypotheses.
- Show source records, joins, amount formula, eligibility window, confidence factors, and exclusions.
- Check prior reimbursements, reinstatements, open cases, reversals, and previously rejected candidates.
- Mark ambiguous candidates for review; confidence never substitutes for eligibility.
- Re-running a rule creates a new evaluation, preserving the prior one.

### Review, filing, and outcomes

- Enforce mandatory separation of duties: analyst recommendation, seller approval, named operator submission, and accountant invoice approval.
- Require an approval artifact covering amount, category, evidence, and policy version.
- Prevent filing when evidence is incomplete, approval expired, or a conflicting outcome exists.
- Store Seller Central case identifiers and human-entered response evidence.
- Match outcomes conservatively; ambiguous matches require accountant review.
- Treat inventory reinstatement as a resolved non-cash outcome.
- Record reversals and update billing through an auditable credit.

### Commercial behavior

- Managed Recovery: 20% only on attributable posted cash and retroactive fee credits under signed pilot terms.
- Unconditionally exclude automatic reimbursements and inventory reinstatements.
- Self-File: $49 per packet or $99/month pilot; seller files and follows up.
- Show invoice preview by case and source posting; require accounting approval before issuance.
- Never present the calculator range as expected recovery or a guarantee.

## Quality attributes

- Tenant isolation at every read, write, job, object, and export boundary.
- Complete actor/time/reason history for consequential decisions.
- Deterministic money arithmetic in integer minor units.
- Idempotent imports, jobs, filing records, webhooks, and reconciliation.
- Recovery objectives and availability targets set before production pilot.
- Accessible keyboard navigation, readable status labels, responsive UI, and non-color status cues.
- Structured logs, trace identifiers, redaction, alerting, and operational dashboards.

## Success measures

Pilot metrics are descriptive, not marketing promises:

- import success rate and median time to diagnostics;
- candidates with complete evidence / all candidates;
- duplicate prevention rate;
- approval-to-filing lead time;
- marketplace response age;
- outcome match rate and ambiguous match backlog;
- attributable posted value, reversal rate, and billing disputes;
- operator time per filed case;
- security exceptions and audit-log completeness;
- seller-reported clarity and trust.

## Acceptance and rollout

A synthetic-data demo may ship after CI, copy, and accessibility review. A shadow pilot may analyze real exports without filing after security, privacy, retention, and seller-contract gates. Filing begins only after all approvals in [LAUNCH_GATES.md](./LAUNCH_GATES.md). Billing begins only after a full outcome and reversal dry run.

## Official sources

Policies change and must be checked at case review time.

- [Amazon Seller Central: FBA inventory reimbursement policy](https://sellercentral.amazon.com/help/hub/reference/external/G200213130) (sign-in may be required)
- [Amazon Selling Partner API: Reports API use-case guide](https://developer-docs.amazon.com/sp-api/docs/reports-api-v2021-06-30-use-case-guide)
- [Amazon Selling Partner API: authorizing applications](https://developer-docs.amazon.com/sp-api/docs/authorizing-selling-partner-api-applications)
- [Amazon Selling Partner API: protecting Amazon API data](https://developer-docs.amazon.com/sp-api/docs/protecting-amazon-api-data)
- [Amazon Services Business Solutions Agreement](https://sellercentral.amazon.com/help/hub/reference/external/G1791) (sign-in may be required)

Seller Central policy text, account notices, and the signed seller agreement control when they conflict with this repository.
