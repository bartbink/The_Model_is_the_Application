# Session Handoff: Ontology Editor MVP

**Date:** May 6, 2026
**Current Status:** The usable Express-G vertical slice is implemented and remains the locked-in visual baseline. The app now also has a polished context-sensitive Form tab, Graph Context IRI strategy, native Turtle open/save, Turtle wrap toggle, class editing actions, property hierarchy actions, class and property forms rendered through a shared `ResourceForm`, Phase 6 hierarchical hide/show state through a separate Form Presentation Graph, Phase 7 SHACL-driven field infrastructure, an enriched `vocab.ttl` ontology context, and a right-side property hierarchy. The most recent work touched up Express-G property labels, subclass lollipop routing, stale layout handling, and the visibility of the Inherited toggle. The Inherited toggle still needs follow-up testing and finishing.

## 1. Implemented Baseline

The `editor-app` contains a working single-page ontology editor prototype:

- IDE-style workspace shell with top menu, left pane, center tabs, right pane, and bottom validation area
- context-sensitive Form tab:
  - Graph selection shows Graph Context
  - Class selection shows Class form
  - Property selection shows Property form
- Graph Context form for base IRI, prefixes, graph IRI, ontology documentation metadata, Respecter query settings, IRI strategy, and native Turtle save/open
- `vocab.ttl` is enriched with ontology metadata:
  - `@base <https://w3c/eu/>`
  - `owl:Ontology` graph subject `<graphs/vocab>`
  - `webuild:` preferred namespace
  - title, description, abstract, version, modified date, creator, contributor, license, download URL, and review status
- Turtle word-wrap preference
- Monaco Turtle editor with syntax highlighting, diagnostics, and autocomplete
- N3-backed canonical in-memory RDF graph
- Zustand-backed shared state
- React Flow Express-G canvas
- right-side Property Explorer:
  - shows a collapsible `rdf:Property` tree
  - seeds the tree with core RDFS properties such as `rdfs:label`, `rdfs:comment`, `rdfs:seeAlso`, `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range`
  - uses `rdfs:subPropertyOf` triples to place custom properties below their parent property
  - handles properties that are also used as predicates, such as a property using itself for its own definition text
  - has action buttons for new property, new subproperty, clone property, and delete property
  - promotes property selection into shared editor state
- Class Hierarchy pane based on `rdfs:subClassOf`, rooted at `rdfs:Resource`
- Dimension-aware Class Hierarchy rendering:
  - SHACL `sh:xone` lists are treated as distinct class dimensions.
  - Classes in the same `sh:xone` dimension are bundled together.
  - Dimension bundles are ordered by the alphabetically first class in the bundle.
  - Classes inside a bundle are ordered alphabetically.
  - Each dimension gets a stable pastel dot color in the hierarchy.
- Class hierarchy selection scope:
  - `Graph` row shows the full Turtle file and full Express-G diagram.
  - Class rows show a read-only Turtle snippet for that class and an Express-G diagram for only that class and its attributes.
  - Property rows show a read-only Turtle snippet for that property. Express-G currently remains graph-scoped for property selection.
  - Clicking class text selects the class; clicking only the chevron toggles the tree.
- localStorage persistence for Turtle text, graph context, and layout
- Class Hierarchy action buttons for new class, new subclass, clone class, and delete class
- Class form behavior:
  - IRI is editable through prefix plus local-name fields.
  - The full resulting IRI is visible.
  - IRI changes require an explicit apply action, not live keystroke renames.
  - Duplicate target IRIs are blocked and shown with a red error state.
  - `rdfs:label` and `rdfs:comment` are editable as repeatable literal rows.
  - Literal rows support language tags by typing values like `Label @en`.
  - Literal rows show language flag indicators when a language tag is present.
  - `rdfs:subClassOf` is editable as repeatable superclass rows.
  - Applicable literal predicates based on `rdfs:domain` render as editable fields.
  - A predicate domain of `rdfs:Resource` applies to all selected classes.
  - A predicate domain on a superclass applies to subclasses.
  - System classes such as `rdfs:Class` and `rdfs:Resource` cannot be renamed.
- Property form behavior:
  - IRI is editable through prefix plus local-name fields.
  - The full resulting IRI is visible.
  - IRI changes require an explicit apply action.
  - Duplicate target IRIs are blocked and shown with a red error state.
  - `rdfs:label` and `rdfs:comment` are editable as repeatable literal rows.
  - Literal rows support language tags by typing values like `Label @en`.
  - `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range` are editable as repeatable reference rows.
  - `rdfs:range` offers existing classes plus common XSD datatypes.
  - Applicable literal predicates based on `rdfs:domain` render as editable fields.
  - Predicate domains of `rdf:Property` and `rdfs:Resource` apply to selected properties.
  - Core properties such as `rdf:Property` and seeded RDFS properties cannot be renamed.
- Class action behavior:
  - New class creates an `rdfs:Class` under `rdfs:Class`.
  - New subclass creates an `rdfs:Class` under the selected class.
  - Generated class IRIs follow the selected IRI strategy.
  - Clone class copies direct class metadata and superclass relationships, but not subclasses by default.
  - Delete class checks for subclasses. If subclasses exist, user chooses whether to move subclasses up or delete the subtree. Moving up is the safer default.
  - Renaming a class IRI updates triples where the old IRI appears as subject or object, preserves layout association where possible, and updates current selection.
- Property action behavior:
  - New property creates an `rdf:Property` at the Property Explorer root.
  - New subproperty creates an `rdf:Property` under the selected property using `rdfs:subPropertyOf`.
  - Generated property IRIs follow the selected IRI strategy.
  - Clone property copies direct property metadata and relationships, but not subproperties by default.
  - Delete property checks for subproperties. If subproperties exist, user chooses whether to move subproperties up or delete the subtree. Moving up is the safer default.
  - `rdf:Property` and seeded core RDFS properties are protected from clone/delete.

## 2. Express-G Locked-In Behavior

The current Express-G behavior is the baseline:

- `rdfs:Class` resources render as yellow class boxes.
- Resources typed through a class type hierarchy also render as class boxes.
  Example: if `PMR:Class rdfs:subClassOf rdfs:Class`, then `PMR:Anything a PMR:Class` renders as a class box.
- Class boxes are laid out in the left class column.
- Attribute, datatype, and reference targets are laid out to the right of the owning class.
- Attribute rows are vertically aligned so property lines from class to attribute are straight.
- Automatic layout must not create crossing lines.
- Repeated, namespace, or remote targets use local page reference pills when a direct line would cross the diagram.
- Namespace page reference pills use the Turtle prefix form as fallback, such as `PMR:`.
- `rdfs:subClassOf` renders as a thick forked connector.
- Subclass connectors originate at the superclass and terminate at the subclass.
- The subclass lollipop end is at the subclass.
- Subclass connectors route to the left of the class boxes.
- Distinct subclass dimensions defined by SHACL `sh:xone` render as separate subclass fork bundles.
- Each dimension fork originates from a separate point on the left side of the superclass.
- The first/top child bundle exits from the bottom-left of the superclass; lower bundles exit above it and route farther left to avoid crossings.
- Classes in a distinct dimension share one fork route, for example `Anything -> Continuant / Occurrent`.
- Separate non-dimension subclass lines remain separate, for example `Anything -> Nothing`.
- Multi-class distinct forks show a `1` distinctness mark near the inside of the first branch corner. This is not a property cardinality marker.
- When a class is selected, the Express-G tab has an `Inherited` toggle.
- Inherited attributes are derived through `rdfs:subClassOf` superclass chains.
- Inherited attribute targets, labels, connector lines, and lollipop ends render in gray.
- Property/lollipop edge labels use compact prefixed display text instead of full IRIs:
  - prefix plus preferred label when a label exists
  - prefix plus local term when no label exists
  - local term fallback for unprefixed IRIs
- Subclass lollipop handles are distributed over the left side of each class:
  - incoming parent lines use upper slots
  - outgoing subclass and dimension routes use lower slots
  - the first outgoing child bundle exits bottom-left
  - graph-level stale saved layouts with exact overlapping class positions are ignored and replaced by automatic vertical layout

## 3. Important Files

- `editor-app/src/core/graph/GraphEngine.ts`
- `editor-app/src/core/form/ResourceFormEngine.ts`
- `editor-app/src/core/form/FormPresentationGraph.ts`
- `editor-app/src/core/rdf/constants.ts`
- `editor-app/src/core/rdf/semanticQueries.ts`
- `editor-app/src/core/state/useEditorStore.ts`
- `editor-app/src/core/layout/LayoutEngine.ts`
- `editor-app/src/components/context/GraphContextEditor.tsx`
- `editor-app/src/components/form/FormPane.tsx`
- `editor-app/src/components/form/ClassForm.tsx`
- `editor-app/src/components/form/PropertyForm.tsx`
- `editor-app/src/components/form/languageTags.ts`
- `editor-app/src/components/editor/TurtleEditor.tsx`
- `editor-app/src/components/hierarchy/ClassHierarchyPane.tsx`
- `editor-app/src/components/layout/TabbedEditorPane.tsx`
- `editor-app/src/components/expressg/ExpressGCanvas.tsx`
- `editor-app/src/components/expressg/nodes/ClassNode.tsx`
- `editor-app/src/components/expressg/nodes/DatatypeNode.tsx`
- `editor-app/src/components/expressg/nodes/PageReferenceNode.tsx`
- `editor-app/src/components/expressg/edges/PropertyEdge.tsx`
- `editor-app/src/components/expressg/edges/SubclassEdge.tsx`

## 4. Most Recent Session Updates

This session touched up Express-G rendering:

- Changed Express-G property/lollipop line labels so they no longer show full IRIs.
- Added compact prefixed label formatting for property edge labels.
- Fixed inherited domain/range attribute discovery to scan `rdfs:domain` / `rdfs:range` directly, instead of requiring an explicit `rdf:Property` type.
- Fixed inherited attribute discovery so superclass attributes are not dropped just because the superclass is not rendered in the current class-scoped view.
- Added stale layout overlap detection. If saved graph-level class positions overlap exactly, the Express-G view falls back to automatic vertical layout.
- Adjusted chained subclass routing so routes get depth-aware offsets.
- Updated `ClassNode` so subclass lollipop handles share distributed left-side slots:
  - incoming subclass targets are placed in upper slots
  - outgoing subclass/dimension sources are placed in lower slots
  - single outgoing subclass routes exit bottom-left
- Made the Inherited toggle visible in graph-level Express-G view, not only class-scoped view.
- The Inherited toggle now attempts to apply inherited domain/range attributes across all visible classes on graph selection.
- Build and lint passed after these changes.

Known unfinished item from this session:

- Finish and verify the Express-G Inherited toggle. It is now visible, but the next session should test the behavior with a richer ontology and polish any remaining routing or inherited-field display issues.
- Reminder for next session: create or load a Turtle file with more SHACL `sh:xone` dimensions and deeper subclass chains so the Express-G tab can be checked properly.

This session added the hierarchy/form display label preference rule:

- Shared `GraphEngine.getDisplayLabel` now prefers label sub-properties before `rdfs:label`.
- Label sub-properties are considered in alphabetical IRI order.
- Within a selected label property, English literals are preferred first, then language-neutral literals, then other languages.
- Literal values are sorted alphabetically within the same language priority.
- If no preferred label sub-property value exists, `rdfs:label` is used.
- If no label value exists, the full IRI is shown.
- This affects class hierarchy labels, property hierarchy labels, form headers, and option labels because they all use `getDisplayLabel`.
- Build and lint pass.

This session completed Phase 5 of the form refactor:

- Added `editor-app/src/components/form/ResourceForm.tsx`.
- Moved shared identity rendering, literal fields, reference fields, applicable literal fields, and common form styles into `ResourceForm`.
- `ClassForm.tsx` is now a thin wrapper around `ResourceForm`.
- `PropertyForm.tsx` is now a thin wrapper around `ResourceForm`.
- Class-specific behavior now lives in wrapper configuration:
  - `rdfs:label`
  - `rdfs:comment`
  - `rdfs:subClassOf`
  - system class protection
- Property-specific behavior now lives in wrapper configuration:
  - `rdfs:label`
  - `rdfs:comment`
  - `rdfs:subPropertyOf`
  - `rdfs:domain`
  - `rdfs:range`
  - core property protection
- `FORM_REFACTOR_PLAN.md` now reflects that Phase 6 is next.
- Build and lint pass.

This session completed a post-Phase-5 UI polish for the Resource form layout:

- Replaced the separate blue "Add {label}" buttons at the bottom of each LiteralField and ReferenceField with inline `+` icons rendered next to the trash can on the last row of each field.
- `LiteralField` row grid changed from `28px minmax(0,1fr) 30px` to `28px minmax(0,1fr) 30px 30px`; the `+` button only appears on `index === rows.length - 1`.
- `ReferenceField` row grid changed from `minmax(0,1fr) 30px` to `minmax(0,1fr) 30px 30px`; the `+` button respects the field's `disabled` state and only appears on the last row.
- Removed the now-unused `addAttributeButtonStyle` CSS constant.
- `npm run build` and `npm run lint` both passed; dev server started at `http://localhost:5173/`.
- The inline `+` UX is now the locked-in baseline for adding repeatable literal and reference values.

This session started Phase 6 of the form refactor:

- Documented the hierarchical hide/show rule in `FORM_REFACTOR_PLAN.md` and `ADR-017`.
- Hidden form field state is now resolved by nearest explicit setting:
  - selected class/property first
  - then superclass ancestors through `rdfs:subClassOf`
  - or parent-property ancestors through `rdfs:subPropertyOf`
  - visible by default if no setting exists
- Added `editor-app/src/core/form/FormPresentationGraph.ts`.
- The Form Presentation Graph records explicit `hidden` and `visible` field states separately from ontology Turtle.
- Visibility records are keyed by ontology graph IRI, resource type, selected resource IRI, predicate IRI, and field source.
- Store state now loads and persists form presentation state in localStorage under `editor-form-presentation-v1`.
- Generic resource rename migrates matching form presentation records.
- `ResourceForm` now renders hide controls for direct and applicable fields.
- Hidden fields are removed from the visible form and collected in a collapsed Hidden properties pane.
- Showing a hidden field records an explicit `visible` override on the selected class or property.
- The Form Presentation Graph now also persists group collapse/expand state.
- Direct properties and Applicable properties render as separate collapsible groups.
- The Hidden properties pane collapse state is persisted per selected resource.
- Domain-driven inherited groups now populate in the Resource form:
  - class forms group fields inherited through superclass domains
  - property forms group fields inherited through parent-property domains
- Inherited field groups keep field visibility keyed as applicable fields, so hiding a field on a parent class/property flows to child classes/properties.
- Hidden properties now carry field diagnostics from the form model.
- The Hidden properties pane shows error and warning badges when hidden fields have diagnostics.
- Remaining Phase 6 work:
  - expand inherited groups beyond domain-driven literal fields where needed
  - connect future SHACL validation diagnostics into `ResourceFormModel.diagnostics`
- `npm run build` and `npm run lint` both passed.

This session started Phase 7 of the form refactor:

- Expanded shared SHACL constants in `core/rdf/constants.ts`.
- Added a SHACL literal property shape index foundation in `ResourceFormEngine`.
- The Phase 7 UX rule is: show modelling intent, not SHACL syntax.
- Derivable SHACL details must stay hidden where possible:
  - `sh:class` is derived from relationship target class selection.
  - `sh:path`, `sh:property`, and `sh:targetClass` are storage structure.
  - `sh:name`, `sh:description`, `sh:group`, and `sh:order` become label/help/group/order UI.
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
- Literal SHACL property shapes are projected into collapsible form groups.
- SHACL group labels now come from `sh:group` / `rdfs:label` when available.
- SHACL fields now use `sh:name` and `sh:description` when available.
- SHACL groups and fields now sort by `sh:order` when available.
- `sh:minCount` and `sh:maxCount` create field diagnostics in `ResourceFormModel.diagnostics`.
- Hidden SHACL fields can surface those diagnostics through the Hidden properties pane.
- The Resource form now has a Reorder mode:
  - normal mode hides order controls
  - the Reorder button appears when visible SHACL-backed fields can be moved
  - up/down arrows appear beside movable fields only in Reorder mode
  - moving fields writes `sh:order` back to the graph and Turtle tab
- The current sample `vocab.ttl` does not yet include SHACL property shapes, so this is infrastructure-first.
- Remaining Phase 7 work:
  - add reference controls for target-class relationships derived from `sh:class` and IRI/node-kind shapes, without exposing `sh:class` as a visible control
  - add choice controls for `sh:in`
  - add required field indicators in visible fields
  - add group rename / group order controls
  - connect form diagnostics to the bottom Validation panel
- `npm run build` and `npm run lint` both passed.

This session completed Phase 4 of the form refactor:

- `PropertyForm.tsx` now consumes `projectResourceForm` from `ResourceFormEngine`.
- Property identity state is initialized from the shared `ResourceIdentityModel`.
- `rdfs:label`, `rdfs:comment`, `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range` rows are initialized from generic direct field definitions.
- Property rename now uses the generic `renameResourceIri` action.
- Property literal edits now use the generic `updateResourceLiteralValues` action.
- Property parent/domain/range edits now use the generic `updateResourceNamedNodeValues` action.
- The `rdf:Property` fallback remains presentation-only and is not written as a `rdfs:subPropertyOf` triple.
- Applicable property literal fields now render from `formModel.applicableGroups`.
- The visible Property form UI and behavior are intended to remain unchanged.
- `FORM_REFACTOR_PLAN.md` now reflects that Phase 5 is next.
- Build and lint pass.

This session completed Phase 3 of the form refactor:

- `ClassForm.tsx` now consumes `projectResourceForm` from `ResourceFormEngine`.
- Class identity state is initialized from the shared `ResourceIdentityModel`.
- `rdfs:label`, `rdfs:comment`, and `rdfs:subClassOf` rows are initialized from generic direct field definitions.
- Class rename now uses the generic `renameResourceIri` action.
- Class literal edits now use the generic `updateResourceLiteralValues` action.
- Class superclass edits now use the generic `updateResourceNamedNodeValues` action.
- Applicable class literal fields now render from `formModel.applicableGroups`.
- The visible Class form UI and behavior are intended to remain unchanged.
- Build and lint pass.

This session cleaned up the final Phase 2 items:

- `projectResourceForm` now accepts an optional resource type and includes applicable literal field groups for class and property resources.
- Applicable literal fields remain in the applicable group even when direct values exist, so they do not disappear after editing.
- `getApplicableLiteralPredicates` now owns compact IRI fallback internally instead of receiving a formatter from callers.
- The temporary applicable literal fields in `ClassForm.tsx` and `PropertyForm.tsx` now persist through the generic `updateResourceLiteralValues` store action.
- `FORM_REFACTOR_PLAN.md` was updated during Phase 2 cleanup.
- Build and lint pass.

This session completed Phase 2 of the form refactor:

- Moved the applicable literal predicate bridge from `ClassForm.tsx` and `PropertyForm.tsx` into `ResourceFormEngine.ts` as the shared `getApplicableLiteralPredicates` function.
- `getApplicableLiteralPredicates` accepts a `resourceType` parameter (`'class'` or `'property'`) and determines applicable domains, excluded predicates, literal-range filtering, and label resolution uniformly.
- Removed the duplicated local `buildApplicableLiteralPredicates` functions and `ApplicableLiteralPredicate` interfaces from both `ClassForm.tsx` and `PropertyForm.tsx`.
- Both forms now import `getApplicableLiteralPredicates` from `ResourceFormEngine`.
- Added generic store actions to `useEditorStore.ts` as the Phase 2 resource-form foundation:
  - `renameResourceIri(oldIri, newIri)` — type-agnostic resource rename with layout migration and selection update.
  - `updateResourceLiteralValues(subjectIri, predicateIri, values)` — generic literal value mutation.
  - `updateResourceNamedNodeValues(subjectIri, predicateIri, objectIris)` — generic named-node value mutation.
- Existing class-specific and property-specific store actions remain as command-level aliases.
- Build and lint pass.

Previous session executed `FORM_REFACTOR_PLAN.md` Phase 1 and started Phase 2:

- Added shared RDF constants in `editor-app/src/core/rdf/constants.ts`.
- Added semantic query helpers in `editor-app/src/core/rdf/semanticQueries.ts`.
- Moved repeated local-name, prefix matching, compact IRI, RDF list reading, superclass closure, predicate metadata, applicable predicate, and SHACL `sh:xone` dimension helpers into the shared RDF layer.
- Updated `GraphEngine`, store generation code, Class form, Property form, Class Hierarchy, Property Hierarchy, and Express-G canvas to use shared constants/helpers.
- Added the `ResourceFormEngine` skeleton in `editor-app/src/core/form/ResourceFormEngine.ts`.
- `ResourceFormEngine` now projects a selected resource into an identity model and grouped direct predicate fields.
- The projection records literal, named-node, blank-node, and unknown value kinds.
- Added helper accessors for projected literal and named-node field values.
- Fixed Property form reference select persistence so `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range` persist immediately on selection change.
- Fixed Class form superclass select persistence so `rdfs:subClassOf` persists immediately on selection change.
- Added a scoped dynamic Class form bridge: literal properties with `rdfs:domain` equal to the selected class, one of its superclasses, or `rdfs:Resource` now render as editable fields.
- Added the same scoped dynamic bridge to Property form. `rdf:Property` and `rdfs:Resource` domains apply to selected properties.
- This allows a property such as `wesell:definition rdfs:subPropertyOf rdfs:comment` with domain `rdfs:Resource` and XSD/literal range to appear on class and property forms.
- Property form literal rows now use the same language flag indicator as Class form literal rows.
- Language flag resolution is centralized in `editor-app/src/components/form/languageTags.ts`, including region tags such as `en-US`, `us`, `fi`, and `fe`.
- Kept current hierarchy and Express-G behavior unchanged.

Previous session added the Property form:

- `FormPane` now renders `PropertyForm` for `selection.type === 'property'`.
- `PropertyForm` mirrors the Class form structure for identity and editable rows.
- Property IRI rename is implemented through explicit apply and duplicate checks.
- Property literals support repeatable `rdfs:label` and `rdfs:comment` with simple language tags.
- Property references support repeatable `rdfs:subPropertyOf`, `rdfs:domain`, and `rdfs:range`.
- `GraphEngine` and store actions now support generic named-node object reads/writes, property parent updates, property literal updates, property reference updates, and property IRI rename.
- Express-G now treats property selection as graph-scoped for saved layout positions.
- A new architecture decision was recorded in `0-ADRs/ADR-017-model-driven-resource-forms.md`:
  - forms must converge toward a generic model-driven Resource form
  - the selected resource IRI is the identity anchor
  - the form body is generated from predicates and RDF(S)/SHACL metadata
  - inherited/applicable fields must be grouped, collapsible, and hideable
  - hidden/collapsed form state persists in a separate Form Presentation Graph
- A form refactor audit and staged implementation plan was added in `FORM_REFACTOR_PLAN.md`.

## 5. Verification

Known good commands:

```bash
cd MVP-slices/editor-app
npm run build
npm run lint
```

Both passed after the May 6 Express-G touch-up: compact property labels, subclass handle distribution, stale layout overlap detection, and graph-level Inherited toggle visibility.

## 6. Known Rough Edges

- Delete class/property currently uses `window.confirm` / `window.prompt`. Replace with an in-app dialog.
- Class and Property forms render through shared `ResourceForm`, but their wrappers still carry some class/property-specific field configuration.
- More advanced property constraints/cardinality are not yet rendered.
- Class and Property forms are now considered temporary scaffolding. They should be refactored into a shared model-driven Resource form engine.
- Express-G Inherited toggle is visible again, but still needs finishing and richer manual testing.
- Need a Turtle test file with more subclass dimensions and deeper inheritance chains to verify Express-G routing.
- Property hierarchy currently has create, clone, and delete actions. Rename is available through the Property form.
- Native file save/open uses browser APIs. Browsers that do not support the File System Access API fall back to download/input behavior.
- There are no automated tests yet.

## 7. Next Work

Next session focus:

- Finish the Express-G Inherited toggle:
  - verify graph-level and class-level behavior
  - confirm inherited domain/range attributes render in gray
  - confirm toggle state does not break class-scoped diagrams
  - keep subclass lollipop routing distributed over class sides
- Create or load a Turtle file with more SHACL `sh:xone` dimensions and deeper subclass chains so the Express-G tab can be checked properly.
- Continue Phase 7 from SHACL grouping/order into user-facing SHACL controls.
- Keep the UX rule: users see modelling intent, not SHACL syntax. Any derivable details stay hidden.
- Add required field indicators in visible fields from `sh:minCount`.
- Add cardinality editing as a compact multiplicity control, for example `0..1`, `1..1`, `0..*`, `1..*`, and custom; write `sh:minCount` / `sh:maxCount`.
- Add choice controls for `sh:in` as a list/dropdown editor.
- Add reference controls for target-class relationships derived from `sh:class` and IRI/node-kind shapes, without exposing `sh:class` as a visible control.
- Add group rename / group order controls for `sh:PropertyGroup`, `sh:group`, and group-level `sh:order`.
- Add Class Hierarchy functionality to make selected sibling classes mutually exclusive:
  - write the SHACL shape into the Turtle file
  - follow the distinctness pattern defined in the specifications
  - preserve the existing `sh:xone` dimension behavior in the hierarchy and Express-G view
- Add lightweight tests once a test setup exists, or add a small development-only assertion path.
- The inline `+` icon pattern (next to trash on the last row) remains the locked-in baseline for adding repeatable literal and reference values in the Resource form.
- Better delete dialog UI instead of browser prompt

Good follow-up steps:

- After each successfully implemented step, update this handoff file immediately. This keeps end-of-session handoff work small.
- improve visual polish of Express-G spacing and connector labels
- add editable scoped Turtle snippets, without corrupting the canonical graph
- move validation results into the bottom panel
- add automated tests for graph parsing and Express-G projection

Do not regress the locked-in Express-G behavior above.
