# ADR-009 — SVG-Based Express-G Rendering for MVP

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / diagram rendering

## Context

The Express-G editor requires a rendering technology for class boxes, relations, labels, selection states, and drag interactions. The MVP needs clarity, debuggability, and straightforward interaction handling more than extreme rendering scale.

## Decision

The Express-G editor will use **SVG-based rendering** for the MVP.

## Options Considered

### Option A — HTML/CSS composition
Pros:
- easy for simple boxes
- familiar DOM styling

Cons:
- awkward for connectors and diagram semantics
- less natural for graph diagrams

### Option B — SVG rendering
Pros:
- strong fit for boxes and connectors
- DOM-inspectable
- simpler interactive debugging
- good for MVP-scale diagrams

Cons:
- may need optimization for very large diagrams later

### Option C — Canvas/WebGL
Pros:
- better scaling potential for large scenes
- high rendering performance

Cons:
- more complex interaction handling
- harder debugging for MVP
- higher implementation cost early

## Consequences

### Positive
- good balance for MVP
- easier selection/hover/label behavior
- easier to inspect and debug

### Negative
- future scale limits may appear with large diagrams
- some advanced routing/performance features may require rework later

### Neutral / Follow-up
- rendering abstraction should avoid locking the whole editor to SVG forever
- later migration remains possible if scale justifies it

## Scope

This decision affects:
- Express-G editor implementation
- interaction model
- rendering performance expectations
- test strategy for diagram UI

## Notes

This ADR concerns rendering technology only. The Express-G shape vocabulary is specified separately.

## Related ADRs

- ADR-003 — Reactive Frontend State Architecture
- ADR-008 — Separate Layout Persistence
- ADR-014 — Separate Express-G Notation Specification
