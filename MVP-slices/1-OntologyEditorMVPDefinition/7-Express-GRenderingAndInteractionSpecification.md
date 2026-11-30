# Express-G Rendering & Interaction Specification
## Ontology Editor v0.1

This document defines the **MVP Express-G rendering and interaction model** for the Ontology Editor.

It is based on:
- the platform specification, which places an **Express-G** editor beside Turtle in the ontology workbench, synchronized through a canonical graph and with separate layout persistence.
- the attached reference image used during the design discussion

![Figure 1 — Express-G reference shapes](../../img/express-g-shape-library.svg)

---

## 1. Purpose

The Express-G editor must:

- visually project ontology constructs
- allow basic graphical editing
- preserve semantic meaning through the canonical RDF graph
- keep layout and semantics separate
- use a stable SVG-based shape vocabulary

---

## 2. Scope

### 2.1 In Scope for v0.1

The MVP notation includes shapes for:

- XSD datatype box
- datatype box
- schema reference rdfs:class box
- rdfs:class box
- page reference rdfs:class pill
- RDF property connector
- `rdfs:subClassOf` connector
- cardinality text rendered from SHACL-backed cardinality metadata

### 2.2 Out of Scope for v0.1

Deferred:

- full ISO Express-G coverage
- advanced connector routing
- full page-reference behavior
- all SHACL visualizations
- full automatic layout
- complex multi-branch relationship editing

---

## 3. Design Principles

### 3.1 The image is normative for the MVP shape language
Figure 1 takes precedence for the MVP notation style.

### 3.2 Shape silhouette matters
Meaning is conveyed not just by color, but by:
- box vs pill
- solid vs dashed border
- single line vs forked line
- lollipop connector end

### 3.3 SHACL-backed cardinality is shown as diagram text
Cardinality text on properties is not decorative. It reflects cardinality defined in SHACL/profile constraints.

### 3.4 `rdfs:subClassOf` is the thick forked connector
The forked thick line is the standard subclass connector in this MVP notation subset.

### 3.5 Layout must protect readability
Automatic layout must not create crossing lines. If a relation would create a crossing line, the renderer must change placement, route the connector differently, or use a page reference pill for the repeated target.

### 3.6 Classes lead, attributes follow
The default reading direction is left to right:
- class boxes are placed on the left
- attributes, datatypes, and reference targets are placed to the right
- property connectors run horizontally from class to attribute

---

## 4. Shape Library

### 4.1 Shape A — XSD Datatype Box

#### Semantic role
Represents an XSD datatype group or namespace-backed datatype family such as `xsd:string` and `xsd:datetime`.

#### Visual form
- pale green rectangular box
- solid green border
- vertical divider near the right side
- centered label in the main body

#### Default styling
- fill: `#C6EFCE`
- stroke: `#006100`
- stroke-width: `2`

#### SVG primitives
- `rect`
- `line`
- centered `text`

---

### 4.2 Shape B — Datatype Reference Box

#### Semantic role
Represents a datatype reference such as `data_type`.

#### Visual form
- pale green rectangular box
- green dashed border
- centered label

#### Default styling
- fill: `#C6EFCE`
- stroke: `#006100`
- stroke-width: `2`
- stroke-dasharray: `8 5`

#### SVG primitives
- dashed `rect`
- centered `text`

---

### 4.3 Shape C — Schema Reference rdfs:class Box

#### Semantic role
Represents a schema reference entity such as `schema_reference.entity`.

#### Visual form
This is a **two-layer shape**:

1. outer pale-red dashed rectangular container
2. inner rounded pill with solid red border

The earlier draft was wrong to model this as only a single capsule. The image clearly shows a boxed dashed container **around** the pill.

#### Default styling
##### Outer container
- fill: `#FFC7CE`
- stroke: `#9C0006`
- stroke-width: `2`
- stroke-dasharray: `8 5`

##### Inner pill
- fill: `#FFC7CE`
- stroke: `#9C0006`
- stroke-width: `2`
- rx: `18`
- ry: `18`

#### SVG primitives
- dashed `rect`
- rounded `rect`
- centered `text`

---

### 4.4 Shape D — rdfs:class Box

#### Semantic role
Represents an ontology class, e.g. `rdfs:class`.

#### Visual form
- pale yellow rectangular box
- solid gold/brown border
- centered label

#### Default styling
- fill: `#FFEB9C`
- stroke: `#9C5700`
- stroke-width: `2`

#### Ontology mapping
Maps to `rdfs:Class`.

---

### 4.5 Shape E — Page Reference rdfs:class Pill

#### Semantic role
Represents a page reference or page-local reference to another class or diagram occurrence.

#### Visual form
- grey rounded pill
- solid grey border
- centered small text

#### Default styling
- fill: `#D8D8D8`
- stroke: `#7F7F7F`
- stroke-width: `1.5`
- rx: `14`
- ry: `14`

#### Label rule
The text inside the pill must identify the referenced item.

Preferred order:
1. `rdfs:label` or any property inferred as a subproperty of `rdfs:label`
2. the Turtle prefix form when the target is a namespace IRI, e.g. `PMR:`
3. a compact prefixed IRI if available
4. the full IRI if no compact label can be derived

---

### 4.6 Shape F — RDF Property Connector

#### Semantic role
Represents an RDF property.

#### Visual form
The property is shown as:

- a **horizontal and vertical orthogonal path** (step routing with a small radius for corners, e.g. 5px)
- a **single lollipop end** on the right
- label above the horizontal segment
- optional cardinality text inside brackets in the label, e.g. `[1:1]`

Property lines must not cross in automatic layout. The renderer must create enough vertical spacing, route differently, or use a page reference pill when a direct connector would cross another connector.

The image shows the property as a **single line** with a **single lollipop end**.

#### Cardinality meaning
The cardinality text shown with the property reflects cardinality derived from SHACL or profile constraints.

Examples:
- `[1:1]`
- `[0:n]`
- `[1:n]`

#### Default styling
- line stroke: `#000`
- line stroke-width: `2`
- lollipop circle radius: `6`
- circle fill: `#FFFFFF`
- circle stroke: `#000`
- circle stroke-width: `2`

#### SVG primitives
- `line`
- terminal `circle`
- centered `text`

#### Ontology mapping
Maps to `rdf:Property`.

The connector itself is semantic. The rendered bracket cardinality text is view output from SHACL/profile-derived cardinality metadata.

---

### 4.7 Shape G — `rdfs:subClassOf` Connector

#### Semantic role
Represents the standard subclass relation.

#### Visual form
The subclass connector is a **thick forked connector**, not a simple straight line.

The image shows:
- a thick horizontal top bar
- a vertical drop from the top bar
- a bottom horizontal return to the right
- a lollipop end on the far right of the lower branch
- a standalone distinctness number (`1`) positioned near the branch when the fork represents a distinct "one of" subclass set

This is the standard `rdfs:subClassOf` connector in this MVP notation subset.

#### Direction
The subclass connector originates at the superclass and terminates at the subclass.

The lollipop end is placed at the subclass end.

In the default layout, subclass connectors are routed to the left of the class boxes. They must not be drawn through class boxes, attribute boxes, or property connector routes.

When sibling subclasses are grouped by a SHACL `sh:xone` dimension, each dimension is rendered as a separate subclass fork bundle:

- classes in the same `sh:xone` dimension share one fork route
- dimension bundles are ordered by the alphabetically first class in each bundle
- classes inside a dimension bundle are ordered alphabetically
- each bundle originates from a separate point on the left side of the superclass
- the first/top bundle exits from the bottom-left side of the superclass
- later/lower bundles exit above the previous bundle and route farther left to avoid crossing earlier forks
- non-dimension subclass relations remain separate subclass lines
- multi-class distinct forks show the `1` distinctness mark near the inside of the first branch corner

The `1` mark is a distinctness mark for "one of these subclasses". It is not a property cardinality label.

#### Default styling
- stroke: `#000`
- stroke-width: `5`
- linecap: `round`
- linejoin: `round`
- lollipop circle radius: `7`
- circle fill: `#FFFFFF`
- circle stroke: `#000`
- circle stroke-width: `3`

#### SVG primitives
- top horizontal `line`
- vertical `line`
- bottom horizontal `line`
- terminal `circle`
- nearby `text`

#### Ontology mapping
Maps to `rdfs:subClassOf`.

---

## 5. Shape Dimensions

These are defaults. Width may expand for labels.

### 5.1 Boxes
- XSD datatype group box: `170 × 58`
- datatype reference box: `170 × 58`
- schema reference outer box: `170 × 58`
- schema reference inner pill: `170 × 32`
- class box: `170 × 58`

### 5.2 Pills
- page reference pill: `170 × 32`

### 5.3 Connectors
- property line default width: `170`
- subclass top segment default width: `180`
- subclass vertical drop default height: `90`
- subclass lower segment default width: `90`

---

## 6. Typography

### 6.1 Font
Use a simple sans-serif UI font:
- `Inter`
- `Arial`
- system sans-serif fallback

### 6.2 Sizes
- box labels: `14px`
- line labels: `14px`
- pill labels: `14px`
- cardinality/branch number text: `12px`

### 6.3 Alignment
- box and pill labels centered
- property label centered above line
- subclass label below connector group if shown
- numeric branch annotation near the branch, as in the reference image

---

## 7. Rendering States

### 7.1 Default
Use the native semantic style of each shape.

### 7.2 Hover
- slightly stronger outer stroke
- cursor changes to pointer or move as appropriate

### 7.3 Selected
Selection must be shown as an **overlay**, not by replacing the native border style.

Recommended overlay:
- blue outline on boxes
- blue handles or glow on connectors

### 7.4 Invalid
Invalid state should be shown by:
- red overlay
- underline or outline
- optional badge later

Invalid state must not erase the native semantic shape style.

---

## 8. Interaction Specification

### 8.1 Selection
Single click selects a node or connector.

Selection synchronizes with:
- Turtle editor where possible
- class/property browsers
- inspector panels if present

### 8.2 Layout and Dragging
#### Automatic Layout
When a diagram is generated without persisted positions:
- The class hierarchy is laid out first.
- The top class is placed first.
- Superclasses are placed above their subclasses.
- Class boxes are placed in the left-hand class column.
- Attributes, datatype boxes, and reference targets are placed to the right of the owning class.
- Attribute rows are vertically aligned with their owning class handles so that property lines from the class to the attribute are straight horizontal lines.
- Attributes must be spaced vertically far enough that property lines do not overlap or cross.
- Subclass connectors are routed on the left side of the class boxes.
- No connector may cross another connector in automatic layout.
- If a target is already represented elsewhere and linking to it would create a crossing line, the renderer must use a page reference pill near the source instead of drawing a long crossing connector.

#### Node shapes
Dragging updates layout coordinates only, which are persisted to the layout graph separately from the Turtle serialization.

#### Connectors
- endpoint drag may reconnect semantically if editing mode allows it
- connector-body drag may move label or route hint only

### 8.3 Double click
#### Class box
- edit label or inspect class

#### Datatype / schema reference / page reference
- inspect target or navigate

#### Property connector
- inspect or edit property metadata

#### Subclass connector
- inspect subclass relationship

### 8.4 Context menus

#### Class
- Rename
- Inspect IRI
- Create subclass
- Create property
- Delete from diagram
- Remove semantic element

#### Property
- Rename
- Inspect IRI
- Set domain
- Set range
- Delete from diagram
- Remove semantic element

#### Page reference
- Navigate to referenced page
- Inspect reference target

---

## 9. Semantic Mapping Rules

### 9.1 `rdfs:Class`
Render as **Shape D — Class Box**.

This also applies to resources inferred to be classes through an `rdf:type` whose type is a subclass of `rdfs:Class`. For example, if `PMR:Class rdfs:subClassOf rdfs:Class`, then resources typed as `PMR:Class` render as class boxes, not datatype boxes.

### 9.2 Datatype family or grouped datatype namespace
Render as **Shape A — XSD Datatype Group Box**.

### 9.3 Datatype reference
Render as **Shape B — Datatype Reference Box**.

### 9.4 Schema reference entity
Render as **Shape C — Schema Reference Entity**.

### 9.5 `rdf:Property`
Render as **Shape F — RDF Property Connector**.

The visible cardinality text is derived from SHACL/profile cardinality metadata.

### 9.6 `rdfs:subClassOf`
Render as **Shape G — `rdfs:subClassOf` Connector**.

The connector direction is superclass to subclass. The lollipop end is at the subclass.

For the default hierarchy layout, route subclass connectors to the left of class boxes.

### 9.7 Page references
Render repeated or remote targets as **Shape E — Page Reference rdfs:class Pill** when a direct connector would create crossing lines or route back through the diagram.

For namespace targets, the renderer must derive labels from Turtle prefixes. For example, `<http://www.braindex.nl/data/PRIMER#>` should render as `PMR:` when the Turtle declares `@prefix PMR: <http://www.braindex.nl/data/PRIMER#> .`.

---

## 10. SVG Rules

### 10.1 SVG is the normative rendering basis for MVP
The SVG reference sheet is normative for the default shape language.

### 10.2 Hit areas
Connector hit areas must be wider than the visible stroke.

Recommended:
- visible stroke: `2–5`
- pointer hit area: `10–14`

### 10.3 Overlay layering
Render order:
1. fills
2. base strokes
3. connector terminals
4. labels
5. selection/invalid overlays

### 10.4 Pixel alignment
Use whole or half-pixel alignment consistently to keep thin lines crisp.

---

## 11. Open Questions for Later

These remain open:

1. how many different subclass connector variants exist beyond the basic forked one
2. whether page references are purely navigational or can carry additional reference metadata
3. whether schema references should open a specialized cross-schema inspector
4. whether some SHACL constraints besides cardinality should be rendered visually in v0.2+

---

## 12. Summary

This revised specification corrects the earlier mistakes:

- the standard `rdfs:subClassOf` connector is the **thick forked connector**
- the RDF property connector is the **single thin line with one lollipop end**
- the schema reference entity is a **dashed boxed container with an inner pill**
- property cardinality text is a **reflection of SHACL-backed cardinality**

This gives the MVP a shape language that more faithfully matches the supplied reference image while remaining implementable as a clean SVG-based editor.
