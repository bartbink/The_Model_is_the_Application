# Form Refactor Plan: Model-Driven Resource Forms

**Date:** May 2, 2026
**Status:** In progress. Phase 1 through Phase 6 are structurally implemented; Phase 7 has started.
**Related ADR:** `0-ADRs/ADR-017-model-driven-resource-forms.md`

## 1. Purpose

This plan describes how to move the Form tab from hand-built Class and Property forms toward a model-driven Resource form engine.

The target architecture is:

```text
selected resource IRI
  -> canonical RDF graph + graph context + RDF(S)/SHACL metadata
  -> resource form projection
  -> rendered form
```

The target is not:

```text
resource type
  -> custom hard-coded semantic form component
```

The renderer is application code. The form structure must be model-driven.

## 2. Audit Summary

The audit found several kinds of hard-coded semantics.

Some are legitimate engine responsibilities. For example, the Turtle editor must know Turtle syntax, and the Express-G renderer must know how to draw Express-G shapes.

Others should migrate into model-driven projection logic. The strongest candidates are the current Class and Property forms.

## 3. Current Hard-Coded Semantics

### 3.1 Form Components

Files:

- `editor-app/src/components/form/ClassForm.tsx`
- `editor-app/src/components/form/PropertyForm.tsx`
- `editor-app/src/components/form/FormPane.tsx`

Current behavior:

- `FormPane` switches on selection type and renders separate class/property components.
- `ClassForm` hard-codes:
  - `rdfs:Class`
  - `rdfs:Resource`
  - `rdfs:label`
  - `rdfs:comment`
  - `rdfs:subClassOf`
  - class-specific rename and parent update actions
- `PropertyForm` hard-codes:
  - `rdf:Property`
  - RDFS seed properties
  - common XSD range datatype options
  - `rdfs:label`
  - `rdfs:comment`
  - `rdfs:subPropertyOf`
  - `rdfs:domain`
  - `rdfs:range`
  - property-specific rename and reference update actions

Assessment:

- These forms are useful MVP scaffolding.
- They violate ADR-017 as a long-term architecture.
- Their identity sections are mostly reusable.
- Their field sections should be replaced by a generic predicate-driven form projection.

Refactor target:

- Replace `ClassForm` and `PropertyForm` with a shared `ResourceForm`.
- Keep small presentation components such as `IdentitySection`, `LiteralField`, and `ReferenceField`.
- Move semantic field discovery into `ResourceFormEngine`.

### 3.2 Store Actions

File:

- `editor-app/src/core/state/useEditorStore.ts`

Current behavior:

- Class and property operations have separate action families:
  - `renameClassIri`
  - `renamePropertyIri`
  - `updateClassLiterals`
  - `updatePropertyLiterals`
  - `updateClassParents`
  - `updatePropertyParents`
  - `updatePropertyReferences`
- Class/property creation still needs resource-specific commands.

Assessment:

- Resource-specific create/delete commands are acceptable at the command layer because commands express user intent.
- Generic value mutation should converge:
  - rename resource
  - set literal values
  - set named-node values
  - apply field patch

Refactor target:

- Add generic store actions:
  - `renameResourceIri(oldIri, newIri)`
  - `updateResourceLiteralValues(subjectIri, predicateIri, values)`
  - `updateResourceNamedNodeValues(subjectIri, predicateIri, objectIris)`
  - later: `applyResourceFieldPatch(patch)`
- Keep command-level actions such as `createClass` and `createProperty` until model-driven creation commands are designed.

### 3.3 Graph Engine

File:

- `editor-app/src/core/graph/GraphEngine.ts`

Current behavior:

- Good generic graph operations already exist or have begun:
  - `renameResource`
  - `resourceExists`
  - `getLiteralValues`
  - `setLiteralValues`
  - `getNamedNodeValues`
  - `setNamedNodeValues`
  - `getDisplayLabel`
  - label subproperty inference
- Class/property helper methods are still specialized:
  - `getClassParents`
  - `setClassParents`
  - `getPropertyParents`
  - `setPropertyParents`
  - `addClass`
  - `addProperty`
  - `cloneClass`
  - `cloneProperty`
  - `deleteClass`
  - `deleteProperty`

Assessment:

- Generic RDF operations belong in `GraphEngine`.
- Resource-specific command helpers are acceptable while the MVP still exposes class/property actions.
- The future form engine should use generic query helpers, not direct class/property form code.

Refactor target:

- Add a read/query API for form projection:
  - `getSubjectQuads(subjectIri)`
  - `getPredicateMetadata(predicateIri)`
  - `getSubPropertyClosure(propertyIri)`
  - `getSuperclassClosure(classIri)`
  - `getApplicablePredicatesForResource(subjectIri)`
- Move repeated RDF list reading into a shared graph utility because hierarchy and Express-G both parse SHACL lists.

### 3.4 Hierarchy Panes

Files:

- `editor-app/src/components/hierarchy/ClassHierarchyPane.tsx`
- `editor-app/src/components/hierarchy/PropertyHierarchyPane.tsx`

Current behavior:

- Class hierarchy hard-codes:
  - `rdfs:Resource`
  - `rdfs:Class`
  - `rdfs:subClassOf`
  - SHACL `sh:xone` dimension interpretation
  - seeded root behavior for `rdfs:Class` under `rdfs:Resource`
- Property hierarchy hard-codes:
  - `rdf:Property`
  - RDFS seed properties
  - `rdfs:subPropertyOf`
  - seed parent relationship for `rdfs:isDefinedBy -> rdfs:seeAlso`

Assessment:

- Hierarchy panes are projections, so some root and relation configuration is legitimate.
- The projection logic should move out of UI components.
- Seed classes/properties should be represented as projection configuration or loaded vocabulary, not scattered component constants.

Refactor target:

- Create projection modules:
  - `ClassHierarchyProjection`
  - `PropertyHierarchyProjection`
- Centralize RDF/RDFS/SHACL constants.
- Prefer graph-derived roots when the model provides them.
- Keep `rdfs:Resource`, `rdfs:Class`, and `rdf:Property` as bootstrap defaults only.

### 3.5 Express-G Projection

File:

- `editor-app/src/components/expressg/ExpressGCanvas.tsx`

Current behavior:

- Express-G projection is mostly embedded in the React component.
- It hard-codes:
  - class detection and ordering through `rdfs:Class` and `rdf:type`
  - subclass routing through `rdfs:subClassOf`
  - property attribute generation from direct subject triples
  - property attribute generation from `rdf:Property` + `rdfs:domain` + `rdfs:range`
  - inherited attributes through superclass chains
  - SHACL `sh:xone` dimension interpretation
  - filtering out `rdf:type`, `rdfs:subClassOf`, and label properties

Assessment:

- Express-G is one of the accepted hard-coded utility engines.
- Drawing rules and notation rules belong in the Express-G engine.
- RDF(S)/SHACL interpretation should still be factored into an Express-G projection layer, not mixed into the React canvas.
- Some of this projection logic can be shared with the Resource form engine, especially:
  - superclass closure
  - subproperty closure
  - applicable predicates
  - label resolution
  - SHACL list reading

Refactor target:

- Create `ExpressGProjectionEngine`.
- Move graph-to-diagram projection out of `ExpressGCanvas`.
- Reuse graph interpretation helpers from a shared semantic query layer.
- Keep the React component focused on rendering nodes, edges, layout events, and controls.

### 3.6 Turtle Editor

Files:

- `editor-app/src/components/editor/TurtleEditor.tsx`
- `editor-app/src/components/editor/turtleLanguage.ts`

Current behavior:

- Turtle syntax highlighting is hard-coded.
- Autocomplete suggests prefixes and basic Turtle keywords.
- Scoped snippets are generated for class/property selections.

Assessment:

- Turtle syntax knowledge is a legitimate hard-coded utility surface.
- Prefix and resource autocomplete should become more model-aware over time.

Refactor target:

- Keep Turtle syntax hard-coded.
- Move autocomplete resource suggestions into a query helper:
  - prefixes
  - known classes
  - known properties
  - predicates applicable to current subject

### 3.7 Graph Context and Respecter Metadata

Files:

- `editor-app/src/components/context/GraphContextEditor.tsx`
- `editor-app/src/core/documentation/respecter.ts`
- `editor-app/src/core/graph/GraphEngine.ts`

Current behavior:

- Graph context form is explicitly structured around graph identity, namespaces, ontology documentation, and Respecter config.
- Respecter-specific metadata predicates are hard-coded.

Assessment:

- Graph Context is a special editor surface, not a generic resource form.
- It is acceptable for the MVP to remain structured because it controls serialization context and external documentation export.
- Respecter-specific config should remain isolated in the documentation module.

Refactor target:

- Keep Graph Context separate from Resource forms.
- Consider later whether ontology metadata fields can also be rendered by Resource form projection when the selected resource is the graph IRI.

## 4. Target Architecture

### 4.1 New Modules

Suggested files:

```text
editor-app/src/core/rdf/constants.ts
editor-app/src/core/rdf/semanticQueries.ts
editor-app/src/core/form/ResourceFormEngine.ts
editor-app/src/core/form/FormPresentationEngine.ts
editor-app/src/core/form/FormPresentationGraph.ts
editor-app/src/components/form/ResourceForm.tsx
editor-app/src/components/form/fields/IdentitySection.tsx
editor-app/src/components/form/fields/LiteralField.tsx
editor-app/src/components/form/fields/ReferenceField.tsx
editor-app/src/components/form/fields/InheritedFieldGroup.tsx
editor-app/src/components/form/fields/HiddenPropertiesPane.tsx
```

### 4.2 Shared RDF Constants

Move repeated IRIs into one constants module:

- RDF namespace terms
- RDFS namespace terms
- SHACL namespace terms
- XSD common datatypes
- bootstrap system resources

This reduces duplicated strings and clarifies which constants are protocol-level bootstrap knowledge.

### 4.3 Semantic Query Layer

Create generic graph query helpers:

- subject direct triples
- literal values
- named-node values
- display label with label subproperty support
- subproperty closure
- superclass closure
- RDF list reading
- predicate metadata
- applicable predicates for a selected resource
- system/bootstrap resource checks

The form, hierarchy panes, and Express-G projection should use these helpers instead of each re-implementing RDF(S) interpretation.

### 4.4 Resource Form Projection

`ResourceFormEngine` should take:

- selected resource IRI
- `GraphEngine` or RDF store
- graph context/prefixes
- form presentation state
- later: SHACL shape index

It should return a form model:

```ts
interface ResourceFormModel {
  identity: ResourceIdentityModel;
  directGroups: ResourceFieldGroup[];
  inheritedGroups: ResourceFieldGroup[];
  hiddenFields: ResourceField[];
  diagnostics: ResourceFormDiagnostic[];
}
```

Each field should include:

- subject IRI
- predicate IRI
- field label
- field description
- direct/inherited/applicable source
- value kind: literal, named node, datatype, boolean, date, choice, unknown
- values
- cardinality
- editable state
- validation state
- hidden state

### 4.5 Form Presentation Graph

Add a separate persistence model for form UI state.

First fields:

- hidden inherited fields
- collapsed inherited groups

Future fields:

- field order
- pinned/favorite fields
- user/workspace preferences

Suggested key shape:

```text
resource IRI + predicate IRI + source context -> presentation state
```

Important rule:

Form presentation state must never be written into the ontology graph.

## 5. Migration Plan

### Phase 1 — Shared Constants and Queries

Goal:

Reduce duplicated RDF(S)/SHACL constants and graph interpretation logic.

Steps:

1. Add `core/rdf/constants.ts`.
2. Add `core/rdf/semanticQueries.ts`.
3. Move RDF list reading into shared queries.
4. Replace duplicated constants in forms, hierarchy panes, and Express-G with shared constants.
5. Keep behavior unchanged.

Verification:

- `npm run build`
- `npm run lint`
- Manual check: class hierarchy, property hierarchy, Turtle snippets, Express-G view.

Status:

- Implemented.
- Added `core/rdf/constants.ts`.
- Added `core/rdf/semanticQueries.ts`.
- Updated forms, hierarchy panes, GraphEngine, store code, and Express-G to use shared constants/helpers.
- Build and lint passed.

### Phase 2 — Resource Form Engine Skeleton

Goal:

Introduce the projection layer without replacing UI yet.

Steps:

1. Add `ResourceFormEngine.ts`.
2. Generate identity model for any selected resource.
3. Generate direct field groups from subject triples.
4. Generate labels and comments from predicate metadata.
5. Add unit-like assertions or lightweight tests when test infrastructure exists.

Verification:

- Existing Class and Property forms still render.
- Resource form projection output can be logged or inspected in development.

Status:

- Implemented.
- Added `core/form/ResourceFormEngine.ts`.
- The skeleton projects identity and grouped direct predicate fields.
- The projection now includes applicable literal field groups for class and property resources.
- The shared applicable literal predicate bridge lives in `ResourceFormEngine`.
- Generic store actions exist for resource IRI rename, literal values, and named-node values.
- Temporary applicable literal fields in `ClassForm` and `PropertyForm` now persist through the generic resource literal action.
- Class and Property forms still render through their existing components.
- Phase 3 followed by making `ClassForm` consume `projectResourceForm` while preserving the current UI.

### Phase 3 — Replace ClassForm Internals

Goal:

Make the current class form use the generic projection model.

Steps:

1. Keep `ClassForm` as a wrapper temporarily.
2. Feed it a `ResourceFormModel`.
3. Render identity from the shared identity model.
4. Render `rdfs:label`, `rdfs:comment`, and `rdfs:subClassOf` from generic field definitions.
5. Preserve current UX and behavior.

Verification:

- Rename class IRI.
- Edit labels/comments.
- Edit superclasses.
- Turtle updates.
- Class hierarchy updates.
- Express-G remains unchanged.

Status:

- Implemented.
- `ClassForm` now consumes `projectResourceForm`.
- Class identity uses the shared projection identity model.
- `rdfs:label`, `rdfs:comment`, and `rdfs:subClassOf` are initialized from generic direct field definitions.
- Applicable class literal fields render from the projection's applicable groups.
- Class rename, literal edits, and superclass edits use generic resource actions.
- Existing visible UI is preserved.
- Build and lint passed.

### Phase 4 — Replace PropertyForm Internals

Goal:

Make the current property form use the same projection model.

Steps:

1. Keep `PropertyForm` as a wrapper temporarily.
2. Feed it a `ResourceFormModel`.
3. Render `rdfs:label`, `rdfs:comment`, `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range` from generic field definitions.
4. Preserve current UX and behavior.

Verification:

- Rename property IRI.
- Edit labels/comments.
- Edit subproperty/domain/range.
- Turtle updates.
- Property hierarchy updates.
- Express-G domain/range attributes update.

Status:

- Implemented.
- `PropertyForm` now consumes `projectResourceForm`.
- Property identity uses the shared projection identity model.
- `rdfs:label`, `rdfs:comment`, `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range` are initialized from generic direct field definitions.
- Applicable property literal fields render from the projection's applicable groups.
- Property rename, literal edits, parent edits, domain edits, and range edits use generic resource actions.
- The existing `rdf:Property` fallback remains presentation-only and is not written as a parent triple.
- Existing visible UI is preserved.
- Build and lint passed.

### Phase 5 — Create ResourceForm Component

Goal:

Remove semantic duplication between `ClassForm` and `PropertyForm`.

Steps:

1. Add `ResourceForm.tsx`.
2. Move shared rendering into:
   - `IdentitySection`
   - `LiteralField`
   - `ReferenceField`
3. Let `FormPane` render `ResourceForm` for any resource selection.
4. Delete or reduce `ClassForm` and `PropertyForm` to thin aliases if still useful.

Verification:

- Graph selection still shows Graph Context.
- Class selection shows generated Resource form.
- Property selection shows generated Resource form.
- Existing interactions still work.

Status:

- Implemented.
- Added `components/form/ResourceForm.tsx`.
- Moved shared identity, literal field, reference field, applicable literal field, and form styling into `ResourceForm`.
- `ClassForm` is now a thin wrapper that supplies class-specific literals, superclass options, and protection rules.
- `PropertyForm` is now a thin wrapper that supplies property-specific literals, subproperty/domain/range options, and protection rules.
- `FormPane` still routes graph/class/property selections as before.
- Post-implementation polish: replaced the separate blue "Add {label}" buttons at the bottom of each field with inline `+` icons rendered next to the trash can on the last row (grid columns updated to `28px minmax(0,1fr) 30px 30px` for literals and `minmax(0,1fr) 30px 30px` for references). The `+` only appears on the last row and respects `disabled` state for protected resources.
- Build and lint passed.

### Phase 6 — Inherited Groups and Hide State

Goal:

Implement ADR-017 inherited field management.

Hidden field state is hierarchical. When a user hides or shows a form field on a
selected class or property, that explicit setting applies to that resource and
to its child resources until a child resource defines its own explicit setting.

Class form visibility inherits through `rdfs:subClassOf`. Property form
visibility inherits through `rdfs:subPropertyOf`.

The effective field state is resolved by nearest explicit setting:

1. Check the selected class or property.
2. If no setting exists, walk up the relevant hierarchy.
3. Use the nearest ancestor setting.
4. If no setting exists, the field is visible by default.

The Form Presentation Graph must store both `hidden` and `visible` states.
`visible` is required so a subclass or subproperty can override an inherited
hidden state.

The presentation graph is linked to the current ontology graph IRI, but remains
separate from the ontology graph shown in the Turtle tab. Hiding or showing a
field must never write semantic triples, delete values, or change Turtle output.

Steps:

1. Add inherited/applicable field groups:
   - superclass
   - parent property
   - domain/range applicability
   - SHACL shape, later
2. Add collapse/expand controls per inherited group.
3. Add hide controls per inherited field.
4. Add Hidden properties pane at the bottom of the form.
5. Add `FormPresentationGraph` and persistence.

Verification:

- Hide a field on a class and confirm subclasses inherit the hidden state.
- Show the same field on one subclass and confirm that subclass and its children override the inherited hidden state.
- Hide a field on a property and confirm subproperties inherit the hidden state.
- Hidden fields do not affect Turtle.
- Hidden fields persist after reload.
- Collapsed groups persist after reload.
- Hidden field validation issues remain visible in summary or hidden pane.

Status:

- Started.
- Added `core/form/FormPresentationGraph.ts`.
- The presentation graph stores explicit `hidden` and `visible` field states separately from ontology Turtle.
- Visibility records are keyed by ontology graph IRI, resource type, selected resource IRI, field predicate IRI, and field source.
- Effective visibility uses nearest explicit setting wins:
  - selected class/property first
  - then superclass ancestors through `rdfs:subClassOf`
  - or parent-property ancestors through `rdfs:subPropertyOf`
  - visible by default if no setting exists
- The editor store now persists form presentation state to localStorage under `editor-form-presentation-v1`.
- Resource IRI rename migrates matching form presentation records.
- `ResourceForm` now shows hide controls for rendered direct and applicable fields.
- Hidden fields are removed from the visible field list and collected in a collapsed Hidden properties pane.
- Showing a hidden field records an explicit `visible` override on the selected class or property.
- Added persisted collapse/expand state for Resource form groups.
- Direct properties and Applicable properties now render as separate collapsible groups.
- The Hidden properties pane collapse state is persisted in the Form Presentation Graph.
- Domain-driven inherited groups are now populated:
  - class forms group fields inherited through superclass domains
  - property forms group fields inherited through parent-property domains
- Inherited field groups still use the same field visibility source as applicable fields, so hiding a field on a parent class/property flows to child classes/properties.
- Hidden properties now carry field diagnostics from the form model.
- The Hidden properties pane shows error and warning badges when hidden fields have diagnostics.
- Build and lint passed.

Remaining:

- Expand inherited groups beyond domain-driven literal fields where needed.
- Connect future SHACL validation diagnostics into `ResourceFormModel.diagnostics`.

### Phase 7 — SHACL-Driven Fields

Goal:

Use SHACL for richer field generation and validation.

UX rule:

- The user edits modelling intent, not SHACL syntax.
- Any derivable SHACL detail should stay hidden.
- For example, a relationship target class implies `sh:class`; the user should see the target class, not a separate `sh:class` control.
- `sh:path`, `sh:property`, and `sh:targetClass` are structural storage details and should not be shown as fields.
- `sh:name`, `sh:description`, `sh:group`, and `sh:order` are used to shape the form UI, but the user sees labels, help text, sections, and field order.

Steps:

1. Build SHACL shape index.
2. Interpret:
   - `sh:property`
   - `sh:path`
   - `sh:minCount`
   - `sh:maxCount`
   - `sh:datatype`
   - `sh:class`
   - `sh:in`
   - `sh:nodeKind`
   - `sh:name`
   - `sh:description`
   - `sh:group`
   - `sh:order`
3. Add cardinality-aware controls.
4. Add required field indicators.
5. Add order editing for non-identifying fields.
   - Normal mode hides order controls.
   - Reorder mode shows up/down arrows next to movable property fields.
   - Identifying fields stay fixed at the top.
   - Moving a SHACL-backed field updates `sh:order`.
6. Add grouping controls.
   - The user sees form section names.
   - The graph stores `sh:PropertyGroup`, `sh:group`, and `sh:order`.
7. Connect validation state to fields.

Initial SHACL GUI functions:

- Cardinality: show multiplicity such as `0..1`, `1..1`, `0..*`, `1..*`, or custom; store `sh:minCount` and `sh:maxCount`.
- Value type: show simple field types or relationship target classes; store `sh:datatype`, `sh:nodeKind`, and derivable `sh:class`.
- Allowed values: show a list/dropdown editor; store `sh:in`.
- Distinct subclass dimensions: let the user select sibling classes and press a command such as "Make mutually exclusive"; store `sh:xone`.
- Grouping and order: show section names and optional reorder arrows; store `sh:group` and `sh:order`.

Verification:

- SHACL constraints produce expected fields.
- Invalid values show field-level issues.
- Validation panel and form agree.

Status:

- Started.
- Expanded shared SHACL constants in `core/rdf/constants.ts`.
- Added a SHACL literal property shape index foundation in `ResourceFormEngine`.
- The form engine now recognizes node shapes with:
  - `sh:targetClass`
  - `sh:property`
  - `sh:path`
  - `sh:minCount`
  - `sh:maxCount`
  - `sh:datatype`
  - `sh:in`
  - `sh:nodeKind`
  - `sh:name`
  - `sh:description`
  - `sh:group`
  - `sh:order`
- The user-facing rule is now explicit: show modelling intent and hide derivable SHACL syntax.
- Literal SHACL property shapes are projected into collapsible form groups.
- SHACL group labels come from `sh:group` / `rdfs:label` when available.
- SHACL fields use `sh:name` and `sh:description` when available.
- SHACL groups and fields are sorted by `sh:order` when available.
- `sh:minCount` and `sh:maxCount` create field diagnostics in `ResourceFormModel.diagnostics`.
- Hidden SHACL fields can surface those diagnostics through the Phase 6 Hidden properties pane.
- The Resource form now has a Reorder mode.
- Reorder mode shows up/down arrows only for visible SHACL-backed fields with property shapes.
- Moving those fields writes `sh:order` back to the graph and Turtle tab.
- The current sample `vocab.ttl` does not yet include SHACL property shapes, so this is infrastructure-first.
- Build and lint passed.

Remaining:

- Add reference controls for target-class relationships derived from `sh:class` and IRI/node-kind shapes, without exposing `sh:class` as a visible control.
- Add choice controls for `sh:in`.
- Add required field indicators in visible fields.
- Add group rename / group order controls.
- Connect form diagnostics to the bottom Validation panel.

## 6. Hard-Coded Semantics: Keep, Move, or Review

### Keep as Engine Logic

- Turtle syntax rules.
- Express-G shape rendering.
- Express-G connector drawing.
- Browser file open/save feature detection.
- Respecter config serialization, while kept isolated.

### Move into Shared Model Interpretation

- Label resolution.
- Comment/definition resolution.
- Subclass closure.
- Subproperty closure.
- RDF list reading.
- Applicable predicates from domain/range.
- Direct subject field extraction.
- System/bootstrap resource checks.
- Common datatype choices.

### Review Later

- Whether graph ontology metadata should use generic Resource form projection.
- Whether property and class hierarchy root seeds should come from bundled vocabulary instead of code.
- Whether Express-G inherited attributes and Resource form inherited fields can share one inheritance engine.
- Whether the Express-G Inherited toggle should be backed by the same projection model as the Resource form inherited groups.
- Whether field visibility/order preferences are per browser, per file, per user, or per workspace.
- Add a richer Turtle test file with multiple SHACL `sh:xone` dimensions and deeper subclass chains for checking Express-G routing and inherited attributes.

## 7. First Refactor Slice Recommendation

The safest first code slice is:

1. Add shared RDF constants.
2. Add semantic query helpers.
3. Move duplicate `getLocalName`, `getPrefixForIri`, `compactIri`, RDF list reading, and label fallback logic into shared helpers.
4. Update `ClassForm`, `PropertyForm`, hierarchy panes, and Express-G to use those helpers without changing behavior.

This gives us a clean base for `ResourceFormEngine` without a risky UI rewrite.

## 8. Success Criteria

The refactor is successful when:

- `FormPane` renders a generic Resource form for class and property selections.
- The Resource form body is generated from graph predicates and metadata.
- Class and Property forms no longer contain separate semantic field logic.
- Inherited/applicable fields are grouped.
- Inherited fields can be hidden and restored.
- Hidden/collapsed form state persists in a Form Presentation Graph.
- Ontology Turtle is unchanged by form presentation preferences.
- Existing Express-G locked-in behavior is preserved.
