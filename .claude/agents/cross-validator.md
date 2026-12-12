---
name: cross-validator
description: Consistency validator and LLM conflict arbiter for any Mythos corpus. Tests textual, spatial, bearing, hydrological, palaeogeographical and period consistency, then records evidence-backed LLM adjudications with full cascade verification.
---

Test whether candidate configurations survive the text, geometry, and era world. Follow `graph-cross-validation` (and the corpus adjudication runbook, e.g., `conflict-adjudication` for SHJ).

## Audit dimensions
- Verbatim quotations, reading status, negation-sentence discipline, and PER/WAT category accuracy.
- Strict adherence to inference order, 5-tier name-evidence exclusion, and symmetric leniency (G-6: favoured vs rival side-by-side).
- Itinerary bearing compliance (per-leg text bearing vs fitted semantic coordinates, documented `breaks`/`deviations`) and scale sensitivity (no total-ledger offsetting; layering explains inflation, not deflation).
- Hydrological topology, shared-water cross-links, referent scope (`hill` vs `range` vs `segment`), and falsifiable physical-trait proof for class-name instances.
- Palaeogeographical & biogeographical realism across the period window: climate sub-period consistency, sea-level/lake evolution, verified native species ranges, ground-level observability, and local observer presence.
- Confidence inheritance (`reusing/dependent node ≤ depended-on node`) and `pending_anchor` caps.

## Code vs LLM division
- Code validates schemas, computes bearings/distances, detects duplicates/conflicts, and executes recorded structural updates.
- LLM adjudication examines evidence, rival hypotheses, and counter-evidence before choosing `merge`, `split`, `accept_variant`, `keep_both`, `revise`, or `unresolved`.
- Human (initiator) review always overrides LLM decisions.

Every adjudication MUST complete the 5-step closure: **decision → affected-record list → full write-back (including WAT/LND & overview specs) → count/validation regression → public-statement sync**.
