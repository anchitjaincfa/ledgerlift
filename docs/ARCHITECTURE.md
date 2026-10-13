# Architecture

## Architectural goals

LedgerLift is an evidence system around a financial operations workflow. The design favors reproducibility, tenant isolation, idempotency, and explicit authority over opaque automation.

## Logical components

1. **Web application:** marketing pages, authenticated workspace, uploads, review, approvals, filing record, reconciliation, and billing preview.
2. **Identity and authorization:** tenant membership, role checks, session controls, step-up authentication for high-impact actions.
3. **Import gateway:** pre-signed upload, malware/size/type checks, object quarantine, fingerprinting, schema validation.
4. **Normalizer:** report-specific adapters producing canonical immutable observations while preserving raw lineage.
5. **Detection engine:** versioned rules that emit candidate evaluations and evidence references.
6. **Case service:** deduplication, evidence snapshots, review decisions, seller approvals, and conflict checks.
7. **Operations service:** submission checklist, manual filing record, marketplace messages, deadlines, and operator assignment.
8. **Reconciliation service:** ledger ingestion, outcome matching, ambiguity queue, reversals, and accountant approval.
9. **Commercial service:** attributable basis, exclusion checks, invoice preview, credits, and approved exports.
10. **Audit and observability:** append-only business events, system telemetry, redacted logs, alerts, and evidence exports.

## Primary flow

```text
seller CSV -> quarantine -> validated immutable import
                         -> normalized observations
                         -> versioned rule evaluation
                         -> candidate + evidence snapshot
                         -> analyst review -> seller approval
                         -> operator records filing
marketplace reports ----> outcome matcher -> accountant review
                                         -> case resolution
                                         -> attributable invoice preview
```

Every arrow carries tenant, actor/job, correlation, source, and version context. Derived records reference their inputs; they do not overwrite them.

## Trust boundaries

- Browser to application: authenticated and authorized requests; uploads use narrow, expiring grants.
- Application to object store/database/queue: workload identity and tenant-aware access.
- Worker to untrusted file: isolated parser with resource and formula-injection controls.
- LedgerLift to Amazon: manual export for the operational pilot; any API uses OAuth, least-privilege roles, token encryption, rotation, and revocation.
- Product to billing export: accountant approval and exact case/posting lineage.
- Support/admin to tenant: time-bound access with purpose, approval, and audit record.

## Deployment and data posture

Use separate development, preview, staging, and production environments with separate credentials and stores. Preview deployments use synthetic data. Production data must not flow to local development or unapproved analytics. Backups inherit encryption, access, region, and expiry rules. Infrastructure and schema migrations require review and rollback plans.

## Reliability

- At-least-once jobs plus idempotency keys and unique constraints.
- Transactional outbox for cross-service events.
- Dead-letter queue with redacted diagnostics and replay controls.
- Money stored in integer minor units with explicit currency.
- Rule and policy versions pinned to evidence snapshots.
- Optimistic concurrency on human decisions.
- Reconciliation windows handle late postings and reversals.
- Restore tests and queue replay drills before production.

## Observability

Track import latency/failures, candidate counts by rule version, review backlog, filing deadlines, outcome-match ambiguity, reversals, invoice exceptions, authorization failures, cross-tenant denials, privileged actions, and deletion progress. Logs must redact report contents, tokens, personal data, and sensitive identifiers.

## Decisions and open questions

See [ADR 0001](./adr/0001-manual-import-first.md), [ADR 0002](./adr/0002-append-only-evidence.md), [ADR 0003](./adr/0003-attributable-billing.md), and [ADR 0004](./adr/0004-human-authority-boundary.md).

Before implementation locks a database schema or state transition graph, the domain design owner must publish the generated DATA_MODEL and STATE_MACHINES documents. This document intentionally stays at the logical level.

## Official sources

Policies change and must be checked at case review time.

- [Amazon Seller Central: FBA inventory reimbursement policy](https://sellercentral.amazon.com/help/hub/reference/external/G200213130) (sign-in may be required)
- [Amazon Selling Partner API: Reports API use-case guide](https://developer-docs.amazon.com/sp-api/docs/reports-api-v2021-06-30-use-case-guide)
- [Amazon Selling Partner API: authorizing applications](https://developer-docs.amazon.com/sp-api/docs/authorizing-selling-partner-api-applications)
- [Amazon Selling Partner API: protecting Amazon API data](https://developer-docs.amazon.com/sp-api/docs/protecting-amazon-api-data)
- [Amazon Services Business Solutions Agreement](https://sellercentral.amazon.com/help/hub/reference/external/G1791) (sign-in may be required)

Seller Central policy text, account notices, and the signed seller agreement control when they conflict with this repository.
