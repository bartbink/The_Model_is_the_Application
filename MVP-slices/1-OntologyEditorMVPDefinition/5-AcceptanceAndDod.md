Absolutely.

⸻

Ontology Editor v0.1

Acceptance Criteria & Definition of Done

This document defines how work on the Ontology Editor MVP will be judged as complete. It is intended to prevent ambiguity during implementation and to keep the team aligned with the architecture already defined in the specification: a TopBraid/Protégé-like workspace with a canonical in-memory RDF graph, synchronized Turtle and Express-G views, editable graph context/header, and separate layout graph persistence.  ￼

⸻

1. Purpose

The purpose of this document is to define:

* what counts as “done” for individual tickets
* what counts as “done” for the v0.1 MVP
* how to test whether the implementation matches the intended editor architecture
* minimum quality thresholds for code, UX, and persistence behavior

This document applies to:

* the workspace shell
* the graph core
* graph context editing
* the Turtle editor
* the Express-G editor
* synchronization
* validation
* save/load behavior

⸻

2. General Acceptance Principles

These principles apply to all tickets.

AC-G1. The canonical graph remains the source of truth

A feature is not acceptable if it introduces a competing semantic model outside the canonical RDF graph.

AC-G2. Semantic edits are graph edits

Any accepted semantic change must be representable as triple add/remove operations.

AC-G3. Layout edits are not semantic edits

Diagram movement or arrangement must not alter ontology meaning.

AC-G4. Graph context is first-class

Prefixes, base IRI, graph IRI, and graph metadata must be editable through a dedicated UI surface and not only through raw Turtle.

AC-G5. Views stay synchronized

Where a feature affects graph semantics, the relevant views must refresh consistently.

AC-G6. Errors are visible

If user input is invalid, the system must report that clearly and avoid silently corrupting state.

AC-G7. Last valid graph state is protected

Invalid Turtle or invalid graph context must not overwrite the last valid semantic state.

⸻

3. Definition of Done for Any Ticket

A ticket is only “done” when all of the following are true:

DoD-01 Functional completion

The feature behaves according to its ticket description and ticket-specific acceptance criteria.

DoD-02 Tested

The feature has:

* at least one automated test where practical, or
* a documented manual verification procedure if automation is not yet feasible

DoD-03 No regression in core architecture

The feature does not violate:

* canonical graph rule
* synchronization rule
* layout separation rule
* graph context rule

DoD-04 UX feedback exists

The user can see the result of the action, or see a clear error if it fails.

DoD-05 Code quality baseline met

* code compiles/runs
* no obvious dead code
* no debug-only hacks left behind
* naming is understandable
* public interfaces are documented enough to be used by the next ticket

DoD-06 State persistence behaves correctly

If the feature affects saved state, it must survive save/reload as applicable.

DoD-07 Reviewed

The ticket has been self-reviewed or peer-reviewed against acceptance criteria.

⸻

4. Acceptance Criteria by Area

4.1 Workspace Shell

Done when:

* the application displays a main workspace window
* the workspace includes left, center, right, and bottom regions
* panels can be shown/hidden or collapsed/restored
* the center region supports at least:
    * Form view
    * Turtle view
    * Express-G view
* graph selection in the Form view shows the Graph Context form

Not done if:

* the UI exists but views are disconnected from state
* required panes are hardcoded but unusable
* switching views loses unsaved editor state unexpectedly

⸻

4.2 Canonical Graph Core

Done when:

* the editor has one canonical in-memory RDF graph/dataset
* views subscribe to graph change events
* semantic edits can be expressed as graph patches
* graph patches can at minimum:
    * add triples
    * remove triples
* loading a graph populates the canonical graph
* serialization reads from the canonical graph rather than from ad hoc editor state

Not done if:

* Turtle and Express-G each maintain separate semantic copies
* diagram state becomes the source of truth
* semantic changes bypass graph patch logic

⸻

4.3 Graph Context / Header

Done when:

* the editor provides a context-sensitive Form tab
* graph selection shows the Graph Context form
* user can view and edit:
    * graph IRI
    * base IRI
    * prefixes
    * core graph metadata fields used by the MVP
    * IRI strategy for newly created classes and properties
* prefix changes are validated
* malformed IRIs are flagged
* Turtle serialization reflects graph context changes
* graph context persists across save/reload

Minimum metadata fields for MVP

* graph IRI
* label
* comment/description
* version
* status

Not done if:

* prefixes can only be edited as raw text
* graph metadata is mixed with diagram layout data
* editing header values silently breaks serialization

⸻

4.3A Context-Sensitive Class Form

Done when:

* class selection shows a Class form in the Form tab
* class IRI can be edited with prefix plus local-name fields
* full resulting IRI is visible
* IRI changes require an explicit apply action
* duplicate target IRIs are blocked
* duplicate target IRI input is shown with a red error state
* label and comment can be edited as fields
* field labels derive from predicate labels when available, with compact fallback labels
* semantic edits update the canonical graph and Turtle serialization

Not done if:

* IRI renames happen on every keystroke
* duplicate IRIs can be saved
* renaming updates only subject triples but leaves object references behind
* form edits create a second semantic model outside the canonical graph

⸻

4.4 Turtle Editor

Done when:

* user can type Turtle
* syntax highlighting is present
* parse loop runs after edits
* valid Turtle updates the canonical graph
* invalid Turtle produces visible diagnostics
* invalid Turtle does not replace the last valid graph state
* Turtle view can reflect graph changes originating elsewhere
* prefixes and header declarations are rendered correctly

MVP-level autocomplete is done when:

* known prefixes can be suggested
* known classes/properties from current graph can be suggested

Not done if:

* text changes are accepted without parse feedback
* parse failures corrupt the graph
* graph changes from Express-G are not reflected back into Turtle

⸻

4.5 Express-G Editor

Done when:

* a diagram canvas is displayed
* rdfs:Class resources can be visualized as class/entity boxes
* resources inferred as classes through a class type hierarchy can be visualized as class/entity boxes
* class resources are not rendered as datatype boxes
* rdfs:subClassOf can be visualized as thick forked subtype relations
* subclass connectors originate at the superclass and terminate at the subclass
* subclass connectors place the lollipop end at the subclass
* default subclass connector routing runs to the left of class boxes
* SHACL `sh:xone` sibling dimensions are rendered as separate subclass fork bundles
* dimension fork bundles originate from separate points on the superclass
* dimension fork routing does not create crossing lines
* multi-class distinct subclass forks show a `1` distinctness mark, not a property cardinality marker
* minimal property visualization exists for:
    * property identity
    * domain
    * range
* default automatic layout places class boxes on the left
* default automatic layout places attributes, datatype targets, and reference targets to the right of the owning class
* default automatic layout vertically spaces attributes so class-to-attribute property lines are straight
* default automatic layout does not create crossing lines
* page reference pills are used for repeated or remote targets when a direct connector would create a crossing line
* page reference pills show the referenced item using `rdfs:label`, a subproperty of `rdfs:label`, a Turtle prefix such as `PMR:`, or a compact fallback
* user can select elements
* user can move elements
* moving elements updates layout only
* semantic diagram edits update the canonical graph
* diagram refreshes correctly after Turtle edits

Not done if:

* the diagram is just a static visualization
* diagram edits bypass graph update logic
* moving a node alters ontology triples
* a class such as `PMR:Anything` renders as an XSD datatype box
* subclass connectors are drawn as ordinary property lines
* subclass connectors run through the class/attribute layout instead of being routed to the left
* a namespace reference pill such as `PMR:` renders with empty text

⸻

4.6 Synchronization

Done when:

* Turtle semantic edits update the graph and then Express-G
* Express-G semantic edits update the graph and then Turtle
* graph context edits update Turtle serialization
* selection sync works for key cases
* class and property browsers update after graph changes

Minimum acceptable synchronization behavior

* add class in Turtle → class appears in browser + diagram
* add subclass relation in diagram → Turtle shows rdfs:subClassOf
* rename visible label in one view → other view reflects it
* move diagram node → Turtle unchanged

Not done if:

* one editor lags behind indefinitely
* manual refresh is required for ordinary edits
* different views show contradictory semantic state

⸻

4.7 Validation

Done when:

* syntax validation results are shown in the validation panel
* SHACL validation can be invoked against the canonical graph
* graph context validation can report:
    * duplicate prefixes
    * malformed IRIs
    * invalid required metadata values if applicable
* clicking a validation issue navigates to the relevant place when possible

Not done if:

* validation errors appear only in logs
* user receives generic failure without location or explanation
* validation result panel exists but is not connected to editor state

⸻

4.8 Browsers / Navigation

Done when:

* class browser reflects current graph structure
* class browser builds its hierarchy from `rdfs:subClassOf`
* class browser starts from `rdfs:Resource`
* class browser has a `Graph` row above the class hierarchy
* descendants such as `PMR:Anything` and `PMR:Nothing` appear under their declared superclass chain
* selecting `Graph` shows the complete Turtle file and complete Express-G diagram
* selecting a class shows only that class in Express-G, with its attributes
* selected class diagrams provide a toggle for inherited attributes
* inherited attributes are derived through `rdfs:subClassOf` superclass chains
* inherited attributes render in gray, including labels, connector lines, lollipop ends, and target boxes
* selecting a class shows a scoped Turtle snippet for that class
* tree expansion toggles only when the chevron is clicked
* property browser reflects current graph structure
* selecting a class/property in the browser focuses or highlights it in another relevant view
* browser content updates after graph changes

Not done if:

* browsers are stale after edits
* selection in browser has no effect elsewhere
* browser data comes from a source other than the canonical graph

⸻

4.9 Persistence

Done when:

* ontology graph can be saved
* layout graph can be saved separately
* ontology graph can be reopened
* layout graph can be reopened with it
* save/reload preserves:
    * graph context
    * ontology payload
    * diagram positions/layout
* dirty state is surfaced to user at least at basic level

Not done if:

* layout and ontology are mixed in one uncontrolled structure
* save appears successful but reopen loses semantic state
* reload restores text but not canonical graph integrity

⸻

5. Acceptance Criteria for Key User Scenarios

These are the most important end-to-end checks.

Scenario 1 — New ontology creation

Accept when:

* user can create a new ontology
* user can enter graph IRI and prefixes
* initial state appears in Graph Context and Turtle views
* editor is ready for ontology authoring afterward

⸻

Scenario 2 — Add class in Turtle

Accept when:

* user adds a valid class declaration in Turtle
* parse succeeds
* class appears in class browser
* class appears in Express-G
* save/reload preserves it

⸻

Scenario 3 — Add subclass visually

Accept when:

* user creates subclass relation in Express-G
* graph receives corresponding semantic update
* Turtle shows the relation
* class browser hierarchy reflects it
* no manual repair is needed

⸻

Scenario 4 — Move diagram node

Accept when:

* node can be repositioned
* ontology triples remain unchanged
* layout persists after save/reload

⸻

Scenario 5 — Edit graph context

Accept when:

* user edits prefixes in dedicated UI
* Turtle header updates
* invalid prefix/IRI input is rejected or clearly flagged
* valid context survives save/reload

⸻

Scenario 6 — Validate and fix

Accept when:

* user triggers validation
* issue appears in panel
* issue can be navigated to
* correcting the problem removes or updates the issue

⸻

6. Definition of Done for Each Epic

Epic: Workspace Shell

Done when:

* shell is navigable
* required panes exist
* core views can open inside it

Epic: Canonical Graph Core

Done when:

* graph service, patch model, and event propagation exist
* core views can bind to it

Epic: Graph Context

Done when:

* prefixes, base IRI, graph IRI, and metadata can be edited and persisted

Epic: Turtle Editor

Done when:

* user can author Turtle safely with parse feedback and graph sync

Epic: Express-G MVP

Done when:

* user can inspect and minimally edit ontology structure visually

Epic: Synchronization

Done when:

* the two edit modes and browsers remain consistent through the graph

Epic: Validation

Done when:

* syntax and SHACL issues are visible and actionable

Epic: Save / Load

Done when:

* graph context, ontology payload, and layout survive round-trip persistence

⸻

7. MVP Release Definition of Done

The entire Ontology Editor v0.1 is done when all of the following are true:

MVP-01 Workspace is usable

The IDE-style shell supports Graph Context, Turtle, Express-G, browsers, and validation panel.

MVP-02 Canonical graph architecture is real

All semantic editing flows route through one canonical RDF graph.

MVP-03 Graph context is editable

User can manage graph header/context without relying solely on raw Turtle.

MVP-03A Resource forms are model-driven

The Form tab renders selected resources through a generic model-driven Resource form. The selected resource IRI is the identity anchor. Attribute fields are generated from RDF(S)/SHACL predicates where possible, rather than from separate hard-coded semantic forms.

Inherited/applicable fields are grouped and collapsible. Individual inherited fields can be hidden, and hidden fields are collected in a collapsible Hidden properties pane. Hidden/collapsed form state persists in a separate Form Presentation Graph and does not alter ontology semantics.

MVP-04 Turtle editing works safely

Valid edits update the graph; invalid edits are clearly reported and do not corrupt state.

MVP-05 Express-G editing works at MVP subset level

User can inspect and minimally edit classes, subtype relations, and property domain/range structures.

MVP-06 Bidirectional sync works

At minimum:

* Turtle → graph → diagram
* diagram → graph → Turtle

MVP-07 Layout is separate

Diagram arrangement is persisted independently from semantic ontology data.

MVP-08 Validation works

Syntax and SHACL validation are surfaced in the UI.

MVP-09 Save/load round trip works

User can save and reopen with graph context, ontology payload, and layout intact.

MVP-10 Core demo succeeds end-to-end

This must work reliably:

1. create a new ontology
2. edit graph context
3. add a class in Turtle
4. see it appear in browser and diagram
5. add a subclass relation in Express-G
6. see Turtle update
7. move diagram node
8. save
9. reopen
10. validate successfully

If this full flow works, the MVP is genuinely coherent.

⸻

8. Non-Functional Definition of Done

These are cross-cutting quality gates.

NFR-01 Basic responsiveness

The editor should feel interactive on MVP-sized ontologies.

NFR-02 Predictable failure behavior

Errors should fail visibly, not silently.

NFR-03 No semantic/layout leakage

No known case where layout-only action mutates ontology payload.

NFR-04 No state corruption on invalid input

Invalid Turtle or malformed graph context must not destroy last valid graph state.

NFR-05 Internal interfaces are stable enough for next iteration

Core services should be reusable for later work on taxonomy-specific panels and profile-aware tooling.

⸻

9. Manual Demo Checklist

Use this as the release smoke test.

Graph Context

* Create graph IRI
* Add prefixes
* Edit version/status
* Save and reopen successfully

Turtle

* Add class in Turtle
* Add label/comment
* See syntax errors when broken
* Recover after fix

Express-G

* Class appears as node
* Subclass relation appears
* Domain/range rendering works
* Node movement works

Synchronization

* Turtle change updates diagram
* Diagram change updates Turtle
* Browser content updates
* Selection sync works for basic cases

Validation

* Syntax issue appears in panel
* SHACL issue appears in panel
* Clicking issue navigates meaningfully

Persistence

* Save ontology graph
* Save layout graph
* Reload both correctly

If every box is checked, v0.1 is in good shape.

⸻
