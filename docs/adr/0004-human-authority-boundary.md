# ADR 0004: Humans retain filing and billing authority

**Status:** accepted for pilot

## Context

Detection can automate repetitive joins, but marketplace filings and invoices have contractual, reputational, and financial consequences. Confidence scores cannot resolve policy ambiguity or grant seller authority.

## Decision

LedgerLift may validate, detect, calculate, draft, prioritize, and suggest. A qualified analyst reviews evidence; the seller approves filing; a trained operator submits through the approved path; an accountant approves attributable invoice lines. No autonomous filing or invoice issuance in the pilot.

## Consequences

Throughput is constrained by review capacity and role design. The product must make review fast without hiding evidence, support expiring approvals, record overrides, and provide pause switches. Any future automation expansion requires a new ADR, risk review, marketplace approval, monitored rollout, and rollback path.
