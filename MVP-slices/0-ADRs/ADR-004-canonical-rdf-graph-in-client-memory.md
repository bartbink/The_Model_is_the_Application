# ADR-004 — Canonical RDF Graph in Client Memory

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / semantic core

## Context

The specification defines the editor around one canonical in-memory RDF graph with multiple synchronized views over it. The team must decide where the semantic source of truth lives during an editing session.

Possible candidates include:
- Turtle text
- diagram model
- server-side session
- client-side in-memory RDF graph

The product requires immediate synchronization between views and clear separation between semantic state and layout state.

## Decision

The semantic source of truth for an open ontology in v0.1 will be a **canonical in-memory RDF graph/dataset in client application memory**.

## Options Considered

### Option A — Turtle text as canonical
Pros:
- simple mental model initially
- direct source editing

Cons:
- poor fit for graphical editing
- hard to treat graph semantics cleanly
- diagram view becomes secondary and fragile

### Option B — Diagram model as canonical
Pros:
- direct fit for visual editing

Cons:
- poor fit for RDF semantics
- Turtle becomes a lossy export path
- strong risk of semantic distortion

### Option C — Client-side canonical RDF graph
Pros:
- matches the information model directly
- supports both Turtle and Express-G as projections
- enables uniform semantic patching

Cons:
- requires explicit graph engine/state layer
- serialization and parsing boundaries must be designed carefully

## Consequences

### Positive
- clean source of truth
- consistent semantic editing model
- direct fit for RDF-centered platform goals

### Negative
- graph engine becomes a critical component
- more up-front architecture than text-only editing

### Neutral / Follow-up
- server-side graph session can be introduced later without changing the conceptual model
- layout remains separate

## Scope

This decision affects:
- all semantic editing flows
- synchronization
- validation
- serialization
- save/load behavior

## Notes

This decision applies to v0.1 session state. It does not prevent future server synchronization or graph store integration.

## Related ADRs

- ADR-005 — View–Graph–View Synchronization Model
- ADR-006 — Semantic Changes as Triple Patches
- ADR-008 — Separate Layout Persistence
