

2. User Flows

Flow A — Create a new ontology

1. Launch editor
2. Click New Ontology
3. Enter graph IRI
4. Add base IRI
5. Add initial prefixes
6. Save initial graph context
7. Start adding classes in Turtle or Express-G

Result: new editable ontology initialized

⸻

Flow B — Add a class in Turtle

1. Open Turtle tab
2. Write class declaration
3. Parser validates syntax
4. Canonical graph updates
5. Class browser refreshes
6. Express-G renders class node
7. Validation panel clears or updates

Result: class exists in all views

⸻

Flow C — Add subclass relation in Express-G

1. Open Express-G editor
2. Create/select two class nodes
3. Draw subtype relation
4. Editor generates rdfs:subClassOf
5. Graph updates
6. Turtle refreshes
7. Class hierarchy refreshes

Result: diagram edit changes the ontology

⸻

Flow D — Add a property with domain and range

1. User creates property in Turtle or Express-G
2. User sets label, domain, range
3. Editor writes RDF triples
4. Graph updates
5. Property browser refreshes
6. Diagram reflects connection
7. Turtle stays synchronized

Result: property is consistently represented

⸻

Flow E — Edit graph context

1. Open Graph Context panel/tab
2. Add or edit prefix
3. Set graph metadata
4. Validate IRI and prefix consistency
5. Serialize updated header/context
6. Reflect changes in Turtle editor

Result: graph header/context is first-class and editable

⸻

Flow F — Validate and fix

1. User triggers validation
2. Validation panel shows issues
3. User clicks an issue
4. Editor jumps to Turtle or diagram element
5. User fixes issue
6. Validation reruns
7. Issue disappears

Result: tight feedback loop for corrections

⸻

Flow G — Reposition diagram element

1. User drags class box
2. New coordinates written to layout graph
3. Ontology graph unchanged
4. Save
5. Reopen later
6. Box position persists

Result: readable diagram with semantic separation preserved

⸻

Flow H — Save and reopen

1. User saves ontology
2. Ontology graph persisted
3. Layout graph persisted
4. User closes editor
5. User reopens graph
6. Both semantic and layout state restored

Result: continuity of work

⸻