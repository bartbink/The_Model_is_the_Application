# The Model is the Application

This repository contains the early specification and MVP prototype for a data-centric, model-driven application platform.

The central idea is simple: the information model is the application. Domain meaning should live in open, durable graph models instead of being trapped inside application code, database schemas, or one-off configuration.

## Project Goal

The long-term platform is built around a core information model expressed with RDF(S) and SHACL. Application behavior is derived from that model through application profiles.

The current implementation focuses on the first vertical slice: an Ontology Editor MVP. Its purpose is to prove that one canonical RDF graph can be edited through multiple synchronized views:

- a graph context editor for prefixes, base IRI, graph IRI, and metadata
- a Turtle source editor
- an Express-G graphical editor
- separate layout state for diagram positions

## Current Status

This is an early MVP workspace, not the full platform.

What exists now:

- project specification in `specification.md`
- MVP definition, use cases, backlog, acceptance criteria, technical architecture, and Express-G notation docs in `MVP-slices/1-OntologyEditorMVPDefinition/`
- architecture decision records in `MVP-slices/0-ADRs/`
- a React/Vite prototype in `MVP-slices/editor-app/`
- image assets for the onion architecture and Express-G shape library in `img/`

The prototype currently includes:

- IDE-like shell with top menu, left pane, center editor pane, right pane, and validation area
- tabbed editor area with Graph Context, Turtle, and Express-G tabs
- left Class Hierarchy pane based on `rdfs:subClassOf`, rooted at `rdfs:Resource`
- `Graph` and class selection in the hierarchy, where `Graph` shows the full Turtle/Express-G views and a class shows scoped Turtle/Express-G views
- Monaco-based Turtle editor with basic highlighting, diagnostics, and autocomplete
- N3-based Turtle parsing and serialization
- Zustand store for shared editor state
- React Flow based Express-G canvas
- Express-G class, datatype, page reference, property, and subclass rendering
- hierarchy-first Express-G layout with class boxes on the left and attributes on the right
- thick forked `rdfs:subClassOf` routing on the left side of class boxes
- SHACL `sh:xone` dimensions shown as bundled distinct class groups in the Class Hierarchy pane
- stable pastel hierarchy dot colors per distinct dimension
- dimension-aware Express-G subclass forks, with separate fork origins per dimension and a `1` distinctness mark on multi-class distinct forks
- namespace/reference pills that fall back to Turtle prefixes such as `PMR:`
- property connector rendering with lollipop ends
- localStorage persistence for Turtle text, graph context, and diagram layout

Several areas are still placeholders or partial implementations, including full validation, the property browser, SHACL validation, complete Express-G editing, save/load file workflows, and server-side persistence.

## Repository Structure

```text
.
├── AGENTS.md
├── README.md
├── specification.md
├── img/
│   ├── fig-onion-architecture.svg
│   └── express-g-shape-library.svg
└── MVP-slices/
    ├── 0-ADRs/
    ├── 1-OntologyEditorMVPDefinition/
    ├── SESSION_HANDOFF.md
    └── editor-app/
```

## Main Documents

- `specification.md` describes the full platform vision and architecture.
- `MVP-slices/1-OntologyEditorMVPDefinition/1-OntologyEditorMVPDefinition.md` defines the Ontology Editor MVP.
- `MVP-slices/1-OntologyEditorMVPDefinition/6-TechnicalArchitecture.md` explains the editor architecture.
- `MVP-slices/1-OntologyEditorMVPDefinition/7-Express-GRenderingAndInteractionSpecification.md` defines the MVP Express-G notation.
- `MVP-slices/0-ADRs/` records key architecture decisions.

## Architecture Summary

The platform follows an onion-style architecture:

1. Core Information Model: RDF(S) and SHACL graphs.
2. Translate, Map, and Cast: inference, validation, and graph transformations.
3. Application Profiles: narrow projections of the core model for specific uses.
4. Application Interfaces: editors, generated applications, visual tools, and persistence.

For the Ontology Editor MVP, the most important rule is:

```text
View -> canonical graph -> other views
```

Turtle and Express-G are views over the same graph. They should not become separate semantic models.

## Technology Stack

The current editor app uses:

- React
- TypeScript
- Vite
- Zustand
- Monaco Editor
- React Flow
- N3.js
- Allotment
- Lucide React

The long-term modelling stack is:

- RDF 1.1
- RDFS
- SHACL
- Turtle
- SPARQL
- Express-G
- graph-native persistence

## Running the Editor App

From the repository root:

```bash
cd MVP-slices/editor-app
npm install
npm run dev
```

Build the app:

```bash
cd MVP-slices/editor-app
npm run build
```

Run linting:

```bash
cd MVP-slices/editor-app
npm run lint
```

There is no test script defined yet in `package.json`.

## Key Design Rules

- The canonical in-memory RDF graph is the source of truth.
- Semantic edits should become triple additions or removals.
- Turtle and Express-G must synchronize through the graph.
- Diagram layout must stay separate from ontology semantics.
- Express-G automatic layout must not create crossing lines.
- Express-G class resources must render as class boxes, including resources typed through a custom class type such as `PMR:Class`.
- SHACL `sh:xone` groups represent distinct class dimensions.
- Distinct dimensions must stay visually bundled in the hierarchy and Express-G subclass routing.
- The Express-G `1` shown on a distinct subclass fork is a distinctness marker, not a property cardinality marker.
- Invalid Turtle must not overwrite the last valid graph state.
- Graph context is a first-class editable concern.
- Resource forms must be model-driven projections from RDF(S)/SHACL predicates, with selected resource IRI as the identity anchor.
- Hidden/collapsed form presentation state must persist outside the ontology graph, in a separate Form Presentation Graph.
- Application profiles may narrow the core model, but must not contradict it.

## Development Notes

The current app stores prototype state in browser `localStorage`.

Useful source locations:

- `MVP-slices/editor-app/src/core/graph/GraphEngine.ts`
- `MVP-slices/editor-app/src/core/layout/LayoutEngine.ts`
- `MVP-slices/editor-app/src/core/state/useEditorStore.ts`
- `MVP-slices/editor-app/src/components/editor/TurtleEditor.tsx`
- `MVP-slices/editor-app/src/components/context/GraphContextEditor.tsx`
- `MVP-slices/editor-app/src/components/expressg/ExpressGCanvas.tsx`

Before changing implementation code, read the relevant MVP document and ADR first. The intended architecture is already described in the repository.
