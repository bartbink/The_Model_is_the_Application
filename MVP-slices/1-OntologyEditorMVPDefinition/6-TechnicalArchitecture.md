# Technical Architecture

Ontology Editor v0.1

This document defines the technical architecture for the first implementation of the Ontology Editor MVP. It turns the product and interaction requirements into concrete engineering choices.

It is aligned with the platform specification’s core editor architecture: a TopBraid/Protégé-like workspace, a canonical in-memory RDF graph, synchronized Turtle and Express-G editing modes, explicit graph context/header editing, and separate layout graph persistence.  ￼

⸻

## 1. Purpose

The purpose of this document is to specify:

* that the editor is web-based
* that the UI is reactive
* where state lives
* how synchronization works
* how Turtle, graph state, and Express-G interact
* how validation and persistence are structured
* what technical boundaries apply to v0.1

This document describes how the system is built, not the user-facing requirements.

⸻

## 2. Architectural Summary

The Ontology Editor v0.1 is a web-based single-page application with a reactive frontend architecture.

At the center of the application is a canonical in-memory RDF graph state. All semantic editing flows through that graph.

The application has three major editing surfaces:

1. Graph Context Editor
    For prefixes, base IRI, graph IRI, and graph metadata.
2. Turtle Editor
    For direct source-level ontology editing.
3. Express-G Editor
    For graphical ontology editing and layout.

These surfaces do not own the semantic model. They are projections over the same canonical graph state. This follows the specification’s View → Graph → Other View synchronization rule.  ￼

⸻

## 3. Architectural Style

### 3.1 Web-first

The editor shall be implemented as a web application, not a desktop-native application.

Rationale

* easier iteration during MVP
* easier component-based UI development
* strong ecosystem for code editors, SVG/Canvas diagramming, and reactive state systems
* future portability to desktop via wrapper if needed

### 3.2 Single-page application

The editor shall be a single-page application (SPA).

Rationale

The user works in one continuous IDE-like workspace with multiple synchronized panes. This is better served by a persistent client-side application state than by page navigation.

### 3.3 Reactive UI

The frontend shall use a reactive UI architecture.

Meaning

* UI renders from application state
* graph changes trigger view updates
* selection changes propagate through state
* validation state updates views automatically
* persistence status updates automatically

Rationale

The editor has multiple synchronized views over the same graph. A reactive architecture reduces manual UI synchronization bugs.

⸻

## 4. System Scope for v0.1

### 4.1 Included

* frontend web application
* canonical graph state in memory
* Graph Context editor
* Turtle editor
* Express-G diagram editor
* validation panel
* class/property browsers
* ontology graph save/load
* layout graph save/load

### 4.2 Excluded

* multi-user collaboration
* server-side shared editing sessions
* authentication/authorization
* remote graph store integration as a hard requirement
* profile-driven runtime behavior
* distributed reasoning infrastructure
* background worker farm
* plugin marketplace

⸻

## 5. High-Level Component Model

The application consists of the following technical components:

### 5.1 Workspace Shell

Responsible for:

* panel layout
* tabs
* menus
* toolbars
* status bar
* command dispatch

### 5.2 Application State Layer

Responsible for:

* global editor state
* canonical graph state
* selection state
* view state
* validation state
* persistence state

### 5.3 Graph Engine

Responsible for:

* storing canonical RDF graph/dataset in memory
* applying graph patches
* notifying subscribers of changes
* exposing query/update utilities

### 5.4 Graph Context Module

Responsible for:

* prefixes
* base IRI
* graph IRI
* graph metadata
* mapping these to/from serialization and internal state

### 5.5 Turtle Adapter

Responsible for:

* serialization of graph to Turtle
* parsing Turtle into graph patches
* syntax diagnostics
* source selection mapping where feasible

### 5.6 Express-G Adapter

Responsible for:

* projection from graph to diagram model
* conversion of diagram edits into graph patches
* coordination with layout graph

### 5.7 Layout Module

Responsible for:

* layout graph model
* node/edge position storage
* page/canvas organization
* restoring layout independently from ontology semantics

### 5.8 Validation Module

Responsible for:

* Turtle syntax validation
* graph context validation
* SHACL validation
* validation result normalization for UI display

### 5.9 Persistence Module

Responsible for:

* saving ontology graph
* saving layout graph
* reopening ontology + layout
* dirty tracking

⸻

## 6. Deployment Model

### 6.1 Default deployment

The MVP shall run as a browser-based application served locally during development and deployable as a static/dynamic web app.

### 6.2 Optional backend

A minimal backend may be introduced for:

* file storage abstraction
* SHACL validation service if needed later
* graph persistence APIs

However, for v0.1, the architecture should allow the frontend to function with local file-based workflows.

Recommendation for MVP

Prefer:

* frontend-heavy architecture
* minimal backend dependency
* keep save/load simple first

⸻

## 7. State Architecture

### 7.1 Core rule

There is exactly one canonical semantic state for the open ontology: the in-memory RDF graph/dataset.

Neither Turtle text nor diagram model is canonical.

### 7.2 Major state domains

Semantic state

* ontology triples/quads
* graph context state
* graph metadata

Layout state

* node positions
* page assignments
* edge routing hints
* diagram presentation metadata

View state

* active tab
* split mode
* expanded/collapsed panels
* zoom level
* pan offset

Interaction state

* current selection
* hovered element
* drag operation
* pending command

Validation state

* syntax errors
* SHACL results
* graph-context validation results

Persistence state

* current file/resource references
* dirty flags
* last save result

### 7.3 State ownership

* Graph Engine owns semantic state
* Layout Module owns layout state
* Workspace Shell owns view shell state
* Validation Module owns normalized validation result state

⸻

## 8. Canonical Graph Model

### 8.1 Representation

The editor shall maintain an in-memory RDF dataset-like structure.

For v0.1, this may be implemented as:

* ontology graph
* optional graph metadata graph or graph-context structure
* layout graph as separate structure

The essential rule is not the exact library type but the separation of:

* ontology semantics
* graph context
* layout semantics

### 8.2 Update model

All semantic edits must be expressed as patches:

* add triple
* remove triple
* replace via remove + add

### 8.3 Change propagation

When semantic state changes:

1. graph engine applies patch
2. subscribers are notified
3. affected projections recompute
4. UI rerenders

### 8.4 Query model

The graph engine should expose simple query helpers for MVP, such as:

* list classes
* list properties
* get subclasses
* get domain/range
* get labels/comments
* get graph metadata

SPARQL-level abstraction can exist later, but v0.1 does not need full query language exposure internally.

⸻

## 9. Synchronization Architecture

### 9.1 Core synchronization rule

All synchronization follows:

Editor Surface → Graph Patch → Canonical Graph → Derived Views

This is the implementation of the View → Graph → Other View rule in the specification.  ￼

### 9.2 Turtle to graph

1. user edits Turtle
2. parser produces syntax tree / semantic parse result
3. valid result is compared with last valid state or transformed into graph patch
4. patch applied to canonical graph
5. Express-G and browsers refresh

### 9.3 Express-G to graph

1. user performs diagram command
2. command is converted into semantic change
3. graph patch applied
4. Turtle serialization refreshes
5. browsers refresh

### 9.4 Graph Context to graph

1. user edits prefix / base / metadata
2. values validated
3. graph context state updated
4. Turtle serialization updates
5. dependent UI updates

### 9.5 Layout to layout graph

1. user moves diagram element
2. layout command updates layout state
3. ontology graph remains unchanged
4. save writes layout separately

⸻

## 10. Frontend Technology Strategy

This section describes the type of technology, not a locked vendor choice.

### 10.1 UI framework

Use a component-based reactive frontend framework.

Suitable categories:

* React-style component systems
* Vue-style component systems
* Svelte-style component systems

Recommendation

Choose a framework with:

* mature state ecosystem
* good code editor integration
* strong TypeScript support
* clean SVG interactivity

### 10.2 Language

Use TypeScript for frontend application code.

Rationale

* strong typing for graph models, patches, commands, and validation results
* safer refactoring as editor complexity grows

### 10.3 Styling

Use a component-oriented styling approach with a consistent design system for:

* panels
* tabs
* status bar
* validation items
* inspectors
* toolbar actions

⸻

## 11. Turtle Editor Architecture

### 11.1 Editor model

The Turtle editor is a source editor component connected to:

* current Turtle serialization
* diagnostics state
* autocomplete provider
* graph sync logic

### 11.2 Parse strategy

During editing:

* parser runs incrementally or debounced
* invalid text remains editable
* last valid graph state remains intact until a valid parse succeeds

### 11.3 Serialization strategy

The graph engine remains canonical. Turtle text is derived from it when:

* graph changes externally
* graph context changes
* explicit save/refresh occurs

Important note

For MVP, avoid overengineering full bidirectional source preservation.
You do not need perfect formatting preservation in v0.1.

You do need:

* correctness
* stable enough serialization
* understandable diffs

### 11.4 Diagnostics

Diagnostics include:

* syntax errors
* unresolved prefix errors
* malformed IRI errors
* possibly semantic warnings later

⸻

## 12. Express-G Editor Architecture

### 12.1 Rendering model

The Express-G editor shall be implemented as a diagram canvas over a derived diagram model.

Recommended rendering approach for MVP

Use SVG-based rendering.

Rationale

SVG is well suited to:

* boxes and connectors
* label rendering
* selection states
* accessible DOM inspection
* simpler interaction debugging than Canvas for MVP

Canvas/WebGL can be reconsidered later if scale demands it.

### 12.2 Diagram model

The diagram editor shall not read raw Turtle.
It consumes a projection derived from:

* canonical graph
* layout graph

The projection includes:

* nodes
* semantic edges
* labels
* positions
* pages
* selection affordances

### 12.3 Command model

Diagram interactions should become explicit commands, such as:

* create class
* create subclass relation
* create property
* set domain
* set range
* rename label
* move node

Commands split into:

* semantic commands → graph patches
* layout commands → layout updates

### 12.4 Shape specification boundary

The visual and interaction details of Express-G shapes shall be defined in a separate document:

Express-G Rendering & Interaction Specification

This technical architecture defines the runtime structure that hosts those shapes, not the shape vocabulary itself.

⸻

## 13. Graph Context Architecture

### 13.1 Role

Graph context is treated as first-class editor state.

It includes:

* graph IRI
* base IRI
* prefix mappings
* graph metadata fields
* IRI strategy for newly created graph elements

### 13.2 UI model

The center editor should expose a context-sensitive **Form** tab, alongside Turtle and Express-G.

The Form tab is selected-resource aware:

* graph selection renders the Graph Context form
* resource selection renders a model-driven Resource form anchored on the selected resource IRI

The Graph Context form should use structured forms/tables rather than raw text only.

Class and Property forms may exist as temporary MVP scaffolding, but the target architecture is one generic Resource form projection engine. Forms should not encode class or property semantics in separate hard-coded components.

The Resource form should expose fields generated from predicates that bind to the selected subject. Predicate labels should be derived from `rdfs:label` when available, then from compact names or IRIs.

Resource IRI editing should be supported through a prefix plus local-name model. IRI changes must be explicit apply operations, not live keystroke-by-keystroke graph rewrites.

The Resource form engine should derive field structure from:

* direct triples for the selected subject
* `rdfs:domain`
* `rdfs:range`
* `rdfs:subClassOf`
* `rdfs:subPropertyOf`
* SHACL shapes for cardinality, required fields, datatypes, value classes, choices, and validation

Inherited and applicable fields should be grouped by source, such as superclass, parent property, domain/range applicability, or SHACL shape. These groups must be collapsible and expandable.

Each inherited field should have a hide option. Hidden fields must move to a collapsible Hidden properties pane at the bottom of the form. Hiding is presentation state only and must not change the ontology graph.

### 13.3 Internal model

Graph context should be represented as a distinct module/state structure that can:

* validate values
* serialize to Turtle header/context
* expose values to autocomplete and serialization logic
* expose the active IRI generation strategy to class and property creation workflows

IRI strategy options:

* name-based IRI: readable IRIs based on generated or user-entered names
* GUID-based IRI: stable opaque IRIs with labels carrying the human name

Name-based IRIs are preferred as the MVP default because the editor is currently Turtle-visible and beginner-facing. GUID-based IRIs remain available for stable production-style identifiers.

### 13.4 Class creation and mutation model

Class creation actions live in the Class Hierarchy pane:

* New class
* New subclass
* Clone class
* Delete class

New class creates a new `rdfs:Class` under `rdfs:Class`. New subclass creates a new `rdfs:Class` under the selected class. The generated triples should include type, superclass, label, comment, vocabulary membership, and definition/source metadata where available from Graph Context.

Clone class copies direct class metadata and superclass relationships, but does not clone subclasses by default. The new class receives a unique IRI according to the active IRI strategy.

Delete class must check for subclasses. If subclasses exist, the user must choose whether to move subclasses up to the deleted class parent or delete the subclass subtree too. Moving up is the safer default.

Renaming a class IRI must update all triples where the old class IRI appears as subject or object, preserve layout association where possible, update current selection, and fail if the target IRI already exists.

⸻

## 14. Validation Architecture

### 14.1 Validation layers

The MVP validation architecture has three levels:

Level 1 — Graph context validation

* malformed graph IRI
* malformed base IRI
* duplicate prefixes
* invalid prefix syntax

Level 2 — Turtle syntax validation

* parse errors
* token errors
* malformed declarations

Level 3 — SHACL validation

* semantic structure validation on canonical graph

### 14.2 Invocation model

Validation may be:

* reactive for syntax/context
* user-triggered or semi-automatic for SHACL

### 14.3 Result normalization

All validation output should be normalized into one common UI result structure:

* severity
* message
* source
* target element
* navigation target

⸻

## 15. Persistence Architecture

### 15.1 Persistence units

The MVP persists at least two distinct units:

A. Ontology persistence unit

Contains:

* graph context/header
* ontology payload
* graph metadata as applicable

B. Layout persistence unit

Contains:

* node coordinates
* page assignments
* diagram layout metadata

C. Form presentation persistence unit

Contains:

* hidden inherited form fields
* collapsed or expanded inherited field groups
* future field order preferences
* future pinned or favorite fields

The form presentation persistence unit is a separate Form Presentation Graph. It is semantically separate from both the ontology graph and the Express-G layout graph.

### 15.2 Save model

Save operations must clearly distinguish:

* semantic save
* layout save

These may be invoked together in the UI, but must remain distinct in the architecture.

### 15.3 Reload model

Reload must reconstruct:

* graph context
* canonical graph
* layout model
* form presentation state
* derived views

⸻

## 16. Command and Undo Strategy

### 16.1 Command-based interactions

Mutating operations should be modeled as commands.

Examples:

* update prefix
* create class
* add subclass relation
* move node
* rename resource label

16.2 Undo/redo

For v0.1:

* basic undo/redo is desirable
* but not required for first vertical slice

If implemented, it should operate over:

* graph patch history
* layout command history

Not over arbitrary DOM state.

⸻

## 17. Error Handling Strategy

### 17.1 User-facing failures

Errors must be:

* visible
* localized where possible
* non-destructive

### 17.2 Protected state rule

If an operation fails:

* keep last valid graph state
* keep last valid layout state
* do not partially corrupt persistence output

### 17.3 Logging

The application should support developer logging for:

* parse failures
* patch failures
* sync failures
* persistence failures

But logs are supplementary, not the primary user feedback channel.

⸻

## 18. Testing Strategy

### 18.1 Unit tests

Prioritize unit tests for:

* graph patch application
* graph context validation
* Turtle parse/serialization boundaries
* diagram command conversion
* layout persistence logic

### 18.2 Integration tests

Prioritize flows such as:

* Turtle edit updates diagram
* diagram edit updates Turtle
* graph context edit updates Turtle
* save/reload restores ontology + layout

### 18.3 Manual smoke tests

Use the MVP acceptance demo as release smoke test.

⸻

## 19. Security and Trust Boundaries

For v0.1, security is minimal because the product is a local/single-user editor.

Still, architecture should assume:

* input files may be malformed
* graph content may be unexpected
* UI must not crash on invalid data
* serialization must not silently write corrupt output

If a backend is later introduced, authentication and authorization can be added there without restructuring the editor core.

⸻

## 20. Scalability Expectations

The MVP is optimized for:

* small to medium ontology graphs
* interactive editing
* developer velocity

It is not yet optimized for:

* huge enterprise ontologies
* multi-thousand node diagrams on one canvas
* collaborative editing sessions

This is acceptable for v0.1.

⸻

## 21. Technical Decisions for v0.1

These should be treated as the current chosen defaults.

TD-01

The Ontology Editor is web-based.

TD-02

The Ontology Editor uses a single-page reactive frontend.

TD-03

The canonical semantic model lives in frontend in-memory application state.

TD-04

The Turtle editor and Express-G editor are projections, not sources of truth.

TD-05

Express-G uses SVG rendering for MVP.

TD-06

Layout is stored separately from ontology semantics.

TD-07

Validation is layered: graph context, syntax, SHACL.

TD-08

The MVP is frontend-first with minimal backend dependence.

⸻

## 23. Summary

The Ontology Editor v0.1 is architected as a web-based reactive ontology IDE centered on a canonical in-memory RDF graph. Form, Turtle, and Express-G are synchronized editing surfaces over that graph. The Form surface is context-sensitive: graph selection shows Graph Context, class selection shows class attributes, and property selection later shows property attributes. Diagram layout is persisted separately. Validation is layered. The MVP prioritizes correctness, architectural clarity, and a working vertical slice over completeness.

⸻
