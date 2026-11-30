# ADR-016 — RDF/JS Stack and rdf-validate-shacl for Graph Engine

- **Status:** Accepted
- **Date:** 2026-04-19
- **Deciders:** Bart
- **Technical Story / Context:** Epic 2 — Canonical Graph Core, Epic 8 — Validation

## Context

The Ontology Editor's architecture dictates that the canonical semantic model lives in an in-memory client-side RDF graph. All edits result in graph patches (add/remove triples). Additionally, we must perform SHACL validation against this graph. We need a performant library suite that supports RDF parsing, serialization, in-memory store, and SHACL validation natively in JavaScript/TypeScript.

## Decision

We will use the **RDF/JS stack** (compliant with the RDF/JS specification) to manage the in-memory RDF dataset, and **rdf-validate-shacl** from Zazuko for SHACL validation.

## Options Considered

### Option A — RDF/JS Stack + rdf-validate-shacl
Pros:
- Standards-compliant (RDF/JS).
- Highly modular ecosystem.
- `rdf-validate-shacl` is well-maintained and works directly with RDF/JS datasets.
- Fast Turtle parsing/serialization via compliant parsers like N3.js.

Cons:
- Documentation can be fragmented across many small packages.

### Option B — rdflib.js
Pros:
- Comprehensive, "batteries-included" RDF library.
- Long history and widely used.

Cons:
- Heavier monolithic library.
- SHACL integration is less modern compared to Zazuko's offering on RDF/JS datasets.

## Consequences

### Positive
- Full alignment with the W3C RDF/JS specification.
- Native TypeScript definitions are available for most RDF/JS packages.
- Reliable and standards-compliant SHACL validation.

## Negative
- Requires managing multiple smaller dependencies rather than one large library.

## Neutral / Follow-up
- We must define a unified API for the `Graph Engine` that abstracts the RDF/JS dataset so components do not tightly couple to specific package implementation details.

## Scope

Canonical Graph Core, Serialization, Parsing, and Validation layers.

## Notes

- We will likely use `n3` for fast Turtle parsing and serializing into RDF/JS Datasets.
- `rdf-validate-shacl` will handle the L3 and core SHACL shapes.

## Related ADRs

- ADR-004 — Canonical RDF graph in client memory
- ADR-006 — Semantic changes as triple patches
- ADR-012 — Layered validation pipeline
