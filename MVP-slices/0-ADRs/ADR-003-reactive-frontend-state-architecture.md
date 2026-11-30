# ADR-003 — Reactive Frontend State Architecture

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / state model

## Context

The editor contains multiple synchronized views over the same ontology:
- Graph Context editor
- Turtle editor
- Express-G editor
- class browser
- property browser
- validation panel

Manual view-to-view synchronization would be fragile and hard to maintain. The architecture needs a predictable way to propagate state changes across the workspace.

## Decision

The frontend will use a **reactive state architecture** in which UI surfaces render from shared application state and update automatically when state changes.

## Options Considered

### Option A — Imperative/manual synchronization
Pros:
- can seem simple for very small prototypes
- fewer initial abstractions

Cons:
- synchronization bugs scale quickly
- hard to reason about when multiple panels are involved
- brittle under ongoing development

### Option B — Reactive shared state architecture
Pros:
- predictable updates
- cleaner synchronization
- good fit for multi-pane editors

Cons:
- requires more deliberate state modeling
- may feel heavier at the start

## Consequences

### Positive
- cleaner view consistency
- easier integration of browsers, validation, and selection sync
- architecture matches the editor’s multi-view nature

### Negative
- demands discipline around state ownership
- can create complexity if state domains are not separated well

### Neutral / Follow-up
- specific framework/store choice remains an implementation detail
- derived selectors/projections should be used to avoid unnecessary recomputation

## Scope

This decision affects:
- frontend component model
- graph synchronization
- validation updates
- selection propagation
- persistence indicators

## Notes

Reactive does not mean every keystroke must fully recompute the whole application. Debouncing and scoped updates remain important.

## Related ADRs

- ADR-002 — Single-page IDE-style Workspace
- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-005 — View–Graph–View Synchronization Model
