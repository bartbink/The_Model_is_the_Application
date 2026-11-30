# ADR-011 — Last Valid Graph State Protection

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / failure handling

## Context

The Turtle editor and graph context editor both accept user input that may be temporarily invalid during editing. If invalid input immediately replaces semantic state, the editor can corrupt the working ontology or produce unstable synchronization.

## Decision

The editor will protect the **last valid semantic graph state** and will not replace it with invalid parse/context input.

## Options Considered

### Option A — Always apply current input directly
Pros:
- simpler immediate implementation

Cons:
- invalid input can corrupt state
- synchronization becomes unstable
- poor user trust

### Option B — Preserve last valid graph state
Pros:
- safer editing
- stable synchronization
- better recovery after mistakes

Cons:
- requires explicit distinction between current editor buffer and valid semantic state

## Consequences

### Positive
- invalid input becomes non-destructive
- validation UX becomes safer
- save logic can rely on known-good semantic state

### Negative
- editor must track transient invalid state separately
- some synchronization cases need careful handling

### Neutral / Follow-up
- this approach fits both Turtle syntax errors and invalid graph-context values
- future autosave must respect this rule

## Scope

This decision affects:
- Turtle editor
- graph context editor
- validation pipeline
- save behavior
- synchronization edge cases

## Notes

This is a safety and trust decision as much as a technical one.

## Related ADRs

- ADR-006 — Semantic Changes as Triple Patches
- ADR-007 — First-class Graph Context Editing
- ADR-012 — Layered Validation Pipeline
