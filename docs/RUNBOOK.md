# Pilot operations runbook

## Ownership and severity

Maintain a current roster for incident commander, security, product, engineering, recovery operations, accounting, legal/privacy, marketplace policy, and seller contact.

- **SEV-0:** active cross-tenant exposure, credential or managed-operator compromise, unauthorized filing, or material integrity loss. Stop affected processing immediately.
- **SEV-1:** systematic incorrect candidates, duplicate filing, wrong billing, or blocked critical workflow.
- **SEV-2:** isolated case error or degraded non-critical operation.
- **SEV-3:** cosmetic defect or documentation issue.

## Start of day

1. Check service health, security alerts, job failures, queue age, dead letters, and storage/backup status.
2. Review imports awaiting seller action and schema changes.
3. Review candidates nearing eligibility or approval expiry.
4. Review filings awaiting marketplace response and follow-up deadlines.
5. Review unmatched postings, ambiguous outcomes, reversals, and invoice exceptions.
6. Confirm no policy or account notice requires a category pause.
7. Assign owners and record handoff notes.

## Import failure

Identify tenant/import/correlation ID without putting report contents in chat or tickets. Verify hash, report name, period, encoding, schema, and limits. Quarantine malicious or unknown input. Do not edit the original. If an adapter regression is suspected, pause that adapter, preserve fixtures with approved redaction, correct and re-run as a new evaluation.

## Candidate or filing defect

Freeze the affected candidate and rule version. Search for the same stable identity, source period, rule version, and seller. If filing has not occurred, invalidate approval and notify the seller. If filed, notify operations/legal based on severity, avoid duplicate corrective filings, preserve messages, and follow the marketplace-approved correction path. Sample adjacent cases before resuming the rule.

## Reconciliation and billing

Ingest the approved source ledger/report, then review unmatched and ambiguous items. Validate account, currency, posting date, amount, category, chronology, case ID, and affected identifiers. Automatic reimbursement and inventory reinstatement must never enter the 20% fee base. An invoice preview requires accountant approval. A later reversal reopens the match and creates an auditable credit according to signed terms.

## Compromised managed operator

Immediately pause filing, disable the named Seller Central access and active sessions, preserve the relevant LedgerLift and marketplace audit trail, identify cases viewed/submitted/changed, and notify the seller plus security, legal, and marketplace-policy owners. Do not use another person's credentials to investigate. Review adjacent filings and require fresh named authorization, MFA, access review, and incident-commander approval before resuming. Offboarding evidence is mandatory.

## Security/privacy incident

Stop the affected path; preserve evidence; rotate or revoke credentials; contain access; assess tenants/data/time window; engage security, legal/privacy, and marketplace contacts; meet contractual and legal notification duties; recover from a known-good state; document decisions and follow-up. Never include sensitive report data or secrets in an incident channel unless it is approved for that purpose.

## Access, export, and deletion

Verify requester authority and tenant. Use step-up authentication for privileged requests. Record scope, legal hold, approval, execution, and proof. Exports are encrypted and expire. Deletion covers raw files, derived data, search/analytics copies, and backup expiry; append-only audit records follow the contracted legal basis and retention policy.

## End of day and weekly controls

Handoff unresolved SEV items, deadlines, old responses, and paused rules. Weekly, sample imports, evidence, approvals, filings, outcome matches, billing exclusions, reversals, privileged access, retention jobs, and restore health. Report defect rates and corrective actions without exposing seller data.

## Recovery

Published recovery-time and recovery-point objectives require measured restore tests. Restore into an isolated environment, validate tenant boundaries and evidence hashes, reconcile jobs/events since the recovery point, obtain incident commander approval, and communicate status to affected sellers before resuming consequential work.
