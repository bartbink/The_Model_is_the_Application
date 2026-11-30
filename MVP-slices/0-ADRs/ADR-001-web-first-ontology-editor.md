# ADR-001 — Web-first Ontology Editor

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / v0.1

## Context

The Ontology Editor needs an implementation target for the MVP. The product is an IDE-style ontology workbench with multiple synchronized panels: Graph Context, Turtle, Express-G, hierarchy browsers, and validation. The team must choose whether to start as a desktop-native application or a web-based application.

The MVP needs:
- rapid iteration
- a multi-pane interactive UI
- strong support for code editing
- strong support for diagram rendering
- easy local development and deployment

## Decision

The Ontology Editor will be implemented as a **web-based application** for v0.1.

## Options Considered

### Option A — Desktop-native first
Pros:
- native desktop feel
- direct file-system integration
- possibly simpler local packaging later

Cons:
- slower UI iteration for MVP
- more framework lock-in early
- more friction when building modern reactive editor components

### Option B — Web-first
Pros:
- rapid iteration
- strong ecosystem for code editors and diagram rendering
- easy future deployment
- can later be wrapped as desktop if needed

Cons:
- browser/file integration may need some adaptation
- future desktop packaging becomes an extra step if desired

## Consequences

### Positive
- faster MVP delivery
- easier component-based UI work
- smoother experimentation with editor and diagram behavior

### Negative
- some desktop-specific behavior is deferred
- native file integration may be less direct at first

### Neutral / Follow-up
- desktop packaging remains possible later via wrapper or shell
- backend integration can be added incrementally

## Scope

This decision affects:
- frontend architecture
- deployment strategy
- technology selection
- persistence integration for v0.1

## Notes

This decision is about the MVP starting point, not a permanent rejection of desktop packaging.

## Related ADRs

- ADR-002 — Single-page IDE-style Workspace
- ADR-003 — Reactive Frontend State Architecture
- ADR-010 — Frontend-first MVP Deployment
