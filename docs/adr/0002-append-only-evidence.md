# ADR 0002: Append-only evidence and decisions

**Status:** accepted

## Context

Recovery cases can change after new reports, policy updates, marketplace replies, partial outcomes, and reversals. Overwriting a case destroys the explanation that supported an earlier action.

## Decision

Raw imports and approved evidence snapshots are immutable. Rule evaluations, review decisions, approvals, filing records, outcome matches, and billing decisions create versioned events with actor, time, reason, and input references. Corrections supersede; they do not erase.

## Consequences

Storage and query logic are more complex, and privacy retention needs deliberate treatment. The system can reproduce past decisions, invalidate stale approvals, audit billing, and explain reversals. Sensitive data remains subject to approved minimization and retention rules; “append-only” is not a claim of infinite retention.
