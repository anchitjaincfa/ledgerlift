# Launch gates

A green build is necessary but insufficient. The release owner records approver, date, evidence link, exceptions, expiry, and rollback owner for every applicable gate.

## Stage 0 — synthetic demo

- [ ] Product copy and capability labels match the registry.
- [ ] Demo data is synthetic and contains no production identifiers.
- [ ] Unit, type, build, accessibility, responsive, and browser checks pass.
- [ ] Calculator labels the range, rate assumptions, and non-guarantee.
- [ ] Pricing states the exact 20% basis and both exclusions.
- [ ] Security page makes no certification or audit claim.
- [ ] Dependency, secret, and license scans pass.
- [ ] Preview deployment contains no production credentials.

## Stage 1 — shadow pilot with real exports, no filing

- [ ] Legal approves service scope, seller authorization, privacy terms, disclaimers, subprocessors, and data location.
- [ ] Marketplace-policy owner approves export handling and enabled analysis categories.
- [ ] Security approves threat model, tenant isolation, upload controls, encryption, access review, logging/redaction, backup/restore, and deletion dry run.
- [ ] Operations approves analyst training, evidence checklist, quality sampling, support path, and pause procedure.
- [ ] Seller signs pilot terms and identifies account, approvers, retention, and secure transfer channel.
- [ ] Each report adapter passes representative account fixtures and schema-failure tests.
- [ ] Production environment, monitoring, ownership, on-call, and recovery objectives are documented.

## Stage 2 — managed filing pilot

All Stage 1 gates plus:

- [ ] Counsel approves representation, communications, authorization, and marketplace terms.
- [ ] Seller designates who may approve and who submits.
- [ ] Operations completes supervised filing rehearsal and duplicate-conflict drill.
- [ ] Mandatory analyst, seller approver, operator, and accountant separation of duties is enforced.
- [ ] Every enabled category has current policy source, eligibility tests, evidence minimums, and disable switch.
- [ ] Every managed operator uses a named least-privilege Seller Central account with MFA; shared credentials are prohibited.
- [ ] Operator access review, session revocation, immediate offboarding, and compromised-operator response pass a drill.
- [ ] Incident tabletop and evidence-integrity test pass.
- [ ] Daily deadlines, queue limits, escalation, and kill switch have named owners.

## Stage 3 — billing

All Stage 2 gates plus:

- [ ] Accounting approves revenue recognition, sales-tax treatment, invoice language, credit/reversal handling, and ledger mapping.
- [ ] Commercial terms define attribution window, chronology, dispute process, currency, taxes, and termination.
- [ ] The unconditional automatic-reimbursement and inventory-reinstatement exclusions pass a sample audit.
- [ ] End-to-end dry run traces case → approval → filing → source posting → invoice line → reversal credit.
- [ ] Seller can inspect and dispute invoice preview before issuance.
- [ ] Self-File entitlement and cancellation behavior are tested separately.

## Stage 4 — Amazon API beta

- [ ] Amazon application authorization and any required marketplace approval are complete.
- [ ] Legal and security approve updated data flow and Amazon data-protection obligations.
- [ ] Scopes are least-privilege; token vault, rotation, revocation, and offboarding tests pass.
- [ ] Live consenting accounts pass completeness, latency, rate-limit, retry, and reconciliation tests.
- [ ] External security assessment is complete where required.
- [ ] Manual-import fallback and connection-status communication are operational.

## Stop conditions

Immediately pause affected imports/rules/filing/billing for suspected cross-tenant access, lost authorization, compromised credentials, material policy uncertainty, unexplained duplicate filing, evidence-integrity failure, systematic attribution error, missed reversal credit, or a marketplace/legal instruction to stop. Only the accountable gate owner may resume after evidence-backed remediation.
