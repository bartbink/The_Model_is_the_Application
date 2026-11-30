
# 1. Use Cases

## UC-01 Open an ontology graph

Actor: Ontology author

Goal: Open an existing ontology graph in the editor.

Preconditions
* A valid ontology file or graph resource exists.

Main success scenario

1. User opens a graph.
2. Editor loads graph context/header.
3. Editor loads ontology payload into the canonical RDF graph.
4. Editor loads layout graph if available.
5. Turtle editor, Express-G editor, and browsers refresh.

Success outcome

* The ontology is visible and editable in all relevant views.

⸻

## UC-02 Create a new ontology graph

Actor: Ontology author

Goal: Start a new ontology from scratch.

Main success scenario

1. User selects “New Ontology”.
2. Editor creates an empty graph with default graph context.
3. User enters graph IRI, prefixes, and basic metadata.
4. Empty Turtle and Express-G surfaces are initialized.

Success outcome

* A new working graph exists and can be edited.

⸻

UC-03 Edit graph context/header

Actor: Ontology author
Goal: Edit prefixes, base IRI, graph IRI, and metadata.

Main success scenario

1. User opens Graph Context view.
2. User adds/edits/removes prefixes.
3. User edits graph-level metadata.
4. Editor validates values.
5. Turtle serialization updates accordingly.

Success outcome

* Graph context is stored consistently and remains separate from layout.

⸻

UC-04 Edit ontology in Turtle

Actor: Ontology author
Goal: Author ontology constructs as Turtle.

Main success scenario

1. User edits Turtle text.
2. Editor parses changes.
3. Valid changes are converted into graph patches.
4. Canonical graph updates.
5. Express-G and hierarchy browsers refresh.

Alternative

* If syntax is invalid, the graph stays at last valid state and errors are shown.

Success outcome

* Turtle remains a precise semantic editing surface.

⸻

UC-05 Edit ontology in Express-G

Actor: Ontology author
Goal: Create or modify ontology structure visually.

Main success scenario

1. User adds a class or property on the diagram.
2. User connects classes with subtype or domain/range relations.
3. Editor converts those actions into RDF triple changes.
4. Canonical graph updates.
5. Turtle and hierarchy views refresh.

Success outcome

* Diagram editing changes ontology meaning through the graph, not outside it.

⸻

UC-06 Navigate class hierarchy

Actor: Ontology author
Goal: Quickly find and inspect classes.

Main success scenario

1. User selects a class in the class browser.
2. Related definition is highlighted in Turtle.
3. Corresponding node is focused in Express-G.

Success outcome

* Navigation is fast and consistent across views.

⸻

UC-07 Navigate property hierarchy

Actor: Ontology author
Goal: Quickly find and inspect properties.

Main success scenario

1. User selects a property in the property browser.
2. Turtle view focuses the definition.
3. Express-G highlights related connections.

Success outcome

* The user can understand property structure without manual searching.

⸻

UC-08 Move and arrange diagram elements

Actor: Ontology author
Goal: Improve diagram readability without changing ontology semantics.

Main success scenario

1. User drags a class box or relation anchor.
2. Editor updates layout graph only.
3. Ontology payload is unchanged.

Success outcome

* Layout changes persist, semantics remain untouched.

⸻

UC-09 Validate ontology

Actor: Ontology author
Goal: Detect syntax and semantic issues.

Main success scenario

1. User triggers validation or validation runs automatically.
2. Editor checks Turtle syntax.
3. Editor runs SHACL validation.
4. Results appear in validation panel.
5. Clicking a result navigates to relevant element.

Success outcome

* The user can diagnose and fix issues quickly.

⸻

UC-10 Save ontology

Actor: Ontology author
Goal: Persist work safely.

Main success scenario

1. User saves.
2. Editor writes ontology graph.
3. Editor writes layout graph separately.
4. Save status is confirmed.

Success outcome

* Both semantic graph and layout can be reloaded reliably.

⸻

UC-11 Reload previous work

Actor: Ontology author
Goal: Continue working without losing semantic or layout state.

Main success scenario

1. User reopens saved ontology.
2. Editor loads ontology graph and layout graph.
3. Turtle and Express-G reconstruct prior state.

Success outcome

* Prior work is restored faithfully.

⸻

UC-12 Inspect selected element across all views

Actor: Ontology author
Goal: Understand one element from text, diagram, and metadata perspectives.

Main success scenario

1. User selects a class or property in any view.
2. Other views synchronize selection.
3. Inspector/context panel shows labels, comments, IRI, relationships.

Success outcome

* Selection becomes the anchor for cross-view editing.

⸻