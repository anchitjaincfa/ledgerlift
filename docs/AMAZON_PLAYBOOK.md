# Amazon US FBA recovery playbook

**Operational path:** seller-provided CSV/manual import.  
**Audience:** trained pilot analysts, seller approvers, operators, and accountants.

## Authority and policy check

Before handling real data, confirm signed seller authorization, permitted services, marketplace/account identifiers, allowed report periods, retention terms, and named approvers. Before every filing, open the current Seller Central policy and account-specific notice. Record the URL, access date, policy version or snapshot, category, eligibility window, and required evidence.

Never share seller credentials. Before filing, each operator must have a named least-privilege Seller Central account with MFA, current seller authorization, recurring access review, and immediate offboarding. A suspected compromised operator pauses filing and triggers the SEV-0 runbook.

## Intake checklist

1. Verify tenant, legal seller, Amazon account/merchant identifier, US marketplace, reporting timezone, and period.
2. Confirm the exporter is authorized and transport is approved.
3. Request only the report families needed for enabled rules. Examples may include inventory adjustments, reimbursement, inventory ledger, inbound shipment/receiving, customer returns, removal, and fee/transaction reports.
4. Record Seller Central report name, generated-at time, period, filters, and file hash.
5. Quarantine and validate; do not repair a source file in place.
6. Review unusable rows, overlapping periods, gaps, and duplicates with the seller.

Report names and availability change. The Reports API guide is a reference, but Seller Central UI and the seller's account determine the export available to the manual pilot.

## Candidate procedure

For each candidate:

- identify category, affected units/fees, event date, eligibility window, and proposed amount;
- link every material fact to exact source rows and import hashes;
- show joins across SKU/FNSKU/ASIN/shipment/order identifiers without treating a weak join as proof;
- check prior reimbursements, credits, inventory reinstatements, reversals, open cases, removals, disposals, and prior rejections;
- record the versioned rule and current policy basis;
- request missing invoices or ownership/value evidence through the approved channel;
- downgrade to monitor/reject when competing explanations remain.

Supported categories must be enabled individually after sample validation. A category appearing in the UI does not imply eligibility.

## Approval and filing

The analyst completes the evidence checklist and recommends file, monitor, or reject. The seller approver sees the category, amount, evidence, exclusions, policy basis, uncertainty, and submission text. Approval expires if evidence, amount, policy, or conflicts materially change.

Immediately before submission, the operator repeats the conflict check and confirms the approval. The operator submits through Seller Central, records the case ID, timestamp, account, exact text, attachments, and deadline, then stores marketplace responses without altering the originals. No batch or autonomous filing is allowed in the pilot.

## Follow-up

Use Amazon's current case workflow and response times. Do not create duplicate cases to accelerate a response. Route requests for more evidence back to the analyst and seller. Escalations require an allowed policy route, proportional evidence, and operator sign-off.

## Outcomes and reconciliation

Outcomes are not all cash:

- **posted cash reimbursement:** candidate for attribution and billing;
- **retroactive fee credit:** candidate for attribution and billing;
- **inventory reinstatement:** resolved, excluded from contingency fee;
- **automatic reimbursement:** always excluded from contingency fee, without exception;
- **denied/closed/no value:** no fee;
- **partial or ambiguous:** accountant review;
- **reversal:** reopen reconciliation and create a billing credit under the signed terms.

Match using case ID where available, affected identifiers, amount, currency, posting date, category, and chronology. Never force a match to clear a queue.

## Quality review

Weekly sampling checks evidence completeness, correct policy version, duplicate avoidance, approval validity, filing accuracy, response age, matching precision, exclusion accuracy, and reversals. Pause a rule or operator when defects exceed the approved threshold.

## Official sources

Policies change and must be checked at case review time.

- [Amazon Seller Central: FBA inventory reimbursement policy](https://sellercentral.amazon.com/help/hub/reference/external/G200213130) (sign-in may be required)
- [Amazon Selling Partner API: Reports API use-case guide](https://developer-docs.amazon.com/sp-api/docs/reports-api-v2021-06-30-use-case-guide)
- [Amazon Selling Partner API: authorizing applications](https://developer-docs.amazon.com/sp-api/docs/authorizing-selling-partner-api-applications)
- [Amazon Selling Partner API: protecting Amazon API data](https://developer-docs.amazon.com/sp-api/docs/protecting-amazon-api-data)
- [Amazon Services Business Solutions Agreement](https://sellercentral.amazon.com/help/hub/reference/external/G1791) (sign-in may be required)

Seller Central policy text, account notices, and the signed seller agreement control when they conflict with this repository.
