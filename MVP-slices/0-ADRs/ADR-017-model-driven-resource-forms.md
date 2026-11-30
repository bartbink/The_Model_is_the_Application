# ADR-017 — Model-Driven Resource Forms

- **Status:** Accepted
- **Date:** 2026-05-02
- **Deciders:** Project team
- **Technical Story / Context:** Ontology Editor MVP / context-sensitive Form tab

## Context

The platform principle is that the model is the application. The Ontology Editor has two known hard-coded utility surfaces: the Turtle editor and the Express-G diagram engine. Forms should not become a third hard-coded semantic surface.

The current MVP has separate Class and Property form implementations. They are useful scaffolding, but they encode too much resource-specific meaning in application code. For example, a class form knows about `rdfs:subClassOf`, while a property form knows about `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range`.

This conflicts with the intended architecture. A form should interpret the RDF(S) and SHACL model. Subclasses and subproperties should inherit behavior through the model and drive form generation where possible.

The editor also needs a way to manage many inherited fields. As ontologies grow, inherited or applicable predicates can become numerous. Users need to collapse groups, hide fields they do not need at the moment, and restore hidden fields later. This presentation state must be persisted without polluting the ontology graph.

## Decision

The context-sensitive Form tab will move toward a generic model-driven resource form.

The form has two conceptual parts:

1. **Identity anchor**
   The selected resource IRI is the anchor of the form. The identity section exposes compact IRI, full IRI, prefix/local-name editing, and rename behavior.

2. **Predicate-driven attributes**
   The body of the form is generated from predicates that bind to the selected subject. These fields are derived from the canonical RDF graph and graph context, including RDF(S) and SHACL metadata.

Form fields must be derived from model information whenever that information exists, including:

- direct triples where the selected resource is the subject
- predicate labels from `rdfs:label` or subproperties of `rdfs:label`
- predicate descriptions from `rdfs:comment` or definition-like subproperties
- object type hints from `rdfs:range`
- subject applicability from `rdfs:domain`
- inherited predicate behavior through `rdfs:subPropertyOf`
- class behavior through `rdfs:subClassOf`
- SHACL shapes for cardinality, required fields, value class, datatype, choices, and validation
- SHACL presentation metadata such as `sh:name`, `sh:description`, `sh:group`, and `sh:order`

Hard-coded form components are allowed only as rendering infrastructure. The meaning of fields, labels, allowed values, cardinality, and validation must come from the model whenever possible.

The user-facing form must show modelling intent, not SHACL syntax. Derivable SHACL details should stay hidden where possible. For example, a relationship target class may be stored as `sh:class`, but the user should see the target class, not a separate `sh:class` setting. Likewise, `sh:path`, `sh:property`, and `sh:targetClass` are storage structure and should not be shown as editable fields.

Class and Property forms should therefore converge toward one resource form engine. They may remain as temporary MVP scaffolding during the transition.

### Inherited and Applicable Fields

The generated form shall distinguish between:

- **Direct attributes:** triples where the selected resource is the subject.
- **Inherited or applicable attributes:** fields inferred or suggested through `rdfs:subClassOf`, `rdfs:subPropertyOf`, `rdfs:domain`, `rdfs:range`, and SHACL shapes.

Inherited or applicable fields shall be grouped by source where possible, for example:

- inherited from superclass
- inherited from parent property
- applicable through domain/range
- required or suggested by SHACL shape

Each inherited group shall be collapsible and expandable.

Each inherited field shall have a hide control next to it. Hidden fields are not deleted from the ontology and do not change model semantics. Hiding is presentation state only.

Hidden fields shall be collected at the bottom of the form in a collapsible **Hidden properties** pane. The pane should show a count, such as `Hidden properties (7)`, when useful.

Validation must still account for hidden fields. If a hidden field has a validation issue, the form should surface that issue in the hidden pane or group summary so the user is not misled.

### SHACL Grouping and Order

SHACL-backed fields may be grouped and ordered through `sh:PropertyGroup`, `sh:group`, and `sh:order`.

The normal form view should stay quiet. It should not show ordering controls unless the user explicitly enters an order-editing mode.

In order-editing mode:

- non-identifying SHACL-backed fields may show up/down arrows
- identifying fields stay fixed at the top
- moving a field updates its property shape `sh:order`
- group names are shown as form section names, not as `sh:group` syntax

Group rename and group ordering should be presented as section-level editing controls when implemented.

Hidden and visible field settings are hierarchical. A setting made on a selected
class applies to that class and to its subclasses through `rdfs:subClassOf`.
A setting made on a selected property applies to that property and to its
subproperties through `rdfs:subPropertyOf`.

The effective state uses nearest explicit setting wins:

1. Check the selected class or property for an explicit field state.
2. If none exists, walk up the relevant parent hierarchy.
3. Use the nearest inherited explicit state.
4. If no explicit state exists, the field is visible by default.

The Form Presentation Graph records both `hidden` and `visible` states.
`visible` is required because a subclass or subproperty must be able to override
an inherited hidden setting from its parent.

Recommended default behavior:

- direct fields are expanded by default
- inherited groups may be collapsed by default once they become numerous
- the hidden properties pane is collapsed by default

### Form Presentation State

Hidden field state, collapsed group state, and similar form presentation preferences shall be persisted outside the ontology graph.

This state shall live in a separate **Form Presentation Graph**.

The Form Presentation Graph records UI preferences such as:

- hidden inherited properties
- collapsed or expanded inherited groups
- future field order preferences
- future pinned or favorite fields

This graph is keyed by selected resource IRI, predicate IRI, and inheritance/source context where needed.

The Form Presentation Graph must remain semantically separate from:

- the ontology graph
- the Express-G layout graph

## Options Considered

### Option A — Keep Class and Property Forms as Separate Semantic Components

Pros:
- quick to implement for the current MVP
- easy to reason about for a small fixed set of fields

Cons:
- violates the model-driven application principle
- duplicates RDF(S) behavior in code
- does not scale to custom classes, custom properties, or SHACL-driven forms
- makes subclasses and subproperties less meaningful as model constructs

### Option B — Generate Resource Forms from RDF(S) and SHACL

Pros:
- aligns with "the model is the application"
- allows subclasses and subproperties to inherit form behavior
- supports arbitrary domain models without writing custom form components
- creates a path to SHACL-driven validation and cardinality-aware fields

Cons:
- requires a form projection engine
- needs careful grouping and hiding behavior for inherited fields
- more demanding test coverage is needed

### Option C — Persist Hidden Form State in the Ontology Graph

Pros:
- one fewer persistence unit
- simple to serialize with the ontology

Cons:
- pollutes domain semantics with editor UI state
- violates the separation between model meaning and presentation state
- makes ontology exports carry local editor preferences

### Option D — Persist Hidden Form State in the Express-G Layout Graph

Pros:
- reuses an existing non-semantic persistence unit
- simple MVP path

Cons:
- mixes diagram layout concerns with form presentation concerns
- makes the layout graph concept too broad
- harder to evolve form preferences independently

### Option E — Persist Hidden Form State in a Separate Form Presentation Graph

Pros:
- clean separation of concerns
- keeps form UI preferences out of ontology semantics
- keeps diagram layout and form presentation independently evolvable
- creates room for future field order, pinning, and personal preferences

Cons:
- adds a third persistence unit
- requires coordinated save/load behavior

## Consequences

### Positive

- Forms align with the core platform principle.
- Resource-specific forms become temporary scaffolding, not the target architecture.
- SHACL and RDF(S) metadata can drive form fields, labels, validation, and value controls.
- Large inherited field sets can be managed through grouping, collapse, hide, and restore behavior.
- Hidden field preferences persist without changing ontology semantics.

### Negative

- The form system becomes more complex than hand-built Class and Property forms.
- A Form Presentation Graph needs its own persistence and reload logic.
- The MVP must eventually refactor existing form code into a shared resource form projection engine.

### Neutral / Follow-up

- Field order preferences are explicitly on the wish list, not required for the first refactor.
- The current Class and Property forms can remain until the generic form engine replaces them.
- The Form Presentation Graph may later support user-specific or workspace-specific preferences.

## Scope

This decision affects:

- context-sensitive Form tab
- Class form
- Property form
- future generic Resource form
- graph context and prefix display
- SHACL validation display
- save/load persistence
- editor presentation state

## Notes

The renderer is application code. The form structure is model-driven.

The target flow is:

```text
selected resource -> canonical graph + graph context + SHACL/RDF(S) metadata -> form projection -> rendered form
```

The target flow is not:

```text
resource type -> custom hard-coded form component
```

## Related ADRs

- ADR-004 — Canonical RDF Graph in Client Memory
- ADR-005 — View-Graph-View Synchronization Model
- ADR-006 — Semantic Changes as Triple Patches
- ADR-008 — Separate Layout Persistence
- ADR-011 — Last Valid Graph State Protection
- ADR-012 — Layered Validation Pipeline
