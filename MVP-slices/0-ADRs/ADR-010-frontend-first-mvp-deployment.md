# ADR-010 — Frontend-first MVP Deployment

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / deployment and runtime boundary

## Context

The MVP should prove the editor architecture as quickly as possible. Introducing a heavy backend dependency too early would slow development and distract from the core editor behaviors.

The MVP still needs save/load, validation, and reliable state handling, but not necessarily shared remote graph management.

## Decision

The MVP will use a **frontend-first deployment strategy** with minimal backend dependence.

Local or simple persistence workflows are sufficient for v0.1.

## Options Considered

### Option A — Backend-heavy from the start
Pros:
- can align early with future multi-user/server scenarios
- central persistence model

Cons:
- slows MVP delivery
- adds unnecessary complexity before core editor is proven
- harder local iteration

### Option B — Frontend-first MVP
Pros:
- rapid iteration
- focus on core editing architecture
- fewer moving parts

Cons:
- some future integration work deferred
- persistence abstractions must still be designed carefully

## Consequences

### Positive
- faster path to first working product
- clearer focus on editor core
- easier local development

### Negative
- remote collaboration/storage is deferred
- some server integration decisions remain open

### Neutral / Follow-up
- backend services can be added later behind persistence and validation interfaces
- this does not prevent future graph store integration

## Scope

This decision affects:
- deployment model
- persistence approach
- validation placement
- MVP infrastructure requirements

## Notes

Frontend-first does not mean backend-forbidden. It means backend is not a prerequisite for proving the MVP.

## Related ADRs

- ADR-001 — Web-first Ontology Editor
- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-012 — Layered Validation Pipeline
