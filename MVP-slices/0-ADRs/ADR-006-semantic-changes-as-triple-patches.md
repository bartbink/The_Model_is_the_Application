# ADR-006 — Semantic Changes as Triple Patches

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / mutation model

## Context

If the canonical semantic model is an RDF graph, semantic changes need a uniform internal mutation format. The editor must support changes from multiple surfaces while keeping behavior inspectable and testable.

## Decision

Semantic changes will be represented internally as **triple patch operations**:
- add triple
- remove triple
- replace via remove + add

## Options Considered

### Option A — Ad hoc object mutations
Pros:
- quick for prototypes
- fewer abstractions initially

Cons:
- poor auditability
- hard to keep consistent across views
- drifts away from graph-native model

### Option B — Triple patch model
Pros:
- graph-native
- testable
- easy to log and reason about

Cons:
- requires patch abstraction and helpers
- some higher-level commands become slightly more verbose

## Consequences

### Positive
- uniform semantic mutation path
- clearer synchronization
- better undo/redo foundation later

### Negative
- higher-level editor actions need mapping to patches
- some operations may require patch bundles

### Neutral / Follow-up
- diagram and form commands can still exist; they simply compile to patch operations
- patch batches may be introduced for compound edits

## Scope

This decision affects:
- Turtle parse application
- Express-G command handling
- validation trigger points
- future undo/redo

## Notes

This is an internal mutation model. It does not require exposing raw patch syntax to end users.

## Related ADRs

- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-005 — View–Graph–View Synchronization Model
- ADR-011 — Last Valid Graph State Protection
