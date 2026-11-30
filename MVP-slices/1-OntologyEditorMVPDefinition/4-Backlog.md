

3. First Backlog of Tickets

I’d structure the first backlog in epics so you can build vertically.

⸻

Epic 1 — Workspace Shell

TKT-001 Create main IDE window shell

Description: Build the main application window with left, center, right, and bottom regions.
Acceptance criteria

* Left pane exists
* Center pane exists
* Right pane exists
* Bottom pane exists
* Panels can be collapsed/restored

TKT-002 Add top menu and toolbar skeleton

Acceptance criteria

* File menu exists
* Edit menu exists
* View menu exists
* Validation action placeholder exists

TKT-003 Add tabbed editor region

Acceptance criteria

* Center region supports tabs
* Turtle tab can open
* Express-G tab can open
* Graph Context tab can open

⸻

Epic 2 — Canonical Graph Core

TKT-004 Create canonical RDF graph service

Description: Central in-memory model used by all editor views.
Acceptance criteria

* Graph can load RDF data
* Graph can expose triples
* Graph can notify listeners on change

TKT-005 Implement graph patch model

Acceptance criteria

* Add-triple patch supported
* Remove-triple patch supported
* Patches are auditable/testable

TKT-006 Implement graph event bus

Acceptance criteria

* Views can subscribe to graph changes
* Events identify changed resources/triples

TKT-007 Create serializer/deserializer boundary

Acceptance criteria

* Graph can be serialized to Turtle
* Turtle can be parsed into graph structure

⸻

Epic 3 — Graph Context / Header

TKT-008 Create Graph Context panel

Acceptance criteria

* User can open Graph Context view
* View shows graph IRI
* View shows base IRI
* View shows prefix list

TKT-009 Implement prefix management

Acceptance criteria

* Add prefix
* Edit prefix
* Remove prefix
* Duplicate prefix validation exists

TKT-010 Add graph metadata fields

Acceptance criteria

* Editable fields for label, comment, version, status
* Changes persist to graph metadata representation

TKT-011 Sync graph context to Turtle serialization

Acceptance criteria

* Prefix edits update Turtle header
* Base IRI updates Turtle header
* Metadata changes are reflected in serialization strategy

TKT-011A Add IRI strategy setting

Acceptance criteria

* Graph Context form exposes IRI strategy
* Name-based IRI strategy is available
* GUID-based IRI strategy is available
* Name-based strategy is the MVP default
* New class and property workflows can read the selected strategy

⸻

Epic 4 — Turtle Editor

TKT-012 Integrate text editor component

Acceptance criteria

* Editable code surface rendered
* Large text blocks supported
* Cursor and selection behave normally

TKT-013 Add Turtle syntax highlighting

Acceptance criteria

* Prefixes highlighted
* IRIs highlighted
* keywords and literals highlighted

TKT-014 Implement real-time Turtle parse loop

Acceptance criteria

* Edits trigger parse
* Valid parse updates graph
* Invalid parse does not overwrite last valid graph

TKT-015 Show inline syntax diagnostics

Acceptance criteria

* Error locations visible
* Error messages readable

TKT-016 Add basic autocomplete

Acceptance criteria

* Prefix suggestions appear
* Known class/property IRIs can be suggested

⸻

Epic 5 — Express-G MVP Canvas

TKT-017 Create diagram canvas shell

Acceptance criteria

* Canvas renders
* Pan and zoom work
* Background grid optional

TKT-018 Render class nodes from graph

Acceptance criteria

* rdfs:Class resources render as boxes
* Resources inferred as classes through a class type hierarchy render as class boxes
* Class resources must not render as datatype boxes
* Labels are shown

TKT-019 Render subclass relationships

Acceptance criteria

* rdfs:subClassOf relations render as subtype connections
* Subclass connections use the thick forked Express-G connector
* Subclass connections originate at the superclass and terminate at the subclass
* The lollipop end is placed at the subclass
* In the default layout, subclass connections are routed to the left of class boxes
* SHACL `sh:xone` sibling dimensions render as separate subclass fork bundles
* Each dimension fork starts from a separate point on the superclass
* Dimension fork routing avoids crossing lines
* Multi-class distinct forks show a `1` distinctness mark

TKT-020 Render properties with domain/range

Acceptance criteria

* Properties appear in minimal visual form
* Domain/range relationships are displayed
* Classes are placed on the left and attributes or datatype targets are placed to the right
* Attribute rows are vertically aligned so class-to-attribute property lines are straight
* Automatic layout does not create crossing lines
* Page reference pills are used when repeated targets would otherwise create long crossing lines
* Page reference pills show a readable target label
* Namespace page reference pills fall back to the Turtle prefix form, such as `PMR:`

TKT-021 Support node selection

Acceptance criteria

* Clicking node selects it
* Selection is visible
* Selection event is broadcast to other views

TKT-022 Support node movement

Acceptance criteria

* Node can be dragged
* Movement affects layout graph only

⸻

Epic 6 — Layout Graph

TKT-023 Define layout graph model

Acceptance criteria

* Diagram element identity defined
* Position storage defined
* Page association defined

TKT-024 Persist node coordinates to layout graph

Acceptance criteria

* Moving node writes layout record
* Ontology graph unchanged

TKT-025 Reload layout graph into diagram

Acceptance criteria

* Saved positions restore on reopen

⸻

Epic 7 — Bidirectional Synchronization

TKT-026 Refresh class browser from graph

Acceptance criteria

* Browser updates after graph changes
* Browser builds the class tree from `rdfs:subClassOf`
* Browser starts at `rdfs:Resource`
* `PMR:Anything` appears as a subclass of `rdfs:Resource` when that triple exists

TKT-027 Refresh property browser from graph

Acceptance criteria

* Browser updates after graph changes

TKT-028 Sync Turtle edits to Express-G

Acceptance criteria

* Adding class in Turtle renders node
* Adding subclass in Turtle renders relationship

TKT-029 Sync Express-G edits to graph

Acceptance criteria

* Creating class node produces RDF triples
* Creating subtype line produces RDF triples

TKT-030 Sync selection across views

Acceptance criteria

* Selecting in Turtle focuses diagram node when possible
* Selecting in diagram focuses Turtle definition when possible

⸻

Epic 7A — Context-Sensitive Form and Class Editing

TKT-030A Rename Graph Context tab to Form

Acceptance criteria

* Center tab is named Form
* Graph selection shows the Graph Context form
* Resource selection can show a model-driven Resource form
* Class and Property forms may exist as temporary scaffolding only

TKT-030B Create model-driven Resource form

Acceptance criteria

* Resource form shows selected resource IRI as the identity anchor
* IRI is editable through prefix plus local-name fields
* Resulting full IRI is visible
* IRI change requires explicit apply action
* Duplicate target IRI is blocked and marked red
* Direct triples where the selected resource is the subject can generate editable fields
* Label and comment can be edited when present or applicable
* Field labels use predicate label when available, with compact fallback
* `rdfs:domain`, `rdfs:range`, `rdfs:subClassOf`, `rdfs:subPropertyOf`, and SHACL metadata can drive field generation

TKT-030B.1 Group and hide inherited Resource form fields

Acceptance criteria

* Inherited/applicable fields are grouped by source where possible
* Inherited groups can be collapsed and expanded
* Individual inherited fields can be hidden
* Hidden fields are collected in a collapsible Hidden properties pane
* Hidden field state does not alter the ontology graph
* Hidden/collapsed form state persists in a separate Form Presentation Graph
* Future field order preferences are tracked as a wish-list item for the Form Presentation Graph

TKT-030C Add class hierarchy action buttons

Acceptance criteria

* New class button exists
* New subclass button exists
* Clone class button exists
* Delete class button exists
* Buttons are disabled when the current selection does not support the action
* System classes such as `rdfs:Class` and `rdfs:Resource` cannot be cloned or deleted

TKT-030D Implement new class and new subclass graph patches

Acceptance criteria

* New class creates an `rdfs:Class`
* New class is a subclass of `rdfs:Class`
* New subclass is a subclass of the selected class
* Generated IRI follows the selected IRI strategy
* Generated class includes label, comment, vocabulary membership, and definition/source metadata where available
* Turtle, Class Hierarchy, and Express-G refresh after creation

TKT-030E Implement clone class

Acceptance criteria

* Clone copies direct class metadata
* Clone keeps superclass relationships
* Clone does not clone subclasses by default
* Clone receives a unique IRI according to the selected IRI strategy
* Turtle, Class Hierarchy, and Express-G refresh after clone

TKT-030F Implement delete class with subclass handling

Acceptance criteria

* Delete checks whether the class has subclasses
* If no subclasses exist, the class can be deleted
* If subclasses exist, user chooses between moving subclasses up or deleting the subtree
* Moving subclasses up is the default
* Deleting updates all affected triples and does not leave dangling subclass references

⸻

Epic 8 — Validation

TKT-031 Create validation panel

Acceptance criteria

* Bottom validation tab exists
* List of issues can be displayed

TKT-032 Hook Turtle syntax errors into validation panel

Acceptance criteria

* Syntax issues appear in panel
* Clicking issue navigates to source

TKT-033 Hook SHACL validation pipeline

Acceptance criteria

* Validation can be invoked on canonical graph
* Results displayed in panel

TKT-034 Add graph-context validation

Acceptance criteria

* Invalid prefixes flagged
* Invalid IRIs flagged
* Duplicate prefix bindings flagged

⸻

Epic 9 — Save / Load

TKT-035 Implement ontology graph save

Acceptance criteria

* Semantic graph saved to file/resource

TKT-036 Implement layout graph save

Acceptance criteria

* Layout saved separately

TKT-037 Implement reopen workflow

Acceptance criteria

* Opening saved graph restores ontology and layout together

TKT-038 Dirty state tracking

Acceptance criteria

* Unsaved changes indicator shown
* Separate dirty tracking for ontology and layout is possible

⸻

4. Suggested Order for the First 12 Tickets

If you want the most sensible sequence, I’d start here:

1. TKT-001 Create main IDE window shell
2. TKT-004 Create canonical RDF graph service
3. TKT-005 Implement graph patch model
4. TKT-003 Add tabbed editor region
5. TKT-008 Create Graph Context panel
6. TKT-009 Implement prefix management
7. TKT-012 Integrate text editor component
8. TKT-013 Add Turtle syntax highlighting
9. TKT-014 Implement real-time Turtle parse loop
10. TKT-017 Create diagram canvas shell
11. TKT-018 Render class nodes from graph
12. TKT-028 Sync Turtle edits to Express-G

That gets you to the first true proof point quickly.

⸻
