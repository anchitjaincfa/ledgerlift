# LedgerLift state machines

## Discrepancy lifecycle

~~~mermaid
stateDiagram-v2
  [*] --> candidate
  candidate --> maturing: start_maturity
  candidate --> self_resolved: self_resolve
  candidate --> suppressed: suppress
  maturing --> claimable: become_claimable
  maturing --> self_resolved: self_resolve
  maturing --> suppressed: suppress
  maturing --> expired: expire
  claimable --> in_claim: open_claim
  claimable --> self_resolved: self_resolve
  claimable --> suppressed: suppress
  claimable --> expired: expire
  in_claim --> claimable: release_claim
  in_claim --> self_resolved: self_resolve
  in_claim --> rejected: reject
  in_claim --> recovered: recover
~~~

Terminal discrepancy states are self_resolved, suppressed, expired, rejected,
and recovered. A discrepancy entering in_claim must reference a claim. A
pre-filing withdrawal releases it to claimable while the policy window remains
open; after the deadline the linked lifecycle closes it as expired.

## Claim workflow

~~~mermaid
stateDiagram-v2
  [*] --> draft
  draft --> ready: prepare
  ready --> filed: file
  filed --> awaiting_marketplace: marketplace_acknowledge
  filed --> accepted: accept
  filed --> denied: deny
  awaiting_marketplace --> accepted: accept
  awaiting_marketplace --> denied: deny
  draft --> withdrawn: withdraw
  ready --> withdrawn: withdraw
  filed --> withdrawn: withdraw
  awaiting_marketplace --> withdrawn: withdraw
~~~

Settlement is derived from posted cash and reversals. It is deliberately not a
claim state. An accepted claim may still be pending, partially paid, paid,
partially reversed, or fully reversed.
