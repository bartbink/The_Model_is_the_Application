# ADR-014 — Separate Express-G Notation Specification

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Documentation structure / diagram editor

## Context

The team must decide where to specify the actual Express-G visual vocabulary and interaction rules:
- directly in the MVP definition
- inside the technical architecture
- in a dedicated notation/rendering specification

The shape vocabulary includes:
- box types
- line/arrow styles
- label placement
- interaction rules
- layout behavior
- MVP subset boundaries

## Decision

The actual Express-G shapes and interaction semantics will be defined in a **separate Express-G Rendering & Interaction Specification**.

They will not be buried inside the MVP definition or the generic technical architecture document.

## Options Considered

### Option A — Put shape definitions in MVP definition
Pros:
- fewer documents

Cons:
- mixes product scope with notation details
- harder to evolve cleanly

### Option B — Put shape definitions in technical architecture
Pros:
- central technical document

Cons:
- mixes runtime architecture with notation vocabulary
- technical architecture becomes bloated

### Option C — Separate notation specification
Pros:
- clear boundary
- easier to evolve independently
- better fit for diagram editor implementation

Cons:
- one more document to maintain

## Consequences

### Positive
- cleaner documentation structure
- easier implementation handoff for diagram work
- better distinction between runtime architecture and notation vocabulary

### Negative
- requires discipline to keep cross-references up to date

### Neutral / Follow-up
- the technical architecture still defines the rendering/runtime model
- the notation spec defines the visual and interaction language

## Scope

This decision affects:
- documentation structure
- Express-G implementation planning
- backlog decomposition

## Notes

This ADR is about where the spec lives, not what the final Express-G subset contains.

## Related ADRs

- ADR-009 — SVG-Based Express-G Rendering for MVP
- ADR-013 — Vertical-slice-first Delivery Strategy
