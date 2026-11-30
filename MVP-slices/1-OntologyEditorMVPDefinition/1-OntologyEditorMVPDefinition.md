# Ontology Editor MVP Definition

## 1. Purpose

This document defines the Minimum Viable Product (MVP) for the Ontology Editor Environment: the first working implementation of the platform’s ontology editor, consisting of:

1. a Turtle source editor
2. an Express-G graphical editor

The purpose of the MVP is not to deliver the full platform. Its purpose is to prove the core editor architecture:

* one canonical in-memory RDF graph
* two synchronized editing modes
* clear separation between semantic graph data and diagram layout data
* a workspace structure resembling tools such as TopBraid Composer and Protégé, as intended by the specification.

## 2. Goal of the MVP

### 2.1 The MVP succeeds if a user can:

* open or create an RDF/ontology graph
* view and edit the graph context/header of that graph
* edit the ontology as Turtle text
* view and edit the same ontology as an Express-G diagram
* see semantic changes propagate between both views
* validate the graph and inspect errors
* save ontology data separately from diagram layout data

This follows directly from the specification’s editor scope and invariants: the editor is conventional software, both views are synchronized projections of one RDF graph, and Express-G layout must be stored in a dedicated layout graph.

### 2.2 Graph Context vs Graph Payload

The ontology editor distinguishes between three layers of editable information:

1. Graph context/header
    Namespace bindings, base IRI, graph identity, and graph-level metadata.
2. Graph payload
    The actual ontology content: classes, properties, relations, and constraints.
3. Diagram layout
    Visual placement and page organization for Express-G.

The MVP must expose all three explicitly, while preserving the architectural rule that only ontology semantics belong in the canonical RDF graph and only diagram presentation belongs in the layout graph.

## 3. Product Vision for v0.1

v0.1 is a single-user ontology workbench for ontology authors and developers.

It is intentionally narrow. It focuses on the editor core rather than on collaboration, runtime application profiles, or full platform breadth.

The product should already feel like a real IDE:

* menu/toolbar
* graph tabs
* left browser pane
* main editor pane
* right browser pane
* bottom validation area

That layout is explicitly required by the specification.  ￼

## 4. Scope

### 4.1 In Scope

The MVP includes:

* Single integrated editor window
* One loaded ontology graph at a time
* Canonical in-memory RDF graph
* Turtle editor
* Minimal Express-G editor
* Bidirectional synchronization through the canonical graph
* Validation panel
* Left class hierarchy browser
* Right property hierarchy browser
* Collapsible panels
* Separate persistence for:
    * ontology graph
    * Express-G layout graph
* Basic support for RDF(S)-level ontology editing:
    * rdfs:Class
    * rdf:Property
    * rdfs:subClassOf
    * rdfs:subPropertyOf
    * rdfs:domain
    * rdfs:range
    * rdfs:label
    * rdfs:comment
* graph context/header editor
* graph IRI / graph identity editing
* prefix management UI
* base IRI editing
* graph metadata editing for managed graphs
* explicit separation in the UI between:
    * graph context/header
    * ontology payload
    * diagram layout

### 4.2 Out of Scope

The MVP does not include:

* collaboration / multi-user editing
* application-profile runtimes
* full taxonomy-specific panels
* full classification matrix
* principle-of-division inspector
* advanced SPARQL workbench
* inference-heavy reasoning features
* complete Express-G notation coverage
* code generation
* deployment and server-side persistence infrastructure
* permissions / governance workflows

These exclusions are consistent with the specification, which says the editor is not a collaborative environment and is not the runtime for application profiles.  ￼

## 5. Core Architectural Invariants

These are non-negotiable for the MVP.

E-1. Single source of truth

The in-memory RDF graph is canonical. Neither Turtle nor Express-G may maintain a competing semantic model.  ￼

E-2. Triple-level change tracking

All semantic edits must become triple additions/removals against the canonical graph.

E-3. Bidirectional synchronization

Synchronization must always follow this pattern:

View → Graph → Other View

E-4. Layout separation

Diagram coordinates, page assignments, and visual layout must be stored in a separate layout graph, never in the ontology graph.

E-5. No ontology pollution

Operational UI state such as selection, undo state, temporary highlights, and preferences must not be written into the ontology graph.  ￼

E-6. Graph context is first-class

Graph-level declarations and metadata are part of the editable model surface. The editor must provide an explicit way to inspect and edit graph context, rather than treating it as incidental text above the ontology payload.

E-7. Header and payload are distinct concerns

The editor shall distinguish between:

* graph context/header, such as prefixes, base IRI, graph identity, and graph metadata
* graph payload, such as classes, properties, and relations
* diagram layout, stored separately in the layout graph

## 6. Target Users

Primary users

* ontologists
* information architects
* developers working with RDF(S) + SHACL models

Secondary users

* advanced domain modelers
* profile authors
* technical analysts inspecting ontology structure

## 7. Main User Jobs

The MVP supports these jobs:

1. Author ontology elements in Turtle
2. Inspect ontology structure visually
3. Create or adjust ontology structure graphically
4. Navigate classes and properties
5. Validate the graph and fix issues
6. Save both semantics and layout without mixing them
7. Inspect and edit graph context/header information

## 8. Primary Use Cases

UC-01 Open ontology graph

User opens an ontology graph into the editor workspace.

Success result: Turtle view, hierarchy browsers, and Express-G view all reflect the same graph.

UC-02 Edit Turtle and update diagram

User edits Turtle text to add or change a class, property, or relation.

Success result: the text parses, graph updates, and Express-G refreshes accordingly.  ￼

UC-03 Edit diagram and update Turtle

User creates or edits a class, relationship, domain, or range in Express-G.

Success result: the editor generates triple patch operations, updates the canonical graph, and Turtle refreshes.  ￼

UC-04 Move diagram elements without changing ontology meaning

User drags a box or edge on the diagram.

Success result: only layout graph changes; Turtle remains semantically unchanged.  ￼

UC-05 Browse class hierarchy

User navigates classes through the left pane.

Success result: selecting a class focuses or highlights it in Turtle and Express-G.

UC-06 Browse property hierarchy

User navigates properties through the right pane.

Success result: selecting a property focuses related definitions/usages.

UC-07 Validate ontology

User runs or receives automatic validation.

Success result: syntax/validation issues appear in the validation panel and are navigable from there. The spec requires SHACL validation in the Turtle editor flow.  ￼

UC-08 Save ontology and layout

User saves work.

Success result: ontology graph and layout graph are stored separately and can be reloaded together.

UC-09 Edit graph prefixes

User adds, removes, or changes namespace prefixes.

Success result: Turtle serialization, autocomplete, and display labels update consistently.

UC-10 Edit graph metadata

User edits graph-level metadata such as graph IRI, label, version, status, creator, or modification date.

Success result: metadata is stored as graph-level RDF content in the appropriate graph context and remains separate from diagram layout.

UC-11 Inspect graph context separately from payload

User opens a dedicated graph context view or panel.

Success result: user can inspect prefixes, base IRI, graph identity, and metadata without digging through raw Turtle only.

## 9. User Workflows

Workflow A — Create class in Turtle

1. User opens graph
2. User adds Turtle for a new class
3. Parser validates syntax
4. Canonical graph is updated
5. Class hierarchy updates
6. Express-G creates a corresponding visual node
7. Validation panel updates

Workflow B — Create subclass relation in Express-G

1. User adds or selects two classes
2. User draws subtype relationship
3. Editor converts action to triple patch:
    * add rdfs:subClassOf
4. Canonical graph updates
5. Turtle serialization updates
6. Browsers refresh

Workflow C — Reposition diagram element

1. User drags class box
2. Editor updates layout graph only
3. Ontology graph remains unchanged
4. Turtle view does not change
5. Diagram reload preserves new position

Workflow D — Edit graph context/header

1. User opens graph context panel
2. User edits prefix, base IRI, or graph metadata
3. Editor validates header/context values
4. Canonical graph dataset and serializer configuration update
5. Turtle serialization reflects changes
6. Diagram view remains semantically unchanged unless metadata affects presentation

## 10. Functional Requirements

### 10.1 Workspace

The MVP workspace shall include:

* Left pane: class hierarchy browser
* Center pane: Form view, Turtle view, Express-G view, or split view
* Right pane: property hierarchy browser
* Bottom panel: validation tab
* collapsible/restorable panels
* a context-sensitive Form tab or panel shall be available
* when the graph is selected, the Form surface shall expose at minimum:
    * graph IRI
    * prefixes
    * base IRI
    * graph metadata fields
    * IRI strategy for generated graph elements
* the graph context surface shall be editable without requiring direct Turtle editing only

This matches the workspace layout mandated by the specification.  ￼

### 10.2 Turtle Editor

For MVP, the Turtle editor shall provide:

* syntax highlighting
* real-time Turtle parsing
* inline syntax errors
* prefix declaration support
* basic context-aware autocomplete
* bracket/delimiter matching
* folding by subject block
* SHACL validation results surfaced in the UI

These are drawn from the Turtle editor requirements, though the MVP may implement only a practical subset of SHOULD/MAY features first. The MUST baseline includes syntax highlighting, real-time validation, prefix management, autocomplete, delimiter matching, folding, and SHACL validation.

The Turtle editor must support not only ontology payload editing, but also header/context editing, especially:

* @prefix
* @base
* graph-level metadata blocks

However, the MVP shall also expose these in a structured UI, because graph context is a first-class concern and should not be editable only as raw source.

MVP subset decision

For v0.1, implement first:

* syntax highlighting
* real-time parsing
* inline errors
* prefix support
* basic autocomplete
* SHACL validation hook

Defer:

* multi-cursor
* minimap
* advanced taxonomy-aware suggestions

### 10.2A Context-Sensitive Form Tab

The MVP shall provide a dedicated context-sensitive Form tab.

The center editor tabs are:

* Form
* Turtle
* Express-G

The Form tab changes based on the current selection:

* Graph selected: show the Graph Context form
* Resource selected: show a model-driven Resource form anchored on the selected resource IRI

Class and Property forms may exist as temporary MVP scaffolding, but they must converge toward one generic Resource form engine. The Form tab must not become a collection of hard-coded semantic forms.

The Graph Context form shall support:

* viewing and editing prefix declarations
* viewing and editing base IRI
* viewing and editing graph IRI / graph identity
* viewing and editing graph metadata fields for managed graphs
* choosing the IRI strategy for newly created elements:
    * name-based IRI
    * GUID-based IRI
* validation of duplicate or invalid prefixes
* validation of malformed IRIs
* synchronization with Turtle serialization

Minimum editable metadata fields

For managed graphs, support at least:

* graph IRI
* label
* comment/description
* version
* status
* creator
* created date
* modified date

This matches the named graph metadata concept already present in your specification.

The Resource form shall support, at minimum:

* editable resource IRI using a prefix plus local-name editing model
* visible full resulting IRI
* direct attribute fields generated from triples where the selected resource is the subject
* editable `rdfs:label` and `rdfs:comment` when present or applicable
* editable reference fields generated from model predicates, such as `rdfs:subClassOf`, `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range`
* visible and editable direct literal attributes where safe
* inherited or applicable fields derived from RDF(S) and SHACL metadata where available

Resource IRI changes are applied explicitly, not on every keystroke. When a user enters an IRI that already exists in the graph, the form field must show a red error state and the IRI change must not be applied.

Field labels in Resource forms are derived in this order:

1. `rdfs:label` or a property inferred as a subproperty of `rdfs:label`
2. compact local name
3. compact prefixed IRI
4. full IRI

The Resource form body is predicate-driven. The selected resource IRI is the identity anchor. The form body is generated from predicates that bind to that subject, using:

* direct triples
* `rdfs:domain`
* `rdfs:range`
* `rdfs:subClassOf`
* `rdfs:subPropertyOf`
* SHACL shapes for cardinality, required fields, datatypes, value classes, choices, and validation

Inherited or applicable fields shall be grouped by source where possible, such as superclass, parent property, domain/range applicability, or SHACL shape. These groups shall be collapsible and expandable.

Each inherited field shall have a hide option. Hidden fields are collected in a collapsible Hidden properties pane at the bottom of the form. Hiding a field is presentation state only and must not change the ontology graph. Validation issues for hidden fields must still be visible through the hidden pane or group summary.

Hidden field state and collapsed group state shall persist in a separate Form Presentation Graph, not in the ontology graph and not in the Express-G layout graph. Future field order preferences are on the wish list for the same presentation graph.

### 10.3 Express-G Editor

For MVP, the Express-G editor shall support a minimal notation subset:

* entity/class box for rdfs:Class
* subtype line for rdfs:subClassOf
* property relation for rdf:Property
* display of rdfs:domain and rdfs:range
* label editing
* selection
* move/drag
* zoom/pan
* page canvas with one page minimum

MVP subset decision

Do not attempt full Express-G immediately.

v0.1 supports only the smallest subset needed to prove:

* ontology-to-diagram projection
* diagram-to-triple patch conversion
* separate layout persistence

### 10.4 Synchronization

The synchronization engine shall:

* accept semantic edits from Turtle
* parse to RDF changes
* apply changes to canonical graph
* notify both views
* accept semantic edits from Express-G
* convert to triple patches
* apply them to canonical graph
* notify both views
* keep layout-only edits isolated to layout graph

This is required by the synchronization rules in the specification.  ￼

### 10.5 Validation

The MVP validation layer shall support:

* Turtle syntax validation
* SHACL validation invocation
* validation result list in bottom panel
* click-to-navigate from validation item to offending source or diagram element
* invalid prefix declarations must be reported
* duplicate prefix bindings must be reported
* malformed graph IRI or base IRI must be reported
* graph metadata shape violations must be reported when graph management metadata is used

### 10.6 Persistence

The MVP shall persist at least:

Ontology graph

Semantic RDF graph containing:
* graph context/header declarations as represented by the editor
* ontology payload
* graph metadata where applicable

Layout graph

Diagram layout graph containing:

* diagram element identity
* represented ontology node
* page assignment
* coordinates
* visual element type

Graph metadata and graph context must not be confused with diagram layout data. Layout remains strictly separate.

## 11. Non-Functional Requirements

Performance

For MVP-sized graphs, typical editing actions should feel interactive:

* text validation: near real-time
* view synchronization: near real-time
* diagram refresh: limited to affected region where possible

Reliability

* invalid Turtle must not corrupt the last valid graph state
* editor crashes must not write malformed ontology output silently
* semantic and layout save flows must be independent

Maintainability

The codebase must be modular around:

* graph core
* Turtle adapter
* Express-G adapter
* validation engine
* layout persistence
* workspace shell

Extensibility

The MVP architecture must leave room for:

* additional panels
* profile-aware overlays
* richer Express-G notation
* named graph management
* taxonomy-specific tooling

## 12. Success Criteria

The MVP is complete when all of the following are true:

1. A user can create a class in Turtle and see it appear in Express-G.
2. A user can create a subclass line in Express-G and see Turtle update.
3. A user can move a diagram element without changing the ontology graph.
4. A user can save and reload ontology plus layout successfully.
5. A user can inspect validation issues in the workspace.
6. The editor runs as a single coherent IDE-style application.
7. A user can edit prefixes through a structured UI and see Turtle update.
8. A user can inspect and edit graph metadata separately from ontology payload.
9. Invalid graph context/header values produce clear validation feedback.

## 13. Risks and Constraints

Risk 1 — Treating text as truth instead of graph

If the implementation lets Turtle become the real model, synchronization will become brittle.

Mitigation: enforce graph-canonical architecture from day one.

Risk 2 — Overbuilding Express-G too early

Trying to implement all of Express-G first will slow progress and obscure the core sync problem.

Mitigation: strict minimal notation subset.

Risk 3 — Mixing layout and semantics

This would violate one of the clearest specification rules.

Mitigation: separate storage contracts and tests for ontology graph vs layout graph.

Risk 4 — Premature full-platform thinking

The MVP is for the ontology editor only, not for all application profiles.

Mitigation: keep the backlog focused on the editor slice.

## 14. Proposed Milestones

Milestone 1 — Graph Core

Deliver:

* canonical in-memory RDF graph
* triple patch model
* graph events
* serializer/deserializer hooks

Milestone 2 — Turtle Editor

Deliver:

* text editor shell
* syntax highlighting
* parse/validate loop
* prefix handling
* save/load

Milestone 3 — Minimal Express-G

Deliver:

* diagram canvas
* class boxes
* subtype lines
* property/domain/range rendering
* move/select
* layout graph persistence

Milestone 4 — Bidirectional Sync

Deliver:

* Turtle → graph → Express-G
* Express-G → graph → Turtle
* partial refresh logic

Milestone 5 — Validation + Workspace Polish

Deliver:

* validation panel
* hierarchy browsers
* split view / view switching
* collapsible panes

## 15. Recommended First Technical Slice

The first end-to-end implementation slice should be:

Open ontology → inspect/edit graph context → edit Turtle class → graph updates → Express-G renders class → move class on canvas → save ontology and layout separately → reload both

⸻
