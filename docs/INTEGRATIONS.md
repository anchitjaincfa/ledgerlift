# Integrations and capability policy

The capability registry in code is the display source of truth. This document defines the release evidence behind each label.

| Marketplace/capability | Status | Meaning |
|---|---|---|
| Amazon US FBA CSV/manual import | Pilot — onboarding; filing and billing gated | Seller exports approved files; LedgerLift validates and analyzes them after applicable gates |
| Amazon detection/evidence | Pilot — onboarding; filing and billing gated | Only enabled, versioned categories; human review required |
| Amazon filing | Pilot — onboarding; filing and billing gated | Named operator only after seller approval and filing launch gates |
| Amazon outcome matching/billing | Pilot — onboarding; filing and billing gated | Conservative matching; billing waits for accounting launch gates |
| Amazon SP-API sync | Beta waitlist | No production promise until authorization and security gates pass |
| Walmart workflows | Demo | Synthetic/sample data; no recovery commitment |
| TikTok Shop | Planned | Research only |
| eBay and Shopify | Planned | Research only |

## Status definitions

- **Pilot — onboarding; filing and billing gated:** onboarding may begin for the manual-import path; no filing or billing until its documented approvals pass. This is not general availability.
- **Import-only/operator-led:** LedgerLift prepares or records work, but a human acts in the marketplace.
- **Beta waitlist:** design or restricted validation may exist; production availability is not promised.
- **Demo:** product behavior with synthetic or representative data.
- **Planned:** roadmap intent with no delivery commitment.

## Amazon manual import contract

Each adapter declares report identity, accepted headers/aliases, locale/encoding, time semantics, required identifiers, money/quantity rules, schema version, limits, and validation fixtures. Unknown schemas fail visibly. Exact files are idempotent by tenant and hash. Raw inputs remain immutable; normalized observations link to source coordinates.

## Future SP-API requirements

Before production sync:

1. obtain Amazon application and role authorization for the precise marketplace and data;
2. complete legal and marketplace-policy review;
3. comply with Amazon data protection requirements;
4. implement OAuth authorization, encrypted token storage, rotation, revocation, and offboarding;
5. request least privilege and document every scope;
6. handle rate limits, restricted data, report scheduling, encryption, retries, and deletion;
7. validate against consenting gated-pilot accounts;
8. pass penetration, tenant-isolation, log-redaction, and incident-response checks;
9. update marketing labels only after release evidence is approved.

No seller secret or refresh token belongs in source control, logs, analytics, browser storage, support tickets, or demo fixtures.

## New marketplace template

A marketplace moves from planned to demo only with synthetic fixtures and honest labels. It moves to beta only with policy mapping, seller authorization, data-flow/threat-model updates, adapter contract, validation fixtures, operational owner, support runbook, deletion plan, and legal/security review. It becomes operational only after live-account acceptance, reconciliation and reversal tests, accounting approval, marketplace approval where required, and signed commercial terms.

## Official sources

Policies change and must be checked at case review time.

- [Amazon Seller Central: FBA inventory reimbursement policy](https://sellercentral.amazon.com/help/hub/reference/external/G200213130) (sign-in may be required)
- [Amazon Selling Partner API: Reports API use-case guide](https://developer-docs.amazon.com/sp-api/docs/reports-api-v2021-06-30-use-case-guide)
- [Amazon Selling Partner API: authorizing applications](https://developer-docs.amazon.com/sp-api/docs/authorizing-selling-partner-api-applications)
- [Amazon Selling Partner API: protecting Amazon API data](https://developer-docs.amazon.com/sp-api/docs/protecting-amazon-api-data)
- [Amazon Services Business Solutions Agreement](https://sellercentral.amazon.com/help/hub/reference/external/G1791) (sign-in may be required)

Seller Central policy text, account notices, and the signed seller agreement control when they conflict with this repository.
