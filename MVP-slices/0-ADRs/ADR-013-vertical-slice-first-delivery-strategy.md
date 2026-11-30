# ADR-013 — Vertical-slice-first Delivery Strategy

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** MVP planning

## Context

The project could begin with large up-front requirements and comprehensive notation coverage, or with a smaller implementation-ready package and a first working slice that proves the architecture.

The core risk of the product is not whether requirements can be written down. The core risk is whether the canonical graph, synchronization model, graph context, and separate layout persistence work together in practice.

## Decision

The project will follow a **vertical-slice-first delivery strategy**.

The first slice proves:
- graph context editing
- Turtle editing
- graph synchronization
- Express-G projection
- layout separation
- save/reload

## Options Considered

### Option A — Large PRD-first approach
Pros:
- can feel comprehensive
- delays architecture commitment pressure

Cons:
- slower learning
- high risk of modeling documents without proving system behavior

### Option B — Vertical-slice-first
Pros:
- early proof of architecture
- faster feedback
- lower risk of abstract over-planning

Cons:
- requires disciplined scope control
- some later requirements remain provisional

## Consequences

### Positive
- earlier working software
- faster discovery of integration issues
- better grounding for future documents and tickets

### Negative
- requires careful MVP boundary management
- some documentation may evolve as learning happens

### Neutral / Follow-up
- requirements documents still exist, but they support implementation rather than replacing it

## Scope

This decision affects:
- planning
- backlog prioritization
- milestone definition
- demo expectations

## Notes

The first meaningful demo is: create/edit graph context, add class in Turtle, see Express-G update, move node, save, reopen.

## Related ADRs

- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-005 — View–Graph–View Synchronization Model
- ADR-008 — Separate Layout Persistence
