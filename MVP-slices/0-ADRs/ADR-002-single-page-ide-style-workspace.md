# ADR-002 — Single-page IDE-style Workspace

- **Status:** Accepted
- **Date:** 2026-04-18
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / workspace shell

## Context

The editor is intended to resemble tools like TopBraid Composer and Protégé in structure: multiple panes, continuous context, and synchronized views. The product is not a sequence of separate pages but one working environment where the user moves between panels and tabs while the open ontology remains loaded.

A page-based architecture would make synchronization and continuity harder.

## Decision

The Ontology Editor will be implemented as a **single-page IDE-style workspace**.

## Options Considered

### Option A — Multi-page navigation model
Pros:
- simpler routing model
- conventional web app structure

Cons:
- poor fit for synchronized editors
- awkward context switching
- harder to maintain a persistent loaded graph and multi-pane coordination

### Option B — Single-page IDE-style workspace
Pros:
- good fit for editor workflows
- persistent shared state
- natural support for synchronized panes and tabs

Cons:
- more complex client-side state management
- requires stronger frontend architecture discipline

## Consequences

### Positive
- continuous editing experience
- easier synchronization between panes
- better fit for ontology authoring workflows

### Negative
- larger frontend state surface
- more responsibility in client application code

### Neutral / Follow-up
- routing can still exist for project/session entry points
- internal panel navigation becomes the dominant UX model

## Scope

This decision affects:
- workspace shell
- state management
- view composition
- synchronization mechanics

## Notes

This is a workspace decision, not a statement about deployment topology.

## Related ADRs

- ADR-001 — Web-first Ontology Editor
- ADR-003 — Reactive Frontend State Architecture
- ADR-004 — Canonical RDF Graph in Client Memory
