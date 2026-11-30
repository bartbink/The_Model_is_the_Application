# ADR-008 — Separate Layout Persistence

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / diagram layout

## Context

The specification requires that Express-G layout data be stored separately from ontology semantics. Diagram positions, page assignments, and routing hints are presentation concerns, not ontology meaning.

Mixing layout with the ontology graph would violate the architecture and pollute semantic content.

## Decision

Diagram layout will be stored in a **separate layout graph/state and separate persistence unit** from ontology semantics.

## Options Considered

### Option A — Store layout inside ontology graph
Pros:
- fewer persistence units
- simpler save model initially

Cons:
- mixes presentation and meaning
- pollutes ontology content
- violates architectural rule

### Option B — Separate layout persistence
Pros:
- clean separation of concerns
- protects ontology meaning
- easier to evolve diagram presentation independently

Cons:
- adds an extra persistence model
- requires coordinated save/reload

## Consequences

### Positive
- semantic purity is preserved
- layout can evolve independently
- movement of nodes remains non-semantic by design

### Negative
- save/load logic becomes slightly more complex
- more testing required for round-trip persistence

### Neutral / Follow-up
- UI may still present save as one user action while keeping the architecture separate
- layout schema can evolve without changing ontology payload

## Scope

This decision affects:
- Express-G editor
- save/load
- undo/redo modeling
- persistence testing

## Notes

This ADR should be treated as a hard rule in implementation and review.

## Related ADRs

- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-007 — First-class Graph Context Editing
- ADR-009 — SVG-Based Express-G Rendering for MVP
