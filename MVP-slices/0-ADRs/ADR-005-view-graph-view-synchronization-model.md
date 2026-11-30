# ADR-005 — View–Graph–View Synchronization Model

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / cross-view synchronization

## Context

The editor has at least three semantic editing surfaces:
- Graph Context
- Turtle
- Express-G

The specification states that synchronization should follow the pattern View → Graph → Other View. The implementation must make this explicit so that views do not mutate each other directly.

## Decision

All semantic synchronization will follow this rule:

**Editor/View → graph patch or state update → canonical graph/context state → derived views**

Views do not directly update each other.

## Options Considered

### Option A — Direct view-to-view synchronization
Pros:
- may be quick for isolated prototypes

Cons:
- high coupling
- inconsistent update logic
- difficult to reason about and test

### Option B — View → graph/context state → derived views
Pros:
- single synchronization path
- lower coupling
- easier testability

Cons:
- requires clear state boundaries and event propagation

## Consequences

### Positive
- predictable synchronization
- easier debugging
- easier future expansion with additional views

### Negative
- more initial plumbing
- requires discipline to prevent shortcut implementations

### Neutral / Follow-up
- Graph Context behaves like a first-class surface within the same principle
- layout updates follow the same pattern, but through layout state rather than semantic graph state

## Scope

This decision affects:
- Turtle editor integration
- Express-G command handling
- graph context editor
- browsers
- validation panel updates

## Notes

This ADR should be enforced in code review. Shortcut view-to-view update paths should be rejected.

## Related ADRs

- ADR-003 — Reactive Frontend State Architecture
- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-006 — Semantic Changes as Triple Patches
