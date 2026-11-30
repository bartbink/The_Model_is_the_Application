# ADR-012 — Layered Validation Pipeline

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / validation

## Context

The editor needs validation at different levels:
- graph context correctness
- Turtle syntax correctness
- ontology semantic correctness via SHACL

Treating these as one undifferentiated error stream would reduce clarity and make troubleshooting harder.

## Decision

The editor will use a **layered validation pipeline** with at least three levels:
1. graph context validation
2. Turtle syntax validation
3. SHACL validation

## Options Considered

### Option A — Single undifferentiated validation stage
Pros:
- less architecture at first

Cons:
- unclear source of errors
- poor debugging and UX
- weak separation of concerns

### Option B — Layered validation
Pros:
- clearer diagnostics
- better UX
- easier module boundaries

Cons:
- requires normalization across layers
- slightly more architecture

## Consequences

### Positive
- clearer error attribution
- easier navigation and fixing
- supports graph-context-first-class approach

### Negative
- validation module must unify different result types
- more testing across validation boundaries

### Neutral / Follow-up
- severity normalization should be standardized
- SHACL may later become incremental or server-assisted if needed

## Scope

This decision affects:
- validation panel
- Graph Context editor
- Turtle editor
- save readiness
- testing strategy

## Notes

The validation panel should present a unified view even though the internal stages remain layered.

## Related ADRs

- ADR-007 — First-class Graph Context Editing
- ADR-010 — Frontend-first MVP Deployment
- ADR-011 — Last Valid Graph State Protection
