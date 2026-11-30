# ADR-007 — First-class Graph Context Editing

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / graph context

## Context

A graph does not consist only of ontology payload. It also has graph-level declarations and metadata such as:
- prefixes
- base IRI
- graph IRI
- metadata like label, version, and status

If these are editable only as raw source text, the editor will feel incomplete and graph management will remain hidden.

## Decision

Graph context will be treated as a **first-class editable concern** with its own UI surface.

The editor will explicitly distinguish:
- graph context/header
- ontology payload
- diagram layout

## Options Considered

### Option A — Edit graph context only in raw Turtle
Pros:
- less UI work initially
- no separate graph context surface required

Cons:
- poor usability
- hides graph management concerns
- weak support for validation and metadata editing

### Option B — Dedicated graph context editing surface
Pros:
- clearer UX
- easier validation
- better fit for named graph management

Cons:
- extra UI and state modeling work

## Consequences

### Positive
- prefixes and metadata become manageable
- graph header concerns are not buried in raw syntax
- better support for serialization and validation

### Negative
- one more editor module to build
- synchronization rules must include graph context behavior

### Neutral / Follow-up
- raw Turtle remains available
- graph context model may later align with richer graph catalog behavior

## Scope

This decision affects:
- workspace tabs/panels
- serialization
- autocomplete
- metadata editing
- validation

## Notes

This ADR is especially important because graph context is structurally different from ontology payload and should remain explicit in the product.

## Related ADRs

- ADR-005 — View–Graph–View Synchronization Model
- ADR-008 — Separate Layout Persistence
- ADR-009 — SVG-Based Express-G Rendering for MVP
