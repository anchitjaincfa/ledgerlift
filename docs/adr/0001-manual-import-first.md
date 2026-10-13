# ADR 0001: Manual import before marketplace API sync

**Status:** accepted for pilot

## Context

API sync improves freshness but adds authorization, token custody, rate limits, restricted-data duties, revocation, policy review, and operational failure modes. The value and evidence model must be validated first.

## Decision

Use seller-provided Amazon US FBA CSV/manual import as the operational pilot path. Preserve report identity, period, export metadata, file hash, immutable source, validation result, and row lineage. Label SP-API sync beta and gate it separately.

## Consequences

Onboarding has more seller effort and data can be stale. In return, access is narrower, failures are visible, deletion is simpler, and detection/reconciliation assumptions can be tested before long-lived credentials exist. The adapter boundary must allow API-acquired reports later without changing evidence semantics.
