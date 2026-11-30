# ADR-015 — React as the Frontend Framework

- **Status:** Accepted
- **Date:** 2026-04-19
- **Deciders:** Bart
- **Technical Story / Context:** Epic 1 — Workspace Shell

## Context

The Ontology Editor requires a robust component-based reactive frontend framework to support a complex, stateful IDE-style single-page application (SPA). We need a framework with a strong ecosystem for complex state management, text editor integrations (like Monaco), and SVG diagram manipulation.

## Decision

We will use **React** as the frontend framework for the Ontology Editor MVP.

## Options Considered

### Option A — React
Pros:
- Industry standard for complex SPAs.
- Massive ecosystem (e.g., React Flow, Monaco Editor wrappers).
- Excellent TypeScript support.
- Well-suited for reactive updates based on the in-memory graph state.

Cons:
- Can require complex state management solutions for deeply nested components.

### Option B — Vue
Pros:
- Very approachable reactive system.
- Good component structure.

Cons:
- Ecosystem for complex IDE components (like Monaco) is slightly less mature than React's.

### Option C — Svelte
Pros:
- No virtual DOM, excellent performance.
- Less boilerplate.

Cons:
- Smaller ecosystem compared to React.

## Consequences

### Positive
- Easy to find libraries for split panes, text editors, and SVG canvas interactions.
- Strong TypeScript integration out of the box.

### Negative
- We will need to be careful with render cycles when the canonical graph updates to prevent performance bottlenecks.

### Neutral / Follow-up
- We must select a state management strategy (e.g., Context API, Zustand, or Redux) to bridge the graph event bus to React components.

## Scope

Frontend UI and component architecture.

## Notes

The MVP will be bootstrapped using Vite with React + TypeScript.

## Related ADRs

- ADR-003 — Reactive frontend state architecture
- ADR-010 — Frontend-first MVP deployment
