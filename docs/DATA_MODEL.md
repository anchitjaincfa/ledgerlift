# LedgerLift data model

LedgerLift preserves a traceable chain from source row to discrepancy, claim,
settlement, fee, and journal entry.

| Entity | Stable identity | Important invariants |
| --- | --- | --- |
| Import row | file checksum + row number | Parsed once; raw source remains addressable |
| Discrepancy | generated discrepancy ID | Positive quantity; independent lifecycle |
| Claim | generated claim ID + optional marketplace case ID | Claim workflow is independent of settlement |
| Settlement | marketplace transaction ID | Exact case ID + FNSKU + quantity may auto-attribute |
| Fee state | claim item key | 20% of cumulative attributable net cash |
| Journal entry | event ID | Balanced and idempotent |
| Lineage edge | from + to + relation | Both endpoint nodes must exist |

Managed fees apply only to attributable posted cash. Automatic reimbursements
and inventory reinstatements remain nonbillable. A cash reversal reduces
cumulative attributable recovery and emits a negative fee delta (a fee credit).
Calculating the fee from the cumulative item balance avoids penny drift when one
recovery is split across multiple settlements.

Every write-side function accepts a stable event ID. Replaying the same event
returns the existing state; reusing an event ID with different semantics raises
an idempotency conflict.
