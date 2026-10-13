# LedgerLift operating documentation

This directory defines the controlled pilot: what the product may claim, how the system is intended to work, who owns each decision, and what must be true before seller data or marketplace actions are allowed.

| Document | Purpose |
|---|---|
| [PRD](./PRD.md) | Users, scope, requirements, success measures |
| [Architecture](./ARCHITECTURE.md) | Components, trust boundaries, flows |
| [Threat model](./THREAT_MODEL.md) | Assets, abuse cases, mitigations |
| [Amazon playbook](./AMAZON_PLAYBOOK.md) | Operator procedure for the gated pilot |
| [Integrations](./INTEGRATIONS.md) | Capability truth table and approval needs |
| [Launch gates](./LAUNCH_GATES.md) | Evidence required before pilot stages |
| [Runbook](./RUNBOOK.md) | Daily operation and incident response |
| [Roadmap](./ROADMAP.md) | Sequenced expansion criteria |
| [Economics](./ECONOMICS.md) | Pricing, attribution, unit economics |
| [ADRs](./adr/) | Durable technical and product decisions |

## Truthful product boundary

Amazon US FBA CSV/manual import uses one public availability label: **Pilot — onboarding; filing and billing gated**. Any SP-API connection is beta until Amazon authorization, security review, and live-account validation are complete. Walmart is a demo surface. TikTok Shop, eBay, and Shopify capabilities are planned unless a later capability registry and release gate say otherwise.

The managed pilot fee is 20% of attributable posted cash and retroactive fee credits. Automatic reimbursements and inventory reinstatements are unconditionally excluded. Self-File customers choose either $49 per packet or the $99/month pilot during onboarding; the options do not stack. Published defaults come from `lib/config/pricing.ts`: attribution review is 6 months after closure, capped at 18 months after filing, with reversal credits tracked for 12 months. Signed terms and accounting approval control.

Any real-data pilot launch requires named legal, accounting, security, marketplace-policy, and operations approvals. This documentation is a plan and control record; it is not legal, tax, or accounting advice.
