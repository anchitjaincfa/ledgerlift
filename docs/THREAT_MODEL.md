# Threat model

**Scope:** controlled Amazon US FBA CSV/manual-import pilot. Revisit before API sync, new marketplace, autonomous action, or material data expansion.

## Assets

Seller report files; normalized events; evidence and case decisions; marketplace case IDs and responses; posted financial outcomes; billing basis; user identity and authorization; API tokens if introduced; encryption keys; audit records; deletion evidence; product availability and reputation.

## Adversaries and failure actors

External attacker, malicious or compromised tenant user, over-privileged employee, compromised dependency or CI runner, forged/malformed report, accidental operator error, cross-tenant query bug, and marketplace response spoofing.

## Threats and required controls

| Threat | Example | Prevent/detect/respond |
|---|---|---|
| Cross-tenant disclosure | guessed object key or missing tenant predicate | opaque IDs; tenant context server-side; row/object isolation; negative isolation tests; alert and incident workflow |
| Malicious upload | CSV formula, oversized row, parser bomb, polyglot | allow-list; size/row/time limits; quarantine; malware scan; neutralize formulas on export; isolated parser |
| Evidence tampering | source or math edited after approval | immutable source/evidence snapshot; content hashes; append-only decision events; signed export manifest |
| Duplicate or ineligible filing | same loss represented in two reports | stable identity; conflict queries; prior-outcome checks; seller approval; final pre-submit checklist |
| Privilege escalation | analyst issues invoice or admin reads tenant | deny-by-default roles; server-side checks; step-up auth; time-bound support access; privileged audit alerts |
| Session/token theft | browser session or future SP-API refresh token stolen | secure cookies; MFA for privileged roles; token vault; rotation/revocation; no tokens in logs or client storage |
| Compromised managed operator | attacker or former operator uses Seller Central access to file, view, or alter cases | named least-privilege account; MFA; no shared credentials; recurring access review; immediate offboarding; session revocation; filing anomaly alert; seller and incident escalation |
| Outcome spoofing | fake screenshot or mismatched posting | prefer source report evidence; require posting identifiers/date/amount; accountant review for ambiguity |
| Billing manipulation | automatic reimbursement attributed to LedgerLift | exclusion checks; filing chronology; source lineage; preview; seller dispute window; reversal credits |
| Dependency/CI compromise | malicious package or workflow exfiltrates data | lockfile; least-privilege CI token; dependency review; pinned actions; secret scanning; protected production deploy |
| Denial of service | upload flood or pathological reconciliation | quotas; rate limits; bounded jobs; backpressure; circuit breakers; per-tenant isolation |
| Sensitive logging | report row/token appears in telemetry | structured allow-list logging; redaction tests; short operational retention; access control |
| Destructive admin action | deletion/export targets wrong tenant | explicit target display; step-up auth; two-person review for bulk actions; tombstone and completion evidence |

## Privacy and data protection

Document purpose and lawful basis with counsel; minimize fields; identify processors; define retention per contract and operational need; honor deletion/export requests subject to legal hold; prohibit production data in demos; complete vendor and cross-border review. Amazon API data, if used later, must comply with Amazon's data protection policy and application authorization terms.

## Abuse cases

- Uploading a competitor's reports: require seller authority attestation and tenant/account match.
- Filing inflated claims: deterministic calculations, evidence checklist, seller approval, operator training, and denial/reversal monitoring.
- Mining marketplace data for unrelated analytics: purpose limitation and approved metric allow-list.
- Using support impersonation to bypass approvals: no shared credentials; independent verification and audited access.
- Re-identifying data in demos: synthetic fixtures only.

## Managed Seller Central operator access

Before managed filing, each operator must use a named, least-privilege Seller Central account with MFA. Shared seller credentials are prohibited. The seller and LedgerLift operations owner approve access; security reviews active access on a defined cadence and after any role change. Offboarding revokes the account/session immediately and records evidence.

A suspected compromised operator is SEV-0: pause filing, revoke access and sessions, preserve the audit trail, identify cases viewed or changed, notify the seller and security/legal owners, follow Amazon's approved correction path, and require fresh authorization before resuming. Role separation between analyst, seller approver, operator, and accountant is mandatory.

## Security verification

Required before shadow pilot: threat-model review, access-control tests including cross-tenant negatives, upload fuzzing, dependency/secret scan, log-redaction test, backup/restore test, and deletion dry run.

Additional filing-pilot gates: MFA, privileged access review, incident tabletop, evidence integrity test, and seller authorization validation.

Additional API-sync gates: Amazon application approval, scope review, token-vault test, revocation test, data protection assessment, and external penetration test proportional to exposure.

## Residual risk and acceptance

Marketplace policy interpretation, imperfect report data, human submission error, late reversals, and false positive matching cannot be eliminated. Each requires a named risk owner, operating control, metric, and written acceptance. Product or engineering alone cannot accept legal, accounting, or marketplace-compliance risk.

## Official sources

Policies change and must be checked at case review time.

- [Amazon Seller Central: FBA inventory reimbursement policy](https://sellercentral.amazon.com/help/hub/reference/external/G200213130) (sign-in may be required)
- [Amazon Selling Partner API: Reports API use-case guide](https://developer-docs.amazon.com/sp-api/docs/reports-api-v2021-06-30-use-case-guide)
- [Amazon Selling Partner API: authorizing applications](https://developer-docs.amazon.com/sp-api/docs/authorizing-selling-partner-api-applications)
- [Amazon Selling Partner API: protecting Amazon API data](https://developer-docs.amazon.com/sp-api/docs/protecting-amazon-api-data)
- [Amazon Services Business Solutions Agreement](https://sellercentral.amazon.com/help/hub/reference/external/G1791) (sign-in may be required)

Seller Central policy text, account notices, and the signed seller agreement control when they conflict with this repository.
