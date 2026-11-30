# Introduction

### Purpose of This Specification

This specification defines the architecture, functional requirements, and modelling philosophy for a **Data-Centric Model-Driven Platform** — an environment where the data model is not an artefact *of* the software, but *is* the software itself. Every screen, every validation rule, every workflow, every report exists because the model says it should. The working title of this platform is **"The Model is the Application."**

The document is intended for ontologists, software architects, and developers tasked with implementing the platform. It covers the core information model, the application profile framework, and the technical requirements for a working system.

### The Problem

In conventional software, meaning is trapped in application code — scattered across database schemas, business logic layers, user interface configurations, and integration middleware. Each application embodies its own interpretation of reality. Change one application and the meaning drifts. Replace the application and the meaning is lost. Connect two applications and a translation layer must be built to reconcile their divergent interpretations of the same underlying facts.

This is not an accidental deficiency; it is a structural consequence of placing applications at the centre of the architecture. When the application owns the meaning, the meaning dies with the application.

The [Data-Centric Manifesto](https://datacentricmanifesto.org) articulates the alternative:

> *Data is the centre of the architecture. Data is self-describing and does not rely on an application for interpretation. Data is expressed in open, non-proprietary standards. Data is as durable as the information it conveys.*

This platform is built on that foundation. **The model carries the meaning. Applications are disposable projections of the model.**

### The Information Model as Core

At the centre of the platform sits the **Core Information Model**. It is not a "data model" in the database-schema sense — it bears *meaning*. It captures the semantics of a domain: what things exist, how they relate, what constraints govern them, and why those distinctions are made in the first place.

The information model is structured as a **Pure Faceted Classification** — a multi-dimensional taxonomy built on the principles described in [The Pure Taxonomy Guide: An Orthogonal Approach](https://github.com/bartbink/modeling-modeling_a_taxonomy/wiki/The-Pure-Taxonomy-Guide:-An-Orthogonal-Approach). Instead of rigid single-inheritance trees that force arbitrary choices — *"Is a steel I-beam primarily a material object, a structural component, or a load-bearing element?"* — this approach models reality as a **coordinate system**. Each independent aspect of a thing (what it is made of, what function it performs, what phase of its lifecycle it is in) originates from its own **dimension**. A thing's identity is the combination of its coordinates across all relevant dimensions.

### From Model to Application

If the Information Model is rich enough, each "application" is merely a view — a projection of the model through a particular lens, governed by a particular set of rules.

Consider the range of activities involved in engineering and managing complex systems:

- **Process modelling** with **IDEF0** — decomposing complex functions into activities with their Inputs, Controls, Outputs, and Mechanisms.
- **Economic transactions** recorded in a **REA** (Resource-Event-Agent) — structure capturing the reality of economic exchanges: what resource was transferred, through what event, between which agents, and under what reciprocal obligation.
- **Systems engineering** with the **Hamburger Model** from the General AEC Reference Model (**GARM**) — separating what is required (Functional Units) from how it is realised (Technical Solutions) at every level of decomposition.

Each of these disciplines operates on the same underlying reality. The Technical Solutions in GARM consume the same resources tracked in REA. The activities modelled in IDEF0 transform the same products that GARM decomposes into Functional Units and Technical Solutions. Yet each discipline has historically demanded its own software, its own data model, its own file format, its own way of trapping information.

This platform eliminates that fragmentation. Each of these "applications" becomes an **Application Profile** — a formal, machine-readable projection of the Core Information Model through a discipline-specific lens. A profile selects which dimensions and classes are relevant, tightens constraints for the use case at hand, and provides presentation metadata — but it never adds or contradicts the core semantics. The model grows; the applications are derived.

### The Onion Architecture

The platform is structured as concentric layers. Each layer wraps the one beneath it, and every outer layer depends on and is derived from the core. This can be visualised as an onion cut in half: concentric rings divided into radial slices. Each ring is a layer of abstraction; each slice is a concern (a specific profile, a specific editor view) that runs from core truth outward to visible interface.

![Figure 1 — The Onion Architecture](img/fig-onion-architecture.svg)

The four layers, from inside out:

#### The Core — Information Model

At the centre sits the Information Model: a collection of graphs of concepts, relationships, and classifications structured as a faceted taxonomy. This is the single source of truth. It is expressed in open, formal standards:

- **RDF(S)** — for classes, properties, and foundational semantics
- **SHACL** — for structural constraints, cardinalities, value restrictions, and validation rules

All knowledge — domain concepts, taxonomy dimensions, classification coordinates, and constraints — lives in the Core as a collection of self-describing graphs. No meaning is encoded outside the model.

#### Layer 1 — Translate, Map, and Cast

Surrounding the core is a layer of **inference, validation, and bidirectional mapping**. This layer includes:

- **RDFS entailment** — inferred class membership and property propagation
- **SHACL validation rules** — complex constraints and derived facts
- **Taxonomy structural rules** — enforcement of orthogonality, mutual exclusivity, joint exhaustiveness, and the mandatory principle of division at every branching point
- **Profile mapping** — two-way translation between the core model's full vocabulary and each profile's narrower projection

These rules are expressed in the same formalism as the Information Model itself — SHACL shapes and SPARQL-based rules living in the graph, travelling with the model, and versioned alongside it. There is no separate "rules engine" with its own proprietary language.

This layer is shared between elements in the core, and between application profiles if layer 2. The rules and mappings are granular and can apply to concepts appearing in multiple application profiles.

#### Layer 2 — Application Profiles

In the onion, this layer is divided into radial slices — one per application profile — because each profile has its own mapping rules.

An **Application Profile** is a formal, machine-readable projection of the Information Model (the core) for a specific use. It selects which taxonomy dimensions, classes, and properties are relevant; it tightens constraints for the use case at hand; and it annotates the selection with presentation and behavioural metadata.

Critically, a profile **never adds semantics** — it only narrows them. The full ontology (in the core) remains the truth. The profile is a lens.

Every application on the platform — whether a domain tool like IDEF0, REA, or GARM, corresponds to one Application Profile. When the needs of a new discipline arise and the Information Model does not yet cover them, the process is: first **extend the core model**, then **define the profile** that projects the extended model. The model grows; the application is derived.

Profiles are themselves expressed in RDF(S) + SHACL. The profile *is* data about how to use data.

The exeption to this paradigm are the platform tools like the Turtle editor, the Express-G editor, or the persistence layer. These are at a system level that work in a meta plane. Or a dimention perpendicular to the slice of the onion.

This is done to prevent cluttering the core information model with meta classes yust to bootstap the graph editing software from the same core. Though it is possible, it is not done to keep the goal separate from the tool.

It does follow the same structured layers, but then in executable code. The user interface and user interaction in the outer layer 3 as the persistance. The application elements defined in layer 2. The logic and mapping to the turtle code in layer 1. Finally the actual Turtle sysntax in the core. 

#### Layer 3 — The Application Interfaces

At the outer layer sit the interfaces through which humans and systems interact with the model. The platform provides three interface types in a single, integrated workspace:

1. **A Source Code Editor** — a text editor for the Turtle serialisation of RDF. This is the graphs, ontologist's primary editing surface: precise, expressive, and close to the formal semantics.

2. **A Graphical Editor** — a diagrammatic editor using **Express-G** notation (ISO 10303-11 Annex D). Express-G is purpose-built for information modelling. It is cleaner than UML for this domain because it distinguishes between entities (or individuals) and types natively, handles cardinalities without ambiguity, supports multi-page diagrams, and does not carry the behavioural and object-oriented assumptions of UML.

One of the key differences is that a class fron the taxonomy or graph is not instatiated. A entitiy or individual is typed as one or more classes depending on the attributes known to the individual. The more attributes one knows about an individual, the more precice it can be classified. This is of course dependent on the depth of subclasses in the taxonomy. Then again, if more clarity is known and needed, the taxonomy simply is appended.

3. **A Persistence Layer** — the storage backend. A native **graph database** (triple/quad store) is the natural fit, since the Information Model is itself a set of graphs. However, with appropriate mapping, other storage technologies (including relational databases) can serve this role — with known trade-offs in handling recursive structures and open-world semantics. We chose to be native to graphs.

These three interfaces are **views of the same underlying graph**. An edit in the source code editor is immediately reflected in the graphical editor and persisted to the store. An edit on the canvas updates the source. *There is one truth; there are many windows onto it*.

Specialised panels — a **dimension browser**, a **classification matrix**, a **validation panel**, and a **principle-of-division inspector** — provide focused views for taxonomy-specific tasks within the same workspace.

The Turtle editor, the Express-G editor, and the graph database are hard-coded utilities bolted perpendicular to the union slice. The applications follow the exact same pricipal: each has its own profile in L3 that defines what subset of the model it needs and how it interacts with it, and its own interface in L4. The Turtle editor's profile determines which syntax structures to highlight and which autocomplete suggestions to offer. The Express-G editor's profile determines which visual symbols correspond to which ontology constructs. The persistence layer's profile determines how the graph maps to storage. This self-referential quality — the platform's own tooling is following the same architecture it provides to domain applications — althow it is hard coded and in that way meaning is trapped in the applications, the meaning is of an other dimention. it is not the meaning captured in the graphs of the information model. It is the meaning of classes, relations, diagram elements ant their behaviour themselves. It only seems like it contradicts the "model is the application" philosophy.

### Notation Independence

The Information Model is expressed in **RDF(S) + SHACL**: the W3C standards for graph-structured data representation and constraint validation, queried via SPARQL. This is a pragmatic choice, not a dogmatic one.

The platform's architecture is, at its heart, notation-independent. What matters is that the formalism supports:

- **Graph structure** — typed nodes and directed edges
- **Self-description** — the model carries its own schema
- **Formal constraints** — cardinalities, value restrictions, structural rules
- **Open standards** — no vendor lock-in, no proprietary formats
- **Reasoning** — at minimum, class hierarchy entailment

Any formalism meeting these criteria could serve the same structural role. **[Gellish](https://www.gellish.net/)** (Generic Engineering Language for the Lifecycle Support of Holistic Systems) is one notable alternative. Like RDF, Gellish represents knowledge as a graph of facts — subject-relation-object triples with formally defined relation types. Gellish goes further in some respects: it provides a large, curated library of standard relation types and a built-in product modelling framework developed specifically for engineering and industrial applications. Its philosophy — that the meaning of data should be carried by the data itself, independent of any application — is fully aligned with the data-centric principles of this platform.

The choice of RDF(S) + SHACL over Gellish (or other formalisms) is driven by tooling maturity, standards body backing (W3C), and the breadth of the existing ecosystem (triple stores, validators, query engines, serialisation formats). The architectural patterns defined in this specification — the onion layering, the faceted taxonomy, the profile projection mechanism — are transferable to other formalisms should the need arise.

**OWL (Web Ontology Language), SKOS, Dublin Core and the like, are not used** in this platform. The expressiveness needed for this platform is fully covered by RDF(S) for semantics and SHACL for constraints. OWL's open-world assumption and description-logic reasoning introduce complexity that is not justified by the use cases addressed here. Also SKOS, Dublin Core and othes are usefull, but can be limiting. There will be an ability to map to these ontologies if neded.  basis mapping will be provided, however an own mappnig can be defined, as there is no way how core elements will be represented outside of the core.

### Extensibility by Design

This specification defines three initial application profiles — IDEF0, REA, and GARM — but the platform is designed to grow. The process for adding a new application is always the same:

1. **Define the need.** What does the new application require from the model?
2. **Extend the Information Model.** Add dimensions, categories, classes, properties, and constraints as needed. Validate that extensions do not contradict existing structure.
3. **Define the Application Profile.** Select the relevant dimensions and depth, tighten constraints, annotate for presentation.
4. **Build (or generate) the interface.** The profile drives form generation, validation, diagram rendering, and workflow.

Because every layer speaks the same language — RDF(S) + SHACL, stored in the same graph, governed by the same taxonomy rules — there is no impedance mismatch between the model and its use. Additional profiles (for project management, quality assurance, regulatory compliance, or any other discipline) follow the same pattern.

### How to Read This Specification

The remainder of this document follows the onion from the inside out:

| Section | Layer | Content |
|---------|-------|---------|
| **Chapter 1 — Philosophy & Guiding Principles** | Cross-cutting | Data-centric principles, key design decisions |
| **Chapter 2 — Architectural Overview** | Cross-cutting | Onion model detail, component overview, graph architecture |
| **Chapter 3 — Core Ontology Layer: The Pure Taxonomy** | Core | Faceted classification meta-model, orthogonal dimensions, principles of division, RDF(S) + SHACL formalisation |
| **Chapter 4 — Ontology Editor Environment** | L4 | Source code editor (Turtle), graphical editor (Express-G), synchronisation, dimension-aware panels |
| **Chapter 5 — Application Profile Framework** | L2 + L3 | Profile framework, dimensional projection, profile lifecycle, mapping rules |
| **Chapter 6 — Application Profiles** | L2 + L3 | IDEF0, REA (transactions), GARM — each with taxonomy dimensions, ontology extension, SHACL shapes, and visualisation |
| **Chapter 7 — Percistance** | L4 | Graph databae ans rules engine |
| **Chapter 8 — Technical Requirements** | Cross-cutting | Performance, extensibility, governance, deployment |
| **Appendices** | Reference | Glossary, namespace registry, document status |

---

> *"The model IS the application. The code is just the rendering engine."*

---

# 1. Philosophy & Guiding Principles

This section formalises the principles that govern every design and implementation decision on the platform. They serve as a compliance checklist: any proposed feature, extension, or architectural change that violates these principles must be rejected or reconciled before proceeding.

## 1.1 Data-Centric Manifesto Alignment

The platform implements the principles of the [Data-Centric Manifesto](https://datacentricmanifesto.org). The following table maps each principle to its concrete implication for this system.

| # | Principle | Platform Implication |
|---|-----------|---------------------|
| 1 | **Data is the centre of the architecture** | The ontology *is* the application. Application code is derived from and subordinate to the model. No behaviour exists that does not trace to a concept, relationship, or constraint in the graph. |
| 2 | **Data is self-describing** | All domain knowledge is captured in RDF(S) + SHACL. No meaning is hidden in application code, configuration files, UI logic, or database stored procedures. A consumer of the graph can interpret it without access to any application. |
| 3 | **Data is expressed in open standards** | RDF, RDFS, SHACL, Turtle, SPARQL, Express-G — every formalism used by the platform is open, standardised, and vendor-independent. No proprietary formats are permitted for any layer of the onion. |
| 4 | **Data is governed by shared, canonical models** | The Pure Taxonomy provides the structural framework (§3). Domain ontologies extend it. Application profiles project from it. There is one canonical model; all applications derive from it. |
| 5 | **Data outlives applications** | The ontology and instance data persist independently of any editor, runtime, or interface. Applications may be replaced, rewritten, or discarded without loss of meaning. The model and the instance data are the permanent assets; the code is disposable. |

## 1.2 Key Design Decisions

Each decision below records a deliberate choice where a plausible alternative was considered and rejected. These are not preferences — they are architectural constraints.

**1. Ontology-first, always.**

Every application behaviour must trace back to a concept, relationship, or constraint in the ontology. If something is not in the model, it does not exist in the application. There are no "application-only" data structures, no shadow schemas, no behaviour that bypasses the graph.

*Rejected alternative*: code-first approaches where the information model is an artefact of the application (conventional MVC, ORM-driven schemas). These trap meaning in code and create the data silos the platform exists to eliminate.

**2. Multi-dimensional classification.**

The Pure Taxonomy (§3) replaces any single-dimensional upper ontology. Every concept is classified by its coordinates across orthogonal dimensions, not by its position in a single inheritance tree. No dimension is inherently privileged over another.

*Rejected alternative*: single-tree upper ontologies such as BFO (Basic Formal Ontology), which force every concept into one hierarchy and demote all other aspects to secondary properties. This creates arbitrary classification choices that different modellers resolve differently, and rigid structures that break when new viewpoints emerge.

**3. Profiles are projections, not copies.**

An application profile selects a subset of the ontology, constrains it (tighter cardinalities, restricted value sets), and annotates it with presentation metadata. A profile **never adds** new semantic content and **never contradicts** the core model. If a profile needs something that does not exist in the ontology, the ontology is extended first, and then the profile projects the extension.

*Rejected alternative*: standalone application schemas that duplicate or reinterpret ontology content. These create divergence, synchronisation problems, and semantic drift — precisely the fragmentation the platform is designed to prevent.

**4. The platform is its own application.**

The platform's own tools — the Turtle editor, the Express-G editor, and the persistence layer — are applications in exactly the same sense as IDEF0, REA, and GARM. Each has its own profile (L3) and interface (L4). The platform is built with the same architecture it provides to domain applications. This comes with one caveat: the Turtle editor and Express-G editor do not require a purpose-built meta-model to provide their functionality. They operate directly on the Turtle syntax and RDF(S) semantics of whatever graph is loaded.

*Only exception*: the editor and persistence layer require conventional, hard-coded software to bootstrap the RDF(S) and SHACL infrastructure (parsing, validation, query execution). This bootstrapping layer is the one point where principle 1 (ontology-first) is necessarily relaxed. Once the infrastructure is running, all further behaviour is model-driven.

**5. Express-G, not UML.**

The graphical notation for ontology diagrams is [Express-G](https://www.expresslang.org/) (ISO 10303-11 Annex D). Express-G is purpose-built for information models: it distinguishes between entities and types natively, handles cardinalities without ambiguity, supports multi-page diagrams with page connectors, and carries no behavioural or object-oriented assumptions.

*Rejected alternative*: UML class diagrams. UML was designed for object-oriented software modelling. Its notation conflates data structure with behaviour (methods on classes, sequence diagrams, state machines). In a data-centric platform where the model carries meaning and the code is derived, UML's assumptions are not merely unnecessary — they are misleading.

**6. RDF(S) + SHACL. No OWL.**

The core technology stack is RDF(S) for semantic representation and SHACL for constraints and validation. OWL is not used in any form. Ontology identification, versioning, and module management are handled through the platform's named graph architecture (§2) rather than through `owl:Ontology` headers.

*Rejected alternative*: OWL 2 (any profile). OWL's open-world assumption — where the absence of a statement does not imply its negation — is appropriate for distributed knowledge bases on the open web but counterproductive in a controlled platform where the model is the single source of truth. OWL's description-logic reasoning adds computational complexity without corresponding benefit for the use cases addressed here. SHACL provides closed-world validation, which is what a model-driven application platform requires: the data must conform to the shapes, and violations are errors, not unknowns.

**7. Graph-native persistence.**

The natural storage layer is a graph database (triple/quad store), because the Information Model is itself a graph. Named graphs provide built-in support for modularity, provenance, and access control.

*Acknowledged alternative*: relational databases with appropriate mapping. This is not forbidden — the architecture is storage-agnostic in principle — but it introduces impedance mismatch (graph-to-table mapping, recursive query limitations, open-world vs. closed-world gaps) that a graph-native store avoids. If a relational backend is used, the mapping layer sits in L4 (persistence profile) and must not compromise the semantics of L1.

---

You're right on both counts. No need to repeat the OWL decision, and the stack is RDF(S) + SHACL — nothing else in the core. External vocabularies like SKOS and Dublin Core are things you map *to* via L2, not things baked into L1.

Here is the revised §2:

---

# 2. Architectural Overview

The Introduction described the four-layer onion architecture and its rationale. This section specifies the technical realization: which technologies serve each layer, how named graphs provide module management, and which dependency and namespace rules keep the system coherent.

## 2.1 Technology Stack

| Layer | Technology | Role |
|-------|-----------|------|
| **L1** — Information Model | RDF 1.1 | Data model: triples, IRIs, literals, named graphs |
| | RDFS | Schema vocabulary: `rdfs:Class`, `rdfs:subClassOf`, `rdfs:subPropertyOf`, `rdfs:domain`, `rdfs:range`, `rdfs:label`, `rdfs:comment` |
| | SHACL Core | Constraints: node shapes, property shapes, cardinalities, value types, patterns |
| | SPARQL 1.1 | Query and retrieval (used by all layers) |
| **L2** — Translate / Map / Cast | RDFS entailment | Materialisation of inferred class and property hierarchies |
| | SHACL Rules (`sh:rule`) | Triple-generation rules attached to shapes |
| | SPARQL CONSTRUCT | Complex graph-to-graph transformations and cross-profile mappings |
| **L3** — Application Profiles | SHACL node & property shapes | Per-application constraints (may narrow L1 shapes; must not widen) |
| | SHACL property groups (`sh:group`) | Grouping and ordering of properties for UI presentation |
| | Annotation properties | Display labels, tooltips, sort order, panel assignment |
| **L4** — Application Interfaces | Turtle (RDF 1.1 syntax) | Textual editing, serialisation, version-control-friendly format |
| | Express-G (ISO 10303-11 Annex D) | Graphical notation for ontology diagrams |
| | SPARQL Protocol (HTTP) | Programmatic query access |
| | Graph Store Protocol (HTTP) | CRUD operations on named graphs |

## 2.2 Dependency Rules

Three invariants govern all inter-module and inter-layer dependencies. Tooling must enforce these; violations must not reach production.

| Rule | Statement |
|------|-----------|
| **Layer rule** | A module in layer $N$ may reference only modules in layers $\leq N$. Inner layers are never aware of outer layers. L1 has no outward dependencies. |
| **Acyclicity rule** | Within a single layer, module dependencies must form a directed acyclic graph (DAG). Circular dependencies between modules are forbidden. |
| **Profile narrowing rule** | A profile shape (L3) may narrow a core shape (L1) — tighter cardinalities, restricted value sets, additional property shapes scoped to existing properties — but must not widen, override, or contradict any L1 constraint. If a profile needs a concept, relationship, or property that does not exist in L1, L1 is extended first. |

## 2.3 Named Graph Architecture

The platform's unit of modularity is the **named graph**. Each named graph has a stable IRI, carries its own metadata, and declares its dependencies explicitly.

### 2.3.1 Graph Catalogue

| Graph IRI pattern | Layer | Content | Governance |
|---|---|---|---|
| `:graph/platform/vocabulary` | — | Platform infrastructure vocabulary (bootstrap) | Core team |
| `:graph/core/taxonomy` | L1 | Pure Taxonomy: dimensions, facets, concept hierarchies, classification coordinates | Core team |
| `:graph/core/shapes` | L1 | SHACL shapes constraining L1 vocabulary and structure | Core team |
| `:graph/domain/{name}` | L1 | Domain-specific extensions to the taxonomy (new concepts, relations) | Domain steward |
| `:graph/mapping/{name}` | L2 | RDFS entailment rules, SHACL rules, SPARQL CONSTRUCT templates | Core team / profile owner |
| `:graph/profile/{name}` | L3 | Application profile: shapes, property groups, presentation annotations | Profile owner |
| `:graph/instance/{name}` | — | Instance-level data (facts asserted against L1 vocabulary) | Application / data steward |

The prefix `:` represents the platform's base graph namespace (see §2.4).

### 2.3.2 Graph Metadata

Every managed graph contains a metadata block describing itself, using RDFS and the platform's own infrastructure vocabulary.

```turtle
@prefix rdfs:     <http://www.w3.org/2000/01/rdf-schema#> .
@prefix platform: <https://example.org/ns/platform/> .
@prefix xsd:      <http://www.w3.org/2001/XMLSchema#> .

<https://example.org/ns/graph/core/taxonomy>
    a                    platform:ManagedGraph ;
    rdfs:label           "Pure Taxonomy — Core Dimensions" ;
    rdfs:comment         "Defines the orthogonal classification dimensions..." ;
    platform:creator     "Core team" ;
    platform:created     "2025-01-15"^^xsd:date ;
    platform:modified    "2025-06-20"^^xsd:date ;
    platform:version     "0.4.0" ;
    platform:status      platform:Draft ;
    platform:dependsOn   <https://example.org/ns/graph/core/shapes> .
```

**Platform vocabulary for graph management:**

| Term | Kind | Purpose |
|------|------|---------|
| `platform:ManagedGraph` | Class | Marks a named graph as platform-managed |
| `platform:version` | Property → `xsd:string` | Semantic version of this graph's content |
| `platform:status` | Property → `platform:Status` | Lifecycle stage: `Draft` · `Review` · `Released` · `Deprecated` |
| `platform:dependsOn` | Property → `platform:ManagedGraph` | Load-time dependency |
| `platform:creator` | Property → `xsd:string` | Responsible party |
| `platform:created` | Property → `xsd:date` | Creation date |
| `platform:modified` | Property → `xsd:date` | Last modification date |

The `platform:dependsOn` relation must respect the dependency rules in §2.2: no cycles, no upward layer references.

### 2.3.3 Versioning

Graph IRIs are **stable identifiers** — they do not change between versions. The `platform:version` property records the current version string. When multiple versions must coexist (e.g. during migration), a version-qualified IRI may be minted as an immutable snapshot:

```
https://example.org/ns/graph/core/taxonomy          ← canonical (always latest released)
https://example.org/ns/graph/core/taxonomy/0.3.0    ← archived snapshot (immutable)
```

### 2.3.4 Bootstrap Order

The platform vocabulary graph (`:graph/platform/vocabulary`) must exist before any other graph can declare metadata. This is the one graph that is loaded unconditionally and cannot declare its own dependencies. The minimal bootstrap sequence is:

1. `:graph/platform/vocabulary` — loaded unconditionally (the infrastructure vocabulary itself)
2. `:graph/core/taxonomy` — the Pure Taxonomy (§3)
3. `:graph/core/shapes` — SHACL shapes for the taxonomy
4. All remaining graphs — loaded in `platform:dependsOn` order

## 2.4 Namespace & Prefix Conventions

All platform-defined namespaces share a common base. The base IRI below is a placeholder; deployments replace it with their own domain.

**Standard prefixes (external vocabularies):**

| Prefix | Namespace IRI | Vocabulary |
|--------|--------------|------------|
| `rdf:` | `http://www.w3.org/1999/02/22-rdf-syntax-ns#` | RDF |
| `rdfs:` | `http://www.w3.org/2000/01/rdf-schema#` | RDF Schema |
| `xsd:` | `http://www.w3.org/2001/XMLSchema#` | XML Schema Datatypes |
| `sh:` | `http://www.w3.org/ns/shacl#` | SHACL |

**Platform prefixes:**

| Prefix | Namespace IRI | Content |
|--------|--------------|---------|
| `platform:` | `https://example.org/ns/platform/` | Infrastructure vocabulary: graph management, lifecycle, dependency |
| `tax:` | `https://example.org/ns/taxonomy/` | Pure Taxonomy vocabulary: dimensions, facets, coordinates, classification — detailed in §3 |
| `prof:` | `https://example.org/ns/profile/` | Profile vocabulary: application-specific shapes, presentation annotations — detailed in §4 |
| `graph:` | `https://example.org/ns/graph/` | Named graph identifiers (used as graph IRIs in the quad store) |

---

# 3. The Pure Taxonomy

## 3.1 Design Rationale

The Pure Taxonomy is the platform's structural framework — the coordinate system within which all domain concepts are located. It classifies concepts along multiple, orthogonal dimensions rather than forcing them into a single inheritance tree.

When a single hierarchy must serve all purposes, modellers face forced choices — is a "Person" primarily a "Physical Object" or an "Agent"? — that different modellers resolve differently and that break when a new viewpoint emerges. By making each aspect an independent dimension, the taxonomy eliminates forced choices: a Person is Continuant AND Material AND Atomic AND Natural, simultaneously and without conflict.

The approach draws on faceted classification from library science and acknowledges the influence of the Gellish taxonomy's commitment to comprehensive, semantics-rich concept hierarchies.

§1.2, Decision 2 provides the formal rationale and the rejected alternative.

## 3.2 Mechanism

The multi-dimensional approach requires no meta-ontology. It uses two standard tools:

1. **RDFS `rdfs:subClassOf`** — builds the class hierarchy.
2. **SHACL `sh:xone`** — declares which groups of sibling classes are mutually exclusive (disjoint).

A **dimension** is simply a group of sibling subclasses of `tax:Anything` that are declared disjoint via `sh:xone`. Within a dimension, an entity must be classified as exactly one of the options. Across dimensions, there is no exclusion — an entity carries one classification from each dimension simultaneously.

>Dimensions are emergent — they emerge from declaring classes as disjoint. You don't >define dimensions first and then populate them; you define disjoint classes and >dimensions emerge as a natural consequence. This is an important philosophical point >that I should note.

- **Distinct classes** (within a dimension): you must choose. SHACL `sh:xone` enforces this.
- **Non-distinct classes** (across dimensions): an entity can be classified as both. Standard RDFS multiple inheritance handles this.

## 3.3 Root and Dimensions

### 3.3.1 Class Hierarchy

```
tax:Anything
│
├── Temporality (disjoint)
│   ├── tax:Continuant         Endures through time
│   └── tax:Occurrent          Happens in time
│
├── Materiality (disjoint)
│   ├── tax:Material            Has physical substance
│   └── tax:Immaterial          No physical substance
│
├── Multiplicity (disjoint)
│   ├── tax:Atomic              Single entity
│   └── tax:Collection          Group of entities
│
└── Origin / Status (disjoint)
    ├── tax:NaturalEntity       Exists naturally
    ├── tax:TechnicalEntity     Artefact made to fulfil a function
    └── tax:FunctionalEntity    Virtual / Conceptual / Symbolic (Design)
```

>Natural vs Technical entities — a nice insight about the difference: Technical >Entities are designed to fulfil functions, while Natural Entities evolved to gain >functionalities for survival. Both have functions, but the origin of those functions >differs (design vs. evolution). 

### 3.3.2 Turtle Definitions

```turtle
@prefix tax:  <https://example.org/ns/taxonomy/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

# ── Root ──────────────────────────────────────────────────────
tax:Anything
    a rdfs:Class ;
    rdfs:label "Anything" ;
    rdfs:comment "Root class of the Pure Taxonomy." .

# ── Temporality ───────────────────────────────────────────────
tax:Continuant
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Continuant" ;
    rdfs:comment "Endures through time; has identity at each moment." .

tax:Occurrent
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Occurrent" ;
    rdfs:comment "Happens in time; has temporal parts." .

# ── Materiality ───────────────────────────────────────────────
tax:Material
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Material" ;
    rdfs:comment "Has physical substance." .

tax:Immaterial
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Immaterial" ;
    rdfs:comment "No physical substance." .

# ── Multiplicity ──────────────────────────────────────────────
tax:Atomic
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Atomic" ;
    rdfs:comment "A single, individual entity." .

tax:Collection
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Collection" ;
    rdfs:comment "A group of entities treated as one." .

# ── Origin / Status ───────────────────────────────────────────
tax:NaturalEntity
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Natural Entity" ;
    rdfs:comment "Exists naturally, not made by intentional design." .

tax:TechnicalEntity
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Technical Entity" ;
    rdfs:comment "An artefact made to fulfil a function." .

tax:FunctionalEntity
    a rdfs:Class ;
    rdfs:subClassOf tax:Anything ;
    rdfs:label "Functional Entity" ;
    rdfs:comment "Virtual, conceptual, or symbolic — exists by design." .
```

## 3.4 Disjointness Constraints (SHACL)

Each dimension is enforced by a single `sh:xone` shape. These shapes are stored in `:graph/core/shapes`.

```turtle
@prefix sh:   <http://www.w3.org/ns/shacl#> .
@prefix tax:  <https://example.org/ns/taxonomy/> .

# ── Temporality: exactly one of Continuant / Occurrent ────────
tax:TemporalityShape
    a sh:NodeShape ;
    sh:targetClass tax:Anything ;
    sh:xone (
        [ sh:class tax:Continuant ]
        [ sh:class tax:Occurrent ]
    ) .

# ── Materiality: exactly one of Material / Immaterial ─────────
tax:MaterialityShape
    a sh:NodeShape ;
    sh:targetClass tax:Anything ;
    sh:xone (
        [ sh:class tax:Material ]
        [ sh:class tax:Immaterial ]
    ) .

# ── Multiplicity: exactly one of Atomic / Collection ──────────
tax:MultiplicityShape
    a sh:NodeShape ;
    sh:targetClass tax:Anything ;
    sh:xone (
        [ sh:class tax:Atomic ]
        [ sh:class tax:Collection ]
    ) .

# ── Origin / Status: exactly one of Natural / Technical / Functional
tax:OriginShape
    a sh:NodeShape ;
    sh:targetClass tax:Anything ;
    sh:xone (
        [ sh:class tax:NaturalEntity ]
        [ sh:class tax:TechnicalEntity ]
        [ sh:class tax:FunctionalEntity ]
    ) .
```

## 3.5 Worked Example

A domain concept is classified by inheriting from exactly one class per dimension:

```turtle
tax:Truck
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant ,      # endures through time
                    tax:Material ,         # has physical substance
                    tax:Atomic ,           # single entity
                    tax:TechnicalEntity ;  # artefact made to fulfil a function
    rdfs:label "Truck" ;
    rdfs:comment "A motor vehicle for transporting goods." .

tax:Person
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant ,
                    tax:Material ,
                    tax:Atomic ,
                    tax:NaturalEntity ;
    rdfs:label "Person" ;
    rdfs:comment "A human being." .

tax:Delivery
    a rdfs:Class ;
    rdfs:subClassOf tax:Occurrent ,        # happens in time
                    tax:Immaterial ,        # the process itself has no substance
                    tax:Atomic ,
                    tax:TechnicalEntity ;   # an organised, designed activity
    rdfs:label "Delivery" ;
    rdfs:comment "The activity of transporting goods to a destination." .

tax:Fleet
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant ,
                    tax:Material ,
                    tax:Collection ,        # group of vehicles
                    tax:TechnicalEntity ;
    rdfs:label "Fleet" ;
    rdfs:comment "A managed group of vehicles." .

tax:Brand
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant ,
                    tax:Immaterial ,
                    tax:Atomic ,
                    tax:FunctionalEntity ;  # exists as a conceptual/symbolic construct
    rdfs:label "Brand" ;
    rdfs:comment "A symbolic identity for a product or organisation." .
```

An instance validates against all four dimension shapes:

```turtle
ex:myTruck a tax:Truck .
# Inherits: Continuant ✓, Material ✓, Atomic ✓, TechnicalEntity ✓
# Each sh:xone passes (exactly one match per dimension)
```

## 3.6 Extensibility

| Action | Procedure |
|--------|-----------|
| **Add a sub-class within a dimension** | Define a new class as `rdfs:subClassOf` an existing dimension class. E.g., `tax:Solid rdfs:subClassOf tax:Material`. Existing classifications remain valid — the `sh:xone` sees the sub-class as satisfying its parent's constraint. |
| **Add a new option to a dimension** | Add a new sibling class under `tax:Anything` and update the dimension's `sh:xone` shape to include it. This is a controlled change (core team governance). |
| **Add a new dimension** | Define a new set of disjoint subclasses of `tax:Anything` and a new `sh:xone` shape. Existing concepts must then be classified in the new dimension. This is a major change requiring review. |
| **Add a domain concept** | Define a new class with `rdfs:subClassOf` linking it to exactly one class per dimension. Add to `:graph/core/taxonomy` (if universal) or `:graph/domain/{name}` (if domain-specific). |

## 3.7 Boundaries

The Pure Taxonomy provides structural classification. It does **not**:

- **Provide complete identity for concepts.** Two concepts may share the same dimensional coordinates (Truck and Car are both Continuant · Material · Atomic · TechnicalEntity). Fine-grained distinction comes from further `rdfs:subClassOf` hierarchies (both are subclasses of Vehicle) and additional properties.

- **Define relationship types between concepts.** Relationship types (RDF properties linking concepts to each other) are defined either in L1 domain extensions or in L3 application profiles, depending on their scope. The taxonomy classifies; it does not relate.

- **Prescribe application-level roles.** How a concept is used in a specific context (e.g. Truck as "Mechanism" in IDEF0, Truck as "Resource" in REA) is the concern of application profiles (L3). The taxonomy says what something *is*; profiles say how it is *used*.

---

Here is the revised §4.4:

---
4. Application Profiles

4.1 What a Profile Is

An application profile is a named graph (:graph/profile/{name}) containing SHACL shapes that project a portion of the Information Model (L1) for use by a specific application. A profile does three things:

Operation	Means	Example
Select	Target specific L1 classes and properties	Only idef0:Function and its ICOM properties are relevant to the IDEF0 application
Narrow	Tighten constraints beyond L1	L1 allows zero or more inputs; IDEF0 requires at least one
Annotate	Add presentation metadata	Group properties into an "ICOM" panel; set display order; provide UI-facing labels
A profile never:

Adds new classes, properties, or semantic relationships (those belong in L1)
Widens an L1 constraint (if L1 says max 5, the profile cannot say max 10)
Contradicts an L1 constraint (if L1 says mandatory, the profile cannot say optional)
If a profile needs something not in L1, L1 is extended first (§1.2, Decision 3).

4.2 The Two-Part Pattern

Every application on the platform is supported by two named graphs:

Graph	Layer	Contains	Governance
:graph/domain/{name}	L1	Classes, properties, and relationships needed by the application — classified in the Pure Taxonomy	Domain steward
:graph/profile/{name}	L3	SHACL shapes constraining and annotating the domain extension for the application's specific use	Profile owner
The domain extension adds vocabulary to L1 (reusable by any application). The profile shapes that vocabulary for one application's use. This separation ensures semantic content is always in L1 while application-specific constraints and presentation concerns stay in L3.

4.3 IDEF0

IDEF0 (Integration DEFinition for Function Modelling) models systems as hierarchies of functions, each with Inputs, Controls, Outputs, and Mechanisms (ICOM).

4.3.1 Domain Extension (L1)

Stored in :graph/domain/idef0.

turtle

@prefix idef0: <https://example.org/ns/idef0/> .
@prefix tax:   <https://example.org/ns/taxonomy/> .
@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .
@prefix rdf:   <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .

# ── Class ─────────────────────────────────────────────────────
idef0:Function
    a rdfs:Class ;
    rdfs:subClassOf tax:Occurrent ,
                    tax:Immaterial ,
                    tax:Atomic ,
                    tax:TechnicalEntity ;
    rdfs:label "Function" ;
    rdfs:comment "An activity or transformation that converts inputs to outputs
                  under controls, supported by mechanisms." .

# ── Properties ────────────────────────────────────────────────
idef0:hasInput
    a rdf:Property ;
    rdfs:domain idef0:Function ;
    rdfs:range tax:Anything ;
    rdfs:label "has input" ;
    rdfs:comment "Something consumed or transformed by the function." .

idef0:hasOutput
    a rdf:Property ;
    rdfs:domain idef0:Function ;
    rdfs:range tax:Anything ;
    rdfs:label "has output" ;
    rdfs:comment "Something produced by the function." .

idef0:hasControl
    a rdf:Property ;
    rdfs:domain idef0:Function ;
    rdfs:range tax:Anything ;
    rdfs:label "has control" ;
    rdfs:comment "A constraint, rule, or standard governing the function." .

idef0:hasMechanism
    a rdf:Property ;
    rdfs:domain idef0:Function ;
    rdfs:range tax:Anything ;
    rdfs:label "has mechanism" ;
    rdfs:comment "A resource or agent that supports execution." .

idef0:decomposedInto
    a rdf:Property ;
    rdfs:domain idef0:Function ;
    rdfs:range idef0:Function ;
    rdfs:label "decomposed into" ;
    rdfs:comment "A sub-function within this function's decomposition." .
Note: idef0:Function is a Technical Entity — it is designed to fulfil a purpose. Its inputs, outputs, controls, and mechanisms may be Natural, Technical, or Functional entities depending on the domain. A Natural Entity evolved to gain functionality for survival; a Technical Entity was designed to fulfil it — but both can serve as a Mechanism in an IDEF0 model.

4.3.2 Profile (L3)

Stored in :graph/profile/idef0.

turtle

@prefix idef0: <https://example.org/ns/idef0/> .
@prefix sh:    <http://www.w3.org/ns/shacl#> .
@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd:   <http://www.w3.org/2001/XMLSchema#> .

idef0:FunctionShape
    a sh:NodeShape ;
    sh:targetClass idef0:Function ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ;
        sh:maxCount 1 ;
        sh:datatype xsd:string ;
        sh:name "Function Name" ;
        sh:order 1 ;
    ] ;
    sh:property [
        sh:path idef0:hasInput ;
        sh:minCount 1 ;
        sh:name "Input" ;
        sh:description "At least one input is required per IDEF0." ;
        sh:order 2 ;
        sh:group idef0:ICOMGroup ;
    ] ;
    sh:property [
        sh:path idef0:hasOutput ;
        sh:minCount 1 ;
        sh:name "Output" ;
        sh:description "At least one output is required per IDEF0." ;
        sh:order 3 ;
        sh:group idef0:ICOMGroup ;
    ] ;
    sh:property [
        sh:path idef0:hasControl ;
        sh:name "Control" ;
        sh:order 4 ;
        sh:group idef0:ICOMGroup ;
    ] ;
    sh:property [
        sh:path idef0:hasMechanism ;
        sh:name "Mechanism" ;
        sh:order 5 ;
        sh:group idef0:ICOMGroup ;
    ] ;
    sh:property [
        sh:path idef0:decomposedInto ;
        sh:class idef0:Function ;
        sh:name "Sub-function" ;
        sh:order 6 ;
        sh:group idef0:DecompositionGroup ;
    ] .

idef0:ICOMGroup
    a sh:PropertyGroup ;
    rdfs:label "ICOM" ;
    sh:order 1 .

idef0:DecompositionGroup
    a sh:PropertyGroup ;
    rdfs:label "Decomposition" ;
    sh:order 2 .
The profile narrows L1: the domain extension places no cardinality on inputs and outputs; the profile requires at least one of each (per IDEF0 methodology). The profile also annotates with property groups and display order for UI rendering.

4.3.3 Instance Data

Stored in :graph/instance/idef0-example.

turtle

@prefix idef0: <https://example.org/ns/idef0/> .
@prefix ex:    <https://example.org/ns/instance/> .
@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .

ex:ManufactureProduct
    a idef0:Function ;
    rdfs:label "Manufacture Product" ;
    idef0:hasInput ex:rawMaterial ;
    idef0:hasOutput ex:finishedProduct ;
    idef0:hasControl ex:qualityStandard ;
    idef0:hasMechanism ex:assemblyLine , ex:operator ;
    idef0:decomposedInto ex:cutMaterial , ex:assembleParts , ex:inspectProduct .
This instance validates against:

The taxonomy dimension shapes (§3.4) — via idef0:Function's superclasses (Occurrent ✓, Immaterial ✓, Atomic ✓, TechnicalEntity ✓)
The IDEF0 profile shapes (§4.3.2) — at least one input ✓, at least one output ✓

Here is the revised §4.4:

---

## 4.4 REA

REA (Resources, Events, Agents) models economic activity as **Events** that transfer **Resources** between **Agents**. Every event that adds to one agent's stock (increment) is paired via a **Duality** with an event that reduces another agent's stock (decrement). The model also captures supporting entities: **Person** (the real-world party behind an agent role), **Category** (hierarchical classification), **Location** (where events occur), and **Document** (records describing activity).

### 4.4.1 Domain Extension (L1)

Stored in `:graph/domain/rea`.

#### Classes

| Class | Temporality | Materiality | Multiplicity | Origin | Description |
|-------|------------|-------------|--------------|--------|-------------|
| `rea:Person` | Continuant | Material | Atomic | NaturalEntity | A natural or legal person |
| `rea:Agent` | Continuant | Immaterial | Atomic | FunctionalEntity | An economic role fulfilled by a Person |
| `rea:Category` | Continuant | Immaterial | Atomic | FunctionalEntity | A classification node; forms hierarchies |
| `rea:Resource` | Continuant | Material | Atomic | TechnicalEntity | Something of economic value that can be transferred |
| `rea:Event` | Occurrent | Immaterial | Atomic | TechnicalEntity | An economic event transferring resources |
| `rea:Duality` | Continuant | Immaterial | Atomic | FunctionalEntity | A pairing of an increment and a decrement event |
| `rea:Location` | Continuant | Material | Atomic | NaturalEntity | A physical place where events occur |
| `rea:Document` | Continuant | Immaterial | Atomic | TechnicalEntity | An information artefact describing activity |

**Enumeration classes** — these are abstract types whose individuals are defined per domain:

| Class | Description |
|-------|-------------|
| `rea:AgentType` | Kind of agent role (e.g. buyer, seller, broker). Domain-specific. |
| `rea:ResourceType` | Kind of resource (e.g. goods, cash, service). Domain-specific. |
| `rea:ResourceUnit` | Unit of measure for resources (e.g. pieces, kg, EUR). Domain-specific. |

Design notes:

- **Events are typed as increment or decrement.** This is always relative to the perspective of one agent. A shop owner buying apples from a wholesaler experiences a decrement on his money resource and an increment on his apple resource. The same physical transaction produces two Events — one increment, one decrement — linked by a Duality. The `rea:incrementEvent` and `rea:decrementEvent` properties on Duality capture this pairing.
- **Person** is classified as NaturalEntity. A natural person evolved to gain capabilities; the taxonomy reflects this. Legal persons (organisations) — which are designed to fulfil a function — may warrant a subclass with coordinates Continuant · Immaterial · Atomic · FunctionalEntity.
- **Resource** defaults to Material · TechnicalEntity (tangible economic goods — artefacts made to fulfil a function). Intangible resources (services, rights, digital assets) may warrant subclasses with different Materiality coordinates.
- **Agent** is a FunctionalEntity — it exists as a conceptual role, not a physical thing. The Person behind it is the natural entity.
- **Enumeration classes** (`rea:AgentType`, `rea:ResourceType`, `rea:ResourceUnit`) are defined as `rdfs:Class` in L1. Their individuals are populated per domain — a retail domain might define `rea:Buyer`, `rea:Seller`; a logistics domain might add `rea:Carrier`, `rea:Consignee`. SHACL enforces membership via `sh:class`.

```turtle
@prefix rea:  <https://example.org/ns/rea/> .
@prefix tax:  <https://example.org/ns/taxonomy/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

# ── Core Classes ──────────────────────────────────────────────

rea:Person
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Material ,
                    tax:Atomic , tax:NaturalEntity ;
    rdfs:label "Person" ;
    rdfs:comment "A natural or legal person." .

rea:Agent
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Agent" ;
    rdfs:comment "An economic role fulfilled by a Person." .

rea:Category
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Category" ;
    rdfs:comment "A classification node. Forms hierarchies
                  via rea:hasParentCategory." .

rea:Resource
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Material ,
                    tax:Atomic , tax:TechnicalEntity ;
    rdfs:label "Resource" ;
    rdfs:comment "An economic resource that holds value
                  and can be transferred." .

rea:Event
    a rdfs:Class ;
    rdfs:subClassOf tax:Occurrent , tax:Immaterial ,
                    tax:Atomic , tax:TechnicalEntity ;
    rdfs:label "Event" ;
    rdfs:comment "An economic event that transfers resources.
                  Always typed as increment or decrement from
                  the perspective of one agent." .

rea:Duality
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Duality" ;
    rdfs:comment "Pairs an increment event with a decrement event,
                  representing the two sides of an exchange." .

rea:Location
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Material ,
                    tax:Atomic , tax:NaturalEntity ;
    rdfs:label "Location" ;
    rdfs:comment "A physical place where events occur." .

rea:Document
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:TechnicalEntity ;
    rdfs:label "Document" ;
    rdfs:comment "An information artefact describing activity." .

# ── Enumeration Classes ───────────────────────────────────────

rea:AgentType
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Agent Type" ;
    rdfs:comment "Kind of agent role. Individuals defined per domain." .

rea:ResourceType
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Resource Type" ;
    rdfs:comment "Kind of resource. Individuals defined per domain." .

rea:ResourceUnit
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Resource Unit" ;
    rdfs:comment "Unit of measure for resources. Individuals defined per domain." .
```

#### Object Properties

```turtle
# ── Agent ─────────────────────────────────────────────────────

rea:fulfilledBy
    a rdf:Property ;
    rdfs:domain rea:Agent ;
    rdfs:range rea:Person ;
    rdfs:label "fulfilled by" ;
    rdfs:comment "The person who fulfils this agent role." .

rea:agentType
    a rdf:Property ;
    rdfs:domain rea:Agent ;
    rdfs:range rea:AgentType ;
    rdfs:label "agent type" ;
    rdfs:comment "The kind of agent role." .

# ── Event ─────────────────────────────────────────────────────

rea:provider
    a rdf:Property ;
    rdfs:domain rea:Event ;
    rdfs:range rea:Agent ;
    rdfs:label "provider" ;
    rdfs:comment "The agent providing resources in this event." .

rea:receiver
    a rdf:Property ;
    rdfs:domain rea:Event ;
    rdfs:range rea:Agent ;
    rdfs:label "receiver" ;
    rdfs:comment "The agent receiving resources in this event." .

rea:resourceFlow
    a rdf:Property ;
    rdfs:domain rea:Event ;
    rdfs:range rea:Resource ;
    rdfs:label "resource flow" ;
    rdfs:comment "The resource transferred in this event." .

rea:at
    a rdf:Property ;
    rdfs:domain rea:Event ;
    rdfs:range rea:Location ;
    rdfs:label "at" ;
    rdfs:comment "The location where the event takes place." .

rea:resourceType
    a rdf:Property ;
    rdfs:domain rea:Event ;
    rdfs:range rea:ResourceType ;
    rdfs:label "resource type" ;
    rdfs:comment "The kind of resource. Used by Resource and Event." .

rea:resourceUnit
    a rdf:Property ;
    rdfs:domain rea:Event ;
    rdfs:range rea:ResourceUnit ;
    rdfs:label "resource unit" ;
    rdfs:comment "The unit of measure. Used by Resource and Event." .
    
# ── Duality ───────────────────────────────────────────────────

rea:incrementEvent
    a rdf:Property ;
    rdfs:domain rea:Duality ;
    rdfs:range rea:Event ;
    rdfs:label "increment event" ;
    rdfs:comment "The event that adds to a resource stock." .

rea:decrementEvent
    a rdf:Property ;
    rdfs:domain rea:Duality ;
    rdfs:range rea:Event ;
    rdfs:label "decrement event" ;
    rdfs:comment "The event that reduces a resource stock." .

rea:transactionID
    a rdf:Property ;
    rdfs:domain rea:Duality ;
    rdfs:range rea:Document ;
    rdfs:label "transaction ID" ;
    rdfs:comment "The document recording this transaction." .

# ── Category ──────────────────────────────────────────────────

rea:hasParentCategory
    a rdf:Property ;
    rdfs:domain rea:Category ;
    rdfs:range rea:Category ;
    rdfs:label "has parent category" ;
    rdfs:comment "Links a category to its parent in the hierarchy." .

# ── Resource ──────────────────────────────────────────────────

rea:resourceType
    a rdf:Property ;
    rdfs:domain rea:Resource ;
    rdfs:range rea:ResourceType ;
    rdfs:label "resource type" ;
    rdfs:comment "The kind of resource." .

rea:resourceUnit
    a rdf:Property ;
    rdfs:domain rea:Resource ;
    rdfs:range rea:ResourceUnit ;
    rdfs:label "resource unit" ;
    rdfs:comment "The unit of measure for this resource." .

# ── Shared (no fixed domain) ─────────────────────────────────

rea:isOfCategory
    a rdf:Property ;
    rdfs:range rea:Category ;
    rdfs:label "is of category" ;
    rdfs:comment "Assigns a category. Used by Resource and Duality." .

rea:describedIn
    a rdf:Property ;
    rdfs:range rea:Document ;
    rdfs:label "described in" ;
    rdfs:comment "Links to a document describing this entity." .
```

#### Datatype Properties

```turtle
# ── Person ────────────────────────────────────────────────────

rea:companyName
    a rdf:Property ; rdfs:domain rea:Person ; rdfs:range xsd:string ;
    rdfs:label "company name" .

rea:firstName
    a rdf:Property ; rdfs:domain rea:Person ; rdfs:range xsd:string ;
    rdfs:label "first name" .

rea:familyName
    a rdf:Property ; rdfs:domain rea:Person ; rdfs:range xsd:string ;
    rdfs:label "family name" .

rea:bankAccount
    a rdf:Property ; rdfs:domain rea:Person ; rdfs:range xsd:string ;
    rdfs:label "bank account" .

rea:email
    a rdf:Property ; rdfs:domain rea:Person ; rdfs:range xsd:string ;
    rdfs:label "email" .

rea:phoneNumber
    a rdf:Property ; rdfs:domain rea:Person ; rdfs:range xsd:string ;
    rdfs:label "phone number" .

# ── Resource ──────────────────────────────────────────────────

rea:resourceBeforeEvent
    a rdf:Property ; rdfs:domain rea:Resource ; rdfs:range xsd:decimal ;
    rdfs:label "resource before event" ;
    rdfs:comment "Quantity of resource before the event." .

rea:resourceAfterEvent
    a rdf:Property ; rdfs:domain rea:Resource ; rdfs:range xsd:decimal ;
    rdfs:label "resource after event" ;
    rdfs:comment "Quantity of resource after the event." .

# ── Event ─────────────────────────────────────────────────────

rea:actualEventTime
    a rdf:Property ; rdfs:domain rea:Event ; rdfs:range xsd:dateTime ;
    rdfs:label "actual event time" .

rea:eventAmount
    a rdf:Property ; rdfs:domain rea:Event ; rdfs:range xsd:decimal ;
    rdfs:label "event amount" .

# ── Shared (Event + Duality) ─────────────────────────────────

rea:sequenceNumber
    a rdf:Property ; rdfs:range xsd:integer ;
    rdfs:label "sequence number" ;
    rdfs:comment "Ordering index. Used by Event and Duality." .

# ── Duality ───────────────────────────────────────────────────

rea:state
    a rdf:Property ; rdfs:domain rea:Duality ; rdfs:range xsd:string ;
    rdfs:label "state" ;
    rdfs:comment "Lifecycle state of the duality." .

rea:startDate
    a rdf:Property ; rdfs:domain rea:Duality ; rdfs:range xsd:date ;
    rdfs:label "start date" .

rea:endDate
    a rdf:Property ; rdfs:domain rea:Duality ; rdfs:range xsd:date ;
    rdfs:label "end date" .

# ── Location ──────────────────────────────────────────────────

rea:locationType
    a rdf:Property ; rdfs:domain rea:Location ; rdfs:range xsd:string ;
    rdfs:label "location type" .

rea:street
    a rdf:Property ; rdfs:domain rea:Location ; rdfs:range xsd:string ;
    rdfs:label "street" .

rea:houseNumber
    a rdf:Property ; rdfs:domain rea:Location ; rdfs:range xsd:string ;
    rdfs:label "house number" .

rea:addition
    a rdf:Property ; rdfs:domain rea:Location ; rdfs:range xsd:string ;
    rdfs:label "addition" .

rea:postalCode
    a rdf:Property ; rdfs:domain rea:Location ; rdfs:range xsd:string ;
    rdfs:label "postal code" .

rea:country
    a rdf:Property ; rdfs:domain rea:Location ; rdfs:range xsd:string ;
    rdfs:label "country" .

# ── Document ──────────────────────────────────────────────────

rea:url
    a rdf:Property ; rdfs:domain rea:Document ; rdfs:range xsd:anyURI ;
    rdfs:label "URL" .
```

#### Domain-Specific Enumeration Individuals (Example)

These would typically be defined in a domain-specific extension graph such as `:graph/domain/rea-retail`:

```turtle
@prefix rea: <https://example.org/ns/rea/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

# ── Agent Types ───────────────────────────────────────────────
rea:Buyer    a rea:AgentType ; rdfs:label "Buyer" .
rea:Seller   a rea:AgentType ; rdfs:label "Seller" .

# ── Resource Types ────────────────────────────────────────────
rea:Goods    a rea:ResourceType ; rdfs:label "Goods" .
rea:Cash     a rea:ResourceType ; rdfs:label "Cash" .
rea:Service  a rea:ResourceType ; rdfs:label "Service" .

# ── Resource Units ────────────────────────────────────────────
rea:Pieces   a rea:ResourceUnit ; rdfs:label "pieces" .
rea:Kg       a rea:ResourceUnit ; rdfs:label "kg" .
rea:EUR      a rea:ResourceUnit ; rdfs:label "EUR" .
rea:USD      a rea:ResourceUnit ; rdfs:label "USD" .
```

### 4.4.2 Profile (L3)

Stored in `:graph/profile/rea`.

```turtle
@prefix rea:  <https://example.org/ns/rea/> .
@prefix sh:   <http://www.w3.org/ns/shacl#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

# ══════════════════════════════════════════════════════════════
#  Property Groups
# ══════════════════════════════════════════════════════════════

rea:IdentityGroup
    a sh:PropertyGroup ; rdfs:label "Identity" ; sh:order 1 .

rea:ParticipationGroup
    a sh:PropertyGroup ; rdfs:label "Participation" ; sh:order 2 .

rea:StockFlowGroup
    a sh:PropertyGroup ; rdfs:label "Stock Flow" ; sh:order 3 .

rea:TimingGroup
    a sh:PropertyGroup ; rdfs:label "Timing" ; sh:order 4 .

rea:AddressGroup
    a sh:PropertyGroup ; rdfs:label "Address" ; sh:order 5 .

rea:DocumentationGroup
    a sh:PropertyGroup ; rdfs:label "Documentation" ; sh:order 6 .

rea:ContactGroup
    a sh:PropertyGroup ; rdfs:label "Contact" ; sh:order 7 .

# ══════════════════════════════════════════════════════════════
#  Person
# ══════════════════════════════════════════════════════════════

rea:PersonShape
    a sh:NodeShape ;
    sh:targetClass rea:Person ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:description "Concatenation of name components." ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:companyName ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Company Name" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:firstName ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "First Name" ;
        sh:order 3 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:familyName ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Family Name" ;
        sh:order 4 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:bankAccount ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Bank Account" ;
        sh:order 5 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:email ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Email" ;
        sh:order 6 ; sh:group rea:ContactGroup ;
    ] ;
    sh:property [
        sh:path rea:phoneNumber ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Phone Number" ;
        sh:order 7 ; sh:group rea:ContactGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Agent
# ══════════════════════════════════════════════════════════════

rea:AgentShape
    a sh:NodeShape ;
    sh:targetClass rea:Agent ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Agent Name" ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:agentType ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:AgentType ;
        sh:name "Type" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:fulfilledBy ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:Person ;
        sh:name "Fulfilled By" ;
        sh:order 3 ; sh:group rea:ParticipationGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Category
# ══════════════════════════════════════════════════════════════

rea:CategoryShape
    a sh:NodeShape ;
    sh:targetClass rea:Category ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Category Name" ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:hasParentCategory ;
        sh:maxCount 1 ; sh:class rea:Category ;
        sh:name "Parent Category" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Resource
# ══════════════════════════════════════════════════════════════

rea:ResourceShape
    a sh:NodeShape ;
    sh:targetClass rea:Resource ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Resource Name" ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceType ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:ResourceType ;
        sh:name "Resource Type" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:isOfCategory ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:Category ;
        sh:name "Category" ;
        sh:order 3 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceUnit ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:ResourceUnit ;
        sh:name "Unit" ;
        sh:order 4 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceBeforeEvent ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:decimal ;
        sh:name "Quantity Before Event" ;
        sh:order 5 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceAfterEvent ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:decimal ;
        sh:name "Quantity After Event" ;
        sh:order 6 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:describedIn ;
        sh:class rea:Document ;
        sh:name "Described In" ;
        sh:order 7 ; sh:group rea:DocumentationGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Event
# ══════════════════════════════════════════════════════════════

rea:EventShape
    a sh:NodeShape ;
    sh:targetClass rea:Event ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Event Name" ;
        sh:description "Computed: concatenation of resource quantities changed." ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:sequenceNumber ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:integer ;
        sh:name "Sequence Number" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:provider ;
        sh:minCount 1 ; sh:class rea:Agent ;
        sh:name "Provider" ;
        sh:order 3 ; sh:group rea:ParticipationGroup ;
    ] ;
    sh:property [
        sh:path rea:receiver ;
        sh:minCount 1 ; sh:class rea:Agent ;
        sh:name "Receiver" ;
        sh:order 4 ; sh:group rea:ParticipationGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceFlow ;
        sh:minCount 1 ; sh:class rea:Resource ;
        sh:name "Resource Flow" ;
        sh:order 5 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceType ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:ResourceType ;
        sh:name "Resource Type" ;
        sh:order 6 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:resourceUnit ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:ResourceUnit ;
        sh:name "Unit" ;
        sh:order 7 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:eventAmount ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:decimal ;
        sh:name "Amount" ;
        sh:order 8 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:actualEventTime ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:dateTime ;
        sh:name "Actual Event Time" ;
        sh:order 9 ; sh:group rea:TimingGroup ;
    ] ;
    sh:property [
        sh:path rea:at ;
        sh:class rea:Location ;
        sh:name "Location" ;
        sh:order 10 ; sh:group rea:TimingGroup ;
    ] ;
    sh:property [
        sh:path rea:describedIn ;
        sh:class rea:Document ;
        sh:name "Described In" ;
        sh:order 11 ; sh:group rea:DocumentationGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Duality
# ══════════════════════════════════════════════════════════════

rea:DualityShape
    a sh:NodeShape ;
    sh:targetClass rea:Duality ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:description "Computed: concatenation of all names." ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:sequenceNumber ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:integer ;
        sh:name "Sequence Number" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:isOfCategory ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:Category ;
        sh:name "Category" ;
        sh:order 3 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:state ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "State" ;
        sh:order 4 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:incrementEvent ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:Event ;
        sh:name "Increment Event" ;
        sh:order 5 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:decrementEvent ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class rea:Event ;
        sh:name "Decrement Event" ;
        sh:order 6 ; sh:group rea:StockFlowGroup ;
    ] ;
    sh:property [
        sh:path rea:transactionID ;
        sh:maxCount 1 ; sh:class rea:Document ;
        sh:name "Transaction ID" ;
        sh:description "Document recording this transaction." ;
        sh:order 7 ; sh:group rea:DocumentationGroup ;
    ] ;
    sh:property [
        sh:path rea:startDate ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:date ;
        sh:name "Start Date" ;
        sh:order 8 ; sh:group rea:TimingGroup ;
    ] ;
    sh:property [
        sh:path rea:endDate ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:date ;
        sh:name "End Date" ;
        sh:order 9 ; sh:group rea:TimingGroup ;
    ] ;
    sh:property [
        sh:path rea:describedIn ;
        sh:class rea:Document ;
        sh:name "Described In" ;
        sh:order 10 ; sh:group rea:DocumentationGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Location
# ══════════════════════════════════════════════════════════════

rea:LocationShape
    a sh:NodeShape ;
    sh:targetClass rea:Location ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:description "Computed: concatenation of address components." ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:locationType ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Location Type" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:street ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Street" ;
        sh:order 3 ; sh:group rea:AddressGroup ;
    ] ;
    sh:property [
        sh:path rea:houseNumber ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "House Number" ;
        sh:order 4 ; sh:group rea:AddressGroup ;
    ] ;
    sh:property [
        sh:path rea:addition ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Addition" ;
        sh:order 5 ; sh:group rea:AddressGroup ;
    ] ;
    sh:property [
        sh:path rea:postalCode ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Postal Code" ;
        sh:order 6 ; sh:group rea:AddressGroup ;
    ] ;
    sh:property [
        sh:path rea:country ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Country" ;
        sh:order 7 ; sh:group rea:AddressGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Document
# ══════════════════════════════════════════════════════════════

rea:DocumentShape
    a sh:NodeShape ;
    sh:targetClass rea:Document ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Document Name" ;
        sh:order 1 ; sh:group rea:IdentityGroup ;
    ] ;
    sh:property [
        sh:path rea:url ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:anyURI ;
        sh:name "URL" ;
        sh:order 2 ; sh:group rea:IdentityGroup ;
    ] .
```

### 4.4.3 Instance Data

Stored in `:graph/instance/rea-example`.

```turtle
@prefix rea:  <https://example.org/ns/rea/> .
@prefix ex:   <https://example.org/ns/instance/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

# ── Persons ───────────────────────────────────────────────────
ex:janDeVries
    a rea:Person ;
    rdfs:label "Jan de Vries" ;
    rea:firstName "Jan" ;
    rea:familyName "de Vries" ;
    rea:bankAccount "NL20INGB0001234567" ;
    rea:email "jan@example.com" .

ex:groothandelBV
    a rea:Person ;
    rdfs:label "Groothandel BV" ;
    rea:companyName "Groothandel BV" ;
    rea:bankAccount "NL91ABNA0417164300" .

# ── Agents ────────────────────────────────────────────────────
ex:shopOwner
    a rea:Agent ;
    rdfs:label "Shop Owner — Jan de Vries" ;
    rea:agentType rea:Buyer ;
    rea:fulfilledBy ex:janDeVries .

ex:wholesaler
    a rea:Agent ;
    rdfs:label "Wholesaler — Groothandel BV" ;
    rea:agentType rea:Seller ;
    rea:fulfilledBy ex:groothandelBV .

# ── Category ──────────────────────────────────────────────────
ex:fruitCategory
    a rea:Category ;
    rdfs:label "Fruit" .

# ── Resources ─────────────────────────────────────────────────
ex:appleStock
    a rea:Resource ;
    rdfs:label "Apples" ;
    rea:resourceType rea:Goods ;
    rea:resourceUnit rea:Kg ;
    rea:resourceBeforeEvent 0 ;
    rea:resourceAfterEvent 50 ;
    rea:isOfCategory ex:fruitCategory .

ex:shopCash
    a rea:Resource ;
    rdfs:label "Shop Cash" ;
    rea:resourceType rea:Cash ;
    rea:resourceUnit rea:EUR ;
    rea:resourceBeforeEvent 1000.00 ;
    rea:resourceAfterEvent 850.00 ;
    rea:isOfCategory ex:fruitCategory .

# ── Location ──────────────────────────────────────────────────
ex:centralMarket
    a rea:Location ;
    rdfs:label "Nieuwmarkt 12, 1012 CR, Amsterdam, NL" ;
    rea:locationType "market" ;
    rea:street "Nieuwmarkt" ;
    rea:houseNumber "12" ;
    rea:postalCode "1012 CR" ;
    rea:country "NL" .

# ── Events ────────────────────────────────────────────────────
# From the shop owner's perspective:
#   - Receiving apples is an INCREMENT (apple stock goes up)
#   - Paying money is a DECREMENT (cash goes down)

ex:receiveApples
    a rea:Event ;
    rdfs:label "Receive 50 kg apples" ;
    rea:sequenceNumber 1 ;
    rea:actualEventTime "2025-06-20T08:00:00"^^xsd:dateTime ;
    rea:resourceType rea:Goods ;
    rea:resourceUnit rea:Kg ;
    rea:eventAmount 50 ;
    rea:provider ex:wholesaler ;
    rea:receiver ex:shopOwner ;
    rea:resourceFlow ex:appleStock ;
    rea:at ex:centralMarket .

ex:payForApples
    a rea:Event ;
    rdfs:label "Pay EUR 150.00" ;
    rea:sequenceNumber 2 ;
    rea:actualEventTime "2025-06-20T08:05:00"^^xsd:dateTime ;
    rea:resourceType rea:Cash ;
    rea:resourceUnit rea:EUR ;
    rea:eventAmount 150.00 ;
    rea:provider ex:shopOwner ;
    rea:receiver ex:wholesaler ;
    rea:resourceFlow ex:shopCash ;
    rea:at ex:centralMarket .
    
# ── Document ──────────────────────────────────────────────────
ex:receipt20250620
    a rea:Document ;
    rdfs:label "Receipt 2025-06-20-001" ;
    rea:url "https://example.org/docs/receipt-2025-06-20-001.pdf"^^xsd:anyURI .

# ── Duality ───────────────────────────────────────────────────
# The shop owner's apple purchase: apples in (increment), cash out (decrement)
ex:applePurchase
    a rea:Duality ;
    rdfs:label "Apple purchase: 50 kg / EUR 150.00" ;
    rea:sequenceNumber 1 ;
    rea:incrementEvent ex:receiveApples ;
    rea:decrementEvent ex:payForApples ;
    rea:isOfCategory ex:fruitCategory ;
    rea:transactionID ex:receipt20250620 ;
    rea:state "completed" ;
    rea:startDate "2025-06-20"^^xsd:date ;
    rea:endDate "2025-06-20"^^xsd:date ;
    rea:describedIn ex:receipt20250620 .
```
---

## 4.5 GARM

GARM (General AEC Reference Model) is a reference framework for integrating application-specific product definition models in Architecture, Engineering and Construction, developed by Gielingh at TNO in 1988.

> Gielingh, W.F. (1988). *General AEC Reference Model (GARM)*. TNO report BI-88-150.
>
> Gielingh, W. (1988). General AEC reference model (GARM) — an aid for the integration of application specific product definition models. In *Conceptual Modelling of Buildings*, CIB Proceedings 126.

Gielingh's central insight is the separation between **Functional Units** — describing *what* is required — and **Technical Solutions** — describing *how* requirements are realised. Both form decomposition hierarchies, and the mapping between them is the core of design activity. Properties attached to functional units carry **demanded** values (requirements); the same properties attached to technical solutions carry **offered** values (performances). Design verification is the comparison of demanded versus offered.

This maps directly to the taxonomy's distinction between FunctionalEntity and TechnicalEntity. A Functional Unit is a designed requirement — it exists conceptually but has no physical substance. A Technical Solution is an artefact conceived to fulfil that requirement.

### 4.5.1 Domain Extension (L1)

Stored in `:graph/domain/garm`.

#### Classes

| Class | Temporality | Materiality | Multiplicity | Origin | Description |
|-------|------------|-------------|--------------|--------|-------------|
| `garm:FunctionalUnit` | Continuant | Immaterial | Atomic | FunctionalEntity | A required function or capability — describes *what* is needed |
| `garm:TechnicalSolution` | Continuant | Immaterial | Atomic | TechnicalEntity | A design answer to a functional unit — describes *how* it is realised |
| `garm:Property` | Continuant | Immaterial | Atomic | FunctionalEntity | A named characteristic applicable to functional units and technical solutions |
| `garm:Requirement` | Continuant | Immaterial | Atomic | FunctionalEntity | A demanded value of a property — what is required |
| `garm:Performance` | Continuant | Immaterial | Atomic | FunctionalEntity | An offered value of a property — what a solution provides |
| `garm:Space` | Continuant | Material | Atomic | TechnicalEntity | A spatial entity in the built environment |
| `garm:Activity` | Occurrent | Immaterial | Atomic | TechnicalEntity | A design, construction, or lifecycle activity |

Design notes:

- **FunctionalUnit** is a FunctionalEntity — it exists as a conceptual construct describing what is needed. It has no physical substance; it is a statement of purpose.
- **TechnicalSolution** is a TechnicalEntity — even when still on paper, it represents an artefact *designed to fulfil a function*. This is Gielingh's core insight: functions and solutions are different kinds of things, and the mapping between them is what design is.
- **Requirement vs Performance** captures Gielingh's distinction between demanded and offered values of properties. A Requirement states what a property *must* be; a Performance states what a property *actually is* (or is predicted to be) for a given solution. Design verification is the systematic comparison of the two.

```turtle
@prefix garm: <https://example.org/ns/garm/> .
@prefix tax:  <https://example.org/ns/taxonomy/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix rdf:  <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

# ── Core Classes ──────────────────────────────────────────────

garm:FunctionalUnit
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Functional Unit" ;
    rdfs:comment "A required function or capability. Describes what is needed,
                  independent of how it is realised. (Gielingh 1988)" .

garm:TechnicalSolution
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:TechnicalEntity ;
    rdfs:label "Technical Solution" ;
    rdfs:comment "A design answer to a functional unit. Describes how a
                  requirement is realised. (Gielingh 1988)" .

garm:Property
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Property" ;
    rdfs:comment "A named characteristic (e.g. thermal resistance, load capacity).
                  Applicable to functional units and technical solutions." .

garm:Requirement
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Requirement" ;
    rdfs:comment "A demanded value: a quantified or qualified constraint
                  on a property. (Gielingh 1988)" .

garm:Performance
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Immaterial ,
                    tax:Atomic , tax:FunctionalEntity ;
    rdfs:label "Performance" ;
    rdfs:comment "An offered value: the actual or predicted value of a
                  property for a given technical solution. (Gielingh 1988)" .

garm:Space
    a rdfs:Class ;
    rdfs:subClassOf tax:Continuant , tax:Material ,
                    tax:Atomic , tax:TechnicalEntity ;
    rdfs:label "Space" ;
    rdfs:comment "A spatial entity in the built environment." .

garm:Activity
    a rdfs:Class ;
    rdfs:subClassOf tax:Occurrent , tax:Immaterial ,
                    tax:Atomic , tax:TechnicalEntity ;
    rdfs:label "Activity" ;
    rdfs:comment "A design, construction, or lifecycle activity." .
```

#### Object Properties

```turtle
# ── Function ↔ Solution mapping ───────────────────────────────

garm:fulfilledBy
    a rdf:Property ;
    rdfs:domain garm:FunctionalUnit ;
    rdfs:range garm:TechnicalSolution ;
    rdfs:label "fulfilled by" ;
    rdfs:comment "The technical solution that realises this functional unit." .

garm:fulfils
    a rdf:Property ;
    rdfs:domain garm:TechnicalSolution ;
    rdfs:range garm:FunctionalUnit ;
    rdfs:label "fulfils" ;
    rdfs:comment "The functional unit that this technical solution realises." .

# ── Decomposition ─────────────────────────────────────────────

garm:decomposedInto
    a rdf:Property ;
    rdfs:label "decomposed into" ;
    rdfs:comment "Links a parent to a child in a decomposition hierarchy.
                  Used by FunctionalUnit and TechnicalSolution." .

# ── Property, Requirement, Performance ────────────────────────

garm:hasProperty
    a rdf:Property ;
    rdfs:range garm:Property ;
    rdfs:label "has property" ;
    rdfs:comment "A characteristic applicable to this entity.
                  Used by FunctionalUnit and TechnicalSolution." .

garm:hasRequirement
    a rdf:Property ;
    rdfs:domain garm:FunctionalUnit ;
    rdfs:range garm:Requirement ;
    rdfs:label "has requirement" ;
    rdfs:comment "A demanded value constraint on this functional unit." .

garm:hasPerformance
    a rdf:Property ;
    rdfs:domain garm:TechnicalSolution ;
    rdfs:range garm:Performance ;
    rdfs:label "has performance" ;
    rdfs:comment "An offered value of this technical solution." .

garm:forProperty
    a rdf:Property ;
    rdfs:range garm:Property ;
    rdfs:label "for property" ;
    rdfs:comment "The property that this requirement or performance addresses.
                  Used by Requirement and Performance." .

# ── Space ─────────────────────────────────────────────────────

garm:locatedIn
    a rdf:Property ;
    rdfs:domain garm:TechnicalSolution ;
    rdfs:range garm:Space ;
    rdfs:label "located in" ;
    rdfs:comment "The space in which this technical solution is situated." .

garm:containsSpace
    a rdf:Property ;
    rdfs:domain garm:Space ;
    rdfs:range garm:Space ;
    rdfs:label "contains space" ;
    rdfs:comment "A sub-space within this space." .

# ── Activity ──────────────────────────────────────────────────

garm:actsOn
    a rdf:Property ;
    rdfs:domain garm:Activity ;
    rdfs:range garm:TechnicalSolution ;
    rdfs:label "acts on" ;
    rdfs:comment "The technical solution affected by this activity." .

garm:precedes
    a rdf:Property ;
    rdfs:domain garm:Activity ;
    rdfs:range garm:Activity ;
    rdfs:label "precedes" ;
    rdfs:comment "This activity must complete before the target activity." .
```

#### Datatype Properties

```turtle
garm:description
    a rdf:Property ; rdfs:range xsd:string ;
    rdfs:label "description" ;
    rdfs:comment "Prose description. Used by multiple classes." .

garm:unit
    a rdf:Property ; rdfs:domain garm:Property ; rdfs:range xsd:string ;
    rdfs:label "unit" ;
    rdfs:comment "Unit of measure for this property (e.g. m²·K/W, kN)." .

garm:requiredValue
    a rdf:Property ; rdfs:domain garm:Requirement ; rdfs:range xsd:string ;
    rdfs:label "required value" ;
    rdfs:comment "The demanded value or range." .

garm:offeredValue
    a rdf:Property ; rdfs:domain garm:Performance ; rdfs:range xsd:string ;
    rdfs:label "offered value" ;
    rdfs:comment "The actual or predicted value." .

garm:area
    a rdf:Property ; rdfs:domain garm:Space ; rdfs:range xsd:decimal ;
    rdfs:label "area" ;
    rdfs:comment "Floor area in m²." .

garm:volume
    a rdf:Property ; rdfs:domain garm:Space ; rdfs:range xsd:decimal ;
    rdfs:label "volume" ;
    rdfs:comment "Volume in m³." .

garm:startDate
    a rdf:Property ; rdfs:domain garm:Activity ; rdfs:range xsd:date ;
    rdfs:label "start date" .

garm:endDate
    a rdf:Property ; rdfs:domain garm:Activity ; rdfs:range xsd:date ;
    rdfs:label "end date" .
```

### 4.5.2 Profile (L3)

Stored in `:graph/profile/garm`.

```turtle
@prefix garm: <https://example.org/ns/garm/> .
@prefix sh:   <http://www.w3.org/ns/shacl#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

# ══════════════════════════════════════════════════════════════
#  Property Groups
# ══════════════════════════════════════════════════════════════

garm:IdentityGroup
    a sh:PropertyGroup ; rdfs:label "Identity" ; sh:order 1 .

garm:FunctionGroup
    a sh:PropertyGroup ; rdfs:label "Function" ; sh:order 2 .

garm:SolutionGroup
    a sh:PropertyGroup ; rdfs:label "Solution" ; sh:order 3 .

garm:DecompositionGroup
    a sh:PropertyGroup ; rdfs:label "Decomposition" ; sh:order 4 .

garm:PropertiesGroup
    a sh:PropertyGroup ; rdfs:label "Properties" ; sh:order 5 .

garm:SpatialGroup
    a sh:PropertyGroup ; rdfs:label "Spatial" ; sh:order 6 .

garm:ScheduleGroup
    a sh:PropertyGroup ; rdfs:label "Schedule" ; sh:order 7 .

# ══════════════════════════════════════════════════════════════
#  Functional Unit
# ══════════════════════════════════════════════════════════════

garm:FunctionalUnitShape
    a sh:NodeShape ;
    sh:targetClass garm:FunctionalUnit ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:description ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Description" ;
        sh:order 2 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:fulfilledBy ;
        sh:class garm:TechnicalSolution ;
        sh:name "Fulfilled By" ;
        sh:order 3 ; sh:group garm:SolutionGroup ;
    ] ;
    sh:property [
        sh:path garm:hasRequirement ;
        sh:class garm:Requirement ;
        sh:name "Requirement" ;
        sh:order 4 ; sh:group garm:PropertiesGroup ;
    ] ;
    sh:property [
        sh:path garm:hasProperty ;
        sh:class garm:Property ;
        sh:name "Property" ;
        sh:order 5 ; sh:group garm:PropertiesGroup ;
    ] ;
    sh:property [
        sh:path garm:decomposedInto ;
        sh:class garm:FunctionalUnit ;
        sh:name "Sub-function" ;
        sh:order 6 ; sh:group garm:DecompositionGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Technical Solution
# ══════════════════════════════════════════════════════════════

garm:TechnicalSolutionShape
    a sh:NodeShape ;
    sh:targetClass garm:TechnicalSolution ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:description ;
        sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Description" ;
        sh:order 2 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:fulfils ;
        sh:minCount 1 ; sh:class garm:FunctionalUnit ;
        sh:name "Fulfils" ;
        sh:order 3 ; sh:group garm:FunctionGroup ;
    ] ;
    sh:property [
        sh:path garm:hasPerformance ;
        sh:class garm:Performance ;
        sh:name "Performance" ;
        sh:order 4 ; sh:group garm:PropertiesGroup ;
    ] ;
    sh:property [
        sh:path garm:hasProperty ;
        sh:class garm:Property ;
        sh:name "Property" ;
        sh:order 5 ; sh:group garm:PropertiesGroup ;
    ] ;
    sh:property [
        sh:path garm:locatedIn ;
        sh:class garm:Space ;
        sh:name "Located In" ;
        sh:order 6 ; sh:group garm:SpatialGroup ;
    ] ;
    sh:property [
        sh:path garm:decomposedInto ;
        sh:class garm:TechnicalSolution ;
        sh:name "Sub-solution" ;
        sh:order 7 ; sh:group garm:DecompositionGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Property
# ══════════════════════════════════════════════════════════════

garm:PropertyShape
    a sh:NodeShape ;
    sh:targetClass garm:Property ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Property Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:unit ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Unit" ;
        sh:order 2 ; sh:group garm:IdentityGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Requirement
# ══════════════════════════════════════════════════════════════

garm:RequirementShape
    a sh:NodeShape ;
    sh:targetClass garm:Requirement ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:forProperty ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class garm:Property ;
        sh:name "For Property" ;
        sh:order 2 ; sh:group garm:PropertiesGroup ;
    ] ;
    sh:property [
        sh:path garm:requiredValue ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Required Value" ;
        sh:order 3 ; sh:group garm:PropertiesGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Performance
# ══════════════════════════════════════════════════════════════

garm:PerformanceShape
    a sh:NodeShape ;
    sh:targetClass garm:Performance ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:forProperty ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:class garm:Property ;
        sh:name "For Property" ;
        sh:order 2 ; sh:group garm:PropertiesGroup ;
    ] ;
    sh:property [
        sh:path garm:offeredValue ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Offered Value" ;
        sh:order 3 ; sh:group garm:PropertiesGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Space
# ══════════════════════════════════════════════════════════════

garm:SpaceShape
    a sh:NodeShape ;
    sh:targetClass garm:Space ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:area ;
        sh:maxCount 1 ; sh:datatype xsd:decimal ;
        sh:name "Area (m²)" ;
        sh:order 2 ; sh:group garm:SpatialGroup ;
    ] ;
    sh:property [
        sh:path garm:volume ;
        sh:maxCount 1 ; sh:datatype xsd:decimal ;
        sh:name "Volume (m³)" ;
        sh:order 3 ; sh:group garm:SpatialGroup ;
    ] ;
    sh:property [
        sh:path garm:containsSpace ;
        sh:class garm:Space ;
        sh:name "Contains" ;
        sh:order 4 ; sh:group garm:DecompositionGroup ;
    ] .

# ══════════════════════════════════════════════════════════════
#  Activity
# ══════════════════════════════════════════════════════════════

garm:ActivityShape
    a sh:NodeShape ;
    sh:targetClass garm:Activity ;
    sh:property [
        sh:path rdfs:label ;
        sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:string ;
        sh:name "Name" ;
        sh:order 1 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:actsOn ;
        sh:minCount 1 ; sh:class garm:TechnicalSolution ;
        sh:name "Acts On" ;
        sh:order 2 ; sh:group garm:IdentityGroup ;
    ] ;
    sh:property [
        sh:path garm:startDate ;
        sh:maxCount 1 ; sh:datatype xsd:date ;
        sh:name "Start Date" ;
        sh:order 3 ; sh:group garm:ScheduleGroup ;
    ] ;
    sh:property [
        sh:path garm:endDate ;
        sh:maxCount 1 ; sh:datatype xsd:date ;
        sh:name "End Date" ;
        sh:order 4 ; sh:group garm:ScheduleGroup ;
    ] ;
    sh:property [
        sh:path garm:precedes ;
        sh:class garm:Activity ;
        sh:name "Precedes" ;
        sh:order 5 ; sh:group garm:ScheduleGroup ;
    ] .
```

### 4.5.3 Instance Data

Stored in `:graph/instance/garm-example`.

An exterior wall must provide thermal insulation and structural support (functional units). These are fulfilled by specific technical solutions. Requirements state what is demanded; performances state what is offered.

```turtle
@prefix garm: <https://example.org/ns/garm/> .
@prefix ex:   <https://example.org/ns/instance/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

# ── Properties ────────────────────────────────────────────────
ex:thermalResistance
    a garm:Property ;
    rdfs:label "Thermal Resistance" ;
    garm:unit "m²·K/W" .

ex:loadCapacity
    a garm:Property ;
    rdfs:label "Load Capacity" ;
    garm:unit "kN/m" .

# ── Functional Units ──────────────────────────────────────────
ex:exteriorEnclosure
    a garm:FunctionalUnit ;
    rdfs:label "Exterior Enclosure" ;
    garm:description "Separate interior climate from exterior environment." ;
    garm:decomposedInto ex:thermalInsulationFn , ex:structuralSupportFn .

ex:thermalInsulationFn
    a garm:FunctionalUnit ;
    rdfs:label "Thermal Insulation" ;
    garm:description "Limit heat transfer through the wall." ;
    garm:hasProperty ex:thermalResistance ;
    garm:hasRequirement ex:thermalReq ;
    garm:fulfilledBy ex:cavityInsulationSol .

ex:structuralSupportFn
    a garm:FunctionalUnit ;
    rdfs:label "Structural Support" ;
    garm:description "Bear imposed loads and transfer them to foundation." ;
    garm:hasProperty ex:loadCapacity ;
    garm:hasRequirement ex:loadReq ;
    garm:fulfilledBy ex:masonrySol .

# ── Requirements (demanded) ───────────────────────────────────
ex:thermalReq
    a garm:Requirement ;
    rdfs:label "Thermal resistance >= 3.5 m²·K/W" ;
    garm:forProperty ex:thermalResistance ;
    garm:requiredValue ">= 3.5" .

ex:loadReq
    a garm:Requirement ;
    rdfs:label "Load capacity >= 50 kN/m" ;
    garm:forProperty ex:loadCapacity ;
    garm:requiredValue ">= 50" .

# ── Technical Solutions ───────────────────────────────────────
ex:cavityInsulationSol
    a garm:TechnicalSolution ;
    rdfs:label "Cavity wall with 120 mm mineral wool" ;
    garm:description "Insulated cavity between inner and outer leaf." ;
    garm:fulfils ex:thermalInsulationFn ;
    garm:hasProperty ex:thermalResistance ;
    garm:hasPerformance ex:thermalPerf ;
    garm:locatedIn ex:groundFloor .

ex:masonrySol
    a garm:TechnicalSolution ;
    rdfs:label "Reinforced masonry inner leaf 150 mm" ;
    garm:description "Load-bearing inner leaf of reinforced masonry." ;
    garm:fulfils ex:structuralSupportFn ;
    garm:hasProperty ex:loadCapacity ;
    garm:hasPerformance ex:loadPerf ;
    garm:locatedIn ex:groundFloor .

# ── Performances (offered) ────────────────────────────────────
ex:thermalPerf
    a garm:Performance ;
    rdfs:label "Thermal resistance = 3.8 m²·K/W" ;
    garm:forProperty ex:thermalResistance ;
    garm:offeredValue "3.8" .

ex:loadPerf
    a garm:Performance ;
    rdfs:label "Load capacity = 65 kN/m" ;
    garm:forProperty ex:loadCapacity ;
    garm:offeredValue "65" .

# ── Space ─────────────────────────────────────────────────────
ex:groundFloor
    a garm:Space ;
    rdfs:label "Ground Floor" ;
    garm:area 85.0 ;
    garm:volume 255.0 .

# ── Activities ────────────────────────────────────────────────
ex:buildInnerLeaf
    a garm:Activity ;
    rdfs:label "Build inner leaf" ;
    garm:actsOn ex:masonrySol ;
    garm:startDate "2025-09-01"^^xsd:date ;
    garm:endDate "2025-09-10"^^xsd:date .

ex:installInsulation
    a garm:Activity ;
    rdfs:label "Install cavity insulation" ;
    garm:actsOn ex:cavityInsulationSol ;
    garm:startDate "2025-09-11"^^xsd:date ;
    garm:endDate "2025-09-13"^^xsd:date .

ex:buildOuterLeaf
    a garm:Activity ;
    rdfs:label "Build outer leaf" ;
    garm:actsOn ex:cavityInsulationSol ;
    garm:startDate "2025-09-14"^^xsd:date ;
    garm:endDate "2025-09-24"^^xsd:date .

ex:buildInnerLeaf garm:precedes ex:installInsulation .
ex:installInsulation garm:precedes ex:buildOuterLeaf .
```

Design verification — demanded vs offered:

| Property | Required | Offered | Pass? |
|----------|----------|---------|-------|
| Thermal Resistance | $\geq 3.5$ m²·K/W | $3.8$ m²·K/W | ✓ |
| Load Capacity | $\geq 50$ kN/m | $65$ kN/m | ✓ |

---

## 5. Ontology Editor Environment

### 5.1 Purpose and Scope

The Ontology Editor Environment is the platform's primary workspace for creating, inspecting, and maintaining the Information Model (L1) and its Application Profiles (L3). It provides two synchronised views of the same underlying RDF graph — a **Turtle source editor** and an **Express-G graphical editor** — together with specialised navigation and validation panels.

The editor is **conventional software**. It reads from and writes to the RDF graph stored in the persistence layer, and it consults L3 profiles to determine validation rules and presentation hints. It does not require a purpose-built meta-model to provide its functionality. The Turtle editor operates on the Turtle syntax and RDF(S) semantics of whatever graph is loaded. The Express-G editor renders and edits a diagram whose layout is persisted in a dedicated layout graph (§5.5) and whose semantic content maps directly to triples in L1.

**What the editor is:**
- An L4 interface to the L1 graph and L3 profiles
- A two-view editing environment with bidirectional synchronisation
- A workspace with navigation browsers and a validation panel

**What the editor is not:**
- A model-driven application generated from a meta-model (it is hand-built software)
- A collaborative editing environment (single-user; collaboration is out of scope)
- A runtime for application profiles (that is the concern of profile-specific interfaces)

### 5.2 Architectural Invariants

The following invariants MUST hold at all times during editor operation.

| # | Invariant | Description |
|---|-----------|-------------|
| **E-1** | **Single source of truth** | The in-memory RDF graph is canonical. Both the Turtle view and the Express-G view are projections of this graph. There is no separate "editor model" that diverges from the graph. |
| **E-2** | **Triple-level change tracking** | All edits — whether originating in the Turtle view or the Express-G view — are expressed as additions and removals of triples in the canonical graph. Change granularity is the individual triple, not the text line or the visual element. |
| **E-3** | **Bidirectional synchronisation** | An edit in the Turtle view MUST be reflected in the Express-G view, and vice versa. Synchronisation occurs through the canonical graph: View → Graph → Other View. |
| **E-4** | **Layout separation** | Express-G diagram layout data (element positions, page assignments, visual overrides) MUST be stored in a dedicated layout graph (§5.5). Layout data MUST NOT appear in the ontology graph or any L1/L2/L3 graph. |
| **E-5** | **No ontology pollution** | The editor MUST NOT introduce triples into the ontology graph that serve only the editor's internal purposes (selection state, undo history, UI preferences). Such data, if persisted at all, MUST reside in a separate operational graph. |

### 5.3 Turtle Source Editor

#### 5.3.1 Purpose

The Turtle source editor is the ontologist's primary editing surface. It provides direct access to the Turtle serialisation of the loaded RDF graph with syntax awareness, semantic validation, and taxonomy-specific intelligence.

The editor draws inspiration from [TopBraid Composer Maestro Edition](https://www.topquadrant.com/products/topbraid-composer/) for its RDF-native editing, prefix management, and shape-aware validation, and from [Protégé](https://protege.stanford.edu/) for its ontology navigation patterns and class hierarchy browsing.

#### 5.3.2 Functional Requirements

**Core Editing**

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| TE-01 | Turtle syntax highlighting | MUST | Full Turtle 1.1 grammar highlighting: prefixes, IRIs, literals, blank nodes, language tags, datatype annotations. |
| TE-02 | Real-time syntax validation | MUST | Continuous parsing against the Turtle grammar. Syntax errors MUST be marked inline (underline, gutter icon) as the user types. |
| TE-03 | Prefix management | MUST | Auto-declaration of prefixes on first use. Prefix registry listing all declared prefixes. Expand/collapse between prefixed names and full IRIs. |
| TE-04 | Context-aware autocomplete | MUST | Suggestions MUST be context-sensitive: classes after `a`, properties after `;`, known IRIs after prefix expansion. See §5.3.3 for taxonomy-specific autocomplete. |
| TE-05 | Bracket and delimiter matching | MUST | Matching of `[ ]`, `( )`, `""" """`, `< >` with visual highlighting of matched pairs. |
| TE-06 | Code folding | MUST | Fold by subject block (all triples sharing a subject), by named graph block, and by prefix declaration block. |
| TE-07 | Multiple cursors | SHOULD | Multi-cursor editing for batch changes to repeated patterns. |
| TE-08 | Minimap | MAY | Document overview panel for navigation within large files. |

**Semantic Features**

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| TE-10 | SHACL validation | MUST | Validation against all active SHACL shapes (L1 core shapes + L3 profile shapes). Results MUST appear as inline annotations in the source and in the Validation Panel (§5.7.3). Validation MUST include taxonomy structural checks (§3.4). |
| TE-11 | RDFS entailment preview | MUST | Inferred triples (from `rdfs:subClassOf` and `rdfs:subPropertyOf` hierarchies) MUST be displayable in a togglable overlay, visually distinct from asserted triples (e.g., dimmed or italic). |
| TE-12 | Go-to-definition | MUST | Clicking (or keyboard shortcut) on any class, property, or individual IRI MUST navigate to the triple where that resource is defined (its `a` or `rdfs:label` declaration). Cross-graph navigation MUST be supported. |
| TE-13 | Find all references | MUST | For any selected resource, the editor MUST list all triples where it appears as subject, predicate, or object, across all loaded graphs. |
| TE-14 | Refactor / rename | SHOULD | Rename a URI across the entire loaded graph set, with a preview of all affected triples before committing. |
| TE-15 | SPARQL scratchpad | MUST | An embedded panel for writing and executing SPARQL queries against the current graph. Results displayed in tabular form. |
| TE-16 | Structural diff | SHOULD | Side-by-side comparison of two graph versions, showing added, removed, and changed triples (structural diff, not text diff). |

**Workspace Features**

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| TE-20 | Graph tabs | MUST | Multiple named graphs open simultaneously in separate tabs. The active tab determines which graph receives edits. |
| TE-21 | Search | MUST | Full-text search across all loaded graphs. SHOULD also support SPARQL-based search. |
| TE-22 | Snippet library | SHOULD | Reusable Turtle patterns for common taxonomy and ontology constructs: "new class with taxonomy coordinates", "new property with domain/range", "new SHACL node shape". |
| TE-23 | Import resolution | MUST | Cross-graph references MUST be resolved and indicated. If a resource is referenced but not defined in any loaded graph, the editor MUST flag it. |

#### 5.3.3 Taxonomy-Specific Behaviours

The autocomplete system (TE-04) MUST be extended with taxonomy awareness:

| Context | Autocomplete behaviour |
|---------|----------------------|
| After `rdfs:subClassOf` where the subject is typed as `rdfs:Class` and has taxonomy superclasses | Offer categories and classes from the same dimension(s) as the subject's existing superclasses. Flag if the user selects a class from a different dimension. |
| After a property whose `rdfs:range` is a taxonomy dimension class (e.g., `tax:Continuant`) | Offer only subclasses within that dimension. |
| When defining a new `rdfs:Class` with `rdfs:subClassOf` linking to taxonomy classes | After the first taxonomy superclass is added, indicate which dimensions still lack a classification. Offer to complete the remaining dimensions. |

### 5.4 Express-G Graphical Editor

#### 5.4.1 Purpose

The Express-G editor provides a diagrammatic view of the Information Model using Express-G notation as defined in ISO 10303-11 Annex D and described at [expresslang.org](https://www.expresslang.org/learn/express-g/). Express-G is purpose-built for information modelling: it distinguishes between entities and types natively, handles cardinalities without ambiguity, supports multi-page diagrams with page connectors, and carries no behavioural or object-oriented assumptions.

The editor renders Express-G diagrams whose elements map to triples in the ontology graph. Diagram layout (positions, page assignments) is stored in a separate layout graph (§5.5). Edits made on the canvas — adding an entity, drawing a relationship, changing a label — produce triple-level changes in the canonical RDF graph, which are then reflected in the Turtle source editor via the synchronisation mechanism (§5.6).

#### 5.4.2 Express-G Notation Mapping

The editor MUST render the following standard Express-G constructs, mapped to RDF(S) and SHACL:

| Express-G Symbol | Visual | RDF(S) / SHACL Mapping |
|------------------|--------|----------------------|
| **Entity** | Solid rectangle | `rdfs:Class` |
| **Defined type** | Rounded rectangle | `sh:NodeShape` (constraint shape overlaid on a class) |
| **Simple type** | Solid rectangle, shaded fill | `xsd:` datatypes (`xsd:string`, `xsd:integer`, `xsd:decimal`, `xsd:date`, `xsd:dateTime`, `xsd:boolean`, `xsd:anyURI`) |
| **Enumeration type** | Dotted rectangle | `sh:in` value list |
| **Select type** | Dashed rectangle | `sh:or` / `sh:xone` (union of types) |
| **Explicit attribute** | Thin solid line with label | `rdf:Property` with `rdfs:domain` and `rdfs:range` (object property linking two entities) |
| **Attribute to simple type** | Thin solid line to shaded box | `rdf:Property` with `rdfs:range` being an `xsd:` datatype |
| **Optional attribute** | Circle (○) on the line near the target | `sh:minCount 0` on the corresponding `sh:PropertyShape` |
| **Supertype / subtype** | Thick solid line | `rdfs:subClassOf` |
| **Distinct subtype fork** | Thick subclass fork with `1` distinctness mark | Sibling subclasses grouped by one SHACL `sh:xone` dimension |
| **Cardinality** | Label on line (e.g., `S[1:?]`, `[0:1]`) | `sh:minCount` / `sh:maxCount` on the `sh:PropertyShape`. Aggregation types: `S` = Set, `L` = List, `B` = Bag. |
| **Page reference** | Circled number (e.g., ①, ②) | Inter-page connector: references an entity defined on another page of the same diagram set |
| **Schema reference** | Dashed rectangle (same as external ref) | Reference to a class defined in another named graph |

**Cardinality notation mapping:**

| Express-G | SHACL equivalent |
|-----------|-----------------|
| (no circle, no label) | `sh:minCount 1`, `sh:maxCount 1` — mandatory, single-valued |
| ○ | `sh:minCount 0`, `sh:maxCount 1` — optional, single-valued |
| `S[1:?]` | `sh:minCount 1`, no `sh:maxCount` — mandatory, set-valued |
| `S[0:?]` | no `sh:minCount`, no `sh:maxCount` — optional, set-valued |
| `S[1:3]` | `sh:minCount 1`, `sh:maxCount 3` — bounded set |
| `L[0:?]` | List-valued (ordered); `sh:maxCount` absent; ordering via `sh:order` or `rdf:List` |

#### 5.4.3 Functional Requirements

**Canvas and Rendering**

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| EG-01 | SVG-based canvas | MUST | Diagrams MUST be rendered as SVG for crisp, scalable display at all zoom levels. |
| EG-02 | Pan and zoom | MUST | Smooth panning and zooming. A minimap overview SHOULD be available. |
| EG-03 | Grid and snap | MUST | Configurable grid. Elements MUST snap to grid for consistent alignment. |
| EG-04 | Auto-layout | SHOULD | Hierarchical layout algorithm for subtype trees. Force-directed layout for general diagrams. The user MUST be able to override auto-layout with manual positioning. |
| EG-05 | Multi-page diagrams | MUST | Express-G page connectors (circled numbers) MUST be supported. The user MUST be able to navigate between pages by clicking a page connector. |
| EG-06 | Print / export | SHOULD | Export to SVG and PDF with proper scaling and page boundaries. |
| EG-07 | Layers | SHOULD | Toggle visibility of: SHACL shape overlays (rounded boxes), cardinality labels, `rdfs:comment` annotations, inferred subclass relationships. |
| EG-08 | Dimension-aware subclass forks | MUST | Sibling subclasses grouped by SHACL `sh:xone` MUST render as separate subclass fork bundles. Each bundle MUST originate separately from the superclass, route without crossing other bundles, and show a `1` distinctness mark on multi-class distinct forks. The `1` mark is not a property cardinality label. |

**Editing Operations**

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| EG-10 | Add entity (class) | MUST | Place an entity box on the canvas. The editor MUST prompt for IRI (with prefix), `rdfs:label`, and optional superclass. The corresponding triples MUST be generated in the ontology graph. |
| EG-11 | Add property (relationship) | MUST | Draw a line between two entity boxes. The editor MUST prompt for IRI, `rdfs:label`, and cardinality. The corresponding `rdf:Property`, `rdfs:domain`, `rdfs:range`, and `sh:PropertyShape` triples MUST be generated. |
| EG-12 | Add datatype property | MUST | Draw a line from an entity box to a simple type box. Same prompts and triple generation as EG-11. |
| EG-13 | Subclass relationship | MUST | Draw a thick line between two entity boxes. The corresponding `rdfs:subClassOf` triple MUST be generated. |
| EG-14 | Add SHACL shape overlay | SHOULD | Overlay a rounded box on an existing entity to indicate a `sh:NodeShape` targeting that class. Opens a shape detail panel for editing property shapes. |
| EG-15 | Inline label editing | MUST | Double-click any label to edit it in place. Changes MUST propagate to the corresponding `rdfs:label` triple. |
| EG-16 | Drag from browser | SHOULD | Drag a class or property from the hierarchy browser (§5.7.1 / §5.7.2) onto the canvas to add it to the current diagram. |
| EG-17 | Context menu | MUST | Right-click on any element for: go to source (opens Turtle editor at the defining triple), show SHACL shape, delete, rename. |
| EG-18 | Undo / redo | MUST | Full undo/redo stack. Undo MUST reverse the triple-level changes in the canonical graph, affecting both views simultaneously. |
| EG-19 | Selection and multi-select | MUST | Click, shift-click, and lasso selection. Selected elements MUST be visually highlighted. |
| EG-20 | Page connector management | MUST | When an entity appears on multiple pages, the editor MUST automatically generate page connectors (circled page numbers) on each page where the entity is referenced but not fully defined. |

### 5.5 Diagram Layout Persistence

#### 5.5.1 Layout Graph

Express-G diagram layouts MUST be persisted in a dedicated named graph, separate from all ontology, shape, and instance graphs. The graph IRI pattern is:

```
:graph/layout/{diagram-name}
```

This graph is governed by the same metadata conventions as all platform-managed graphs (§2.3.2): it carries `platform:ManagedGraph` type, version, status, and `platform:dependsOn` declarations.

A layout graph MUST declare a dependency on the ontology graph(s) whose resources it references:

```turtle
<https://example.org/ns/graph/layout/core-taxonomy-overview>
    a                    platform:ManagedGraph ;
    rdfs:label           "Layout: Core Taxonomy Overview" ;
    platform:version     "0.1.0" ;
    platform:status      platform:Draft ;
    platform:dependsOn   <https://example.org/ns/graph/core/taxonomy> .
```

#### 5.5.2 Express-G Diagram Model

To persist Express-G diagrams, the platform defines a small vocabulary for diagram structure and layout. This vocabulary lives in `:graph/platform/vocabulary` alongside the other platform infrastructure terms.

The model captures three things: the **diagram** as a container, the **diagram elements** that represent ontology resources on the canvas, and the **pages** that organise elements into Express-G multi-page layouts.

```turtle
@prefix expg:     <https://example.org/ns/expressg/> .
@prefix rdfs:     <http://www.w3.org/2000/01/rdf-schema#> .
@prefix rdf:      <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix xsd:      <http://www.w3.org/2001/XMLSchema#> .
@prefix platform: <https://example.org/ns/platform/> .

# ── Diagram ───────────────────────────────────────────────────

expg:Diagram
    a rdfs:Class ;
    rdfs:label "Express-G Diagram" ;
    rdfs:comment "A named Express-G diagram consisting of one or more pages.
                  Each diagram visualises a subset of one or more ontology graphs." .

expg:diagramOf
    a rdf:Property ;
    rdfs:domain expg:Diagram ;
    rdfs:range platform:ManagedGraph ;
    rdfs:label "diagram of" ;
    rdfs:comment "The ontology graph(s) this diagram visualises." .

# ── Page ──────────────────────────────────────────────────────

expg:Page
    a rdfs:Class ;
    rdfs:label "Express-G Page" ;
    rdfs:comment "A single page within a multi-page Express-G diagram." .

expg:pageOf
    a rdf:Property ;
    rdfs:domain expg:Page ;
    rdfs:range expg:Diagram ;
    rdfs:label "page of" ;
    rdfs:comment "The diagram this page belongs to." .

expg:pageNumber
    a rdf:Property ;
    rdfs:domain expg:Page ;
    rdfs:range xsd:integer ;
    rdfs:label "page number" ;
    rdfs:comment "The page number, used in page connector references." .

expg:pageLabel
    a rdf:Property ;
    rdfs:domain expg:Page ;
    rdfs:range xsd:string ;
    rdfs:label "page label" ;
    rdfs:comment "Optional human-readable page title." .

# ── Diagram Element ───────────────────────────────────────────

expg:DiagramElement
    a rdfs:Class ;
    rdfs:label "Diagram Element" ;
    rdfs:comment "A visual element on a diagram page representing one or more
                  triples from the ontology graph. An element has a position,
                  a page assignment, and a reference to the ontology resource(s)
                  it represents." .

expg:onPage
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range expg:Page ;
    rdfs:label "on page" ;
    rdfs:comment "The page on which this element appears." .

expg:represents
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range rdfs:Resource ;
    rdfs:label "represents" ;
    rdfs:comment "The ontology resource (class, property, individual) that this
                  diagram element visualises. An element MAY represent more than
                  one resource (e.g., a relationship line represents a property
                  together with its domain and range declarations)." .

# ── Position and Geometry ─────────────────────────────────────

expg:x
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range xsd:decimal ;
    rdfs:label "x" ;
    rdfs:comment "Horizontal position on the page (in diagram coordinate units)." .

expg:y
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range xsd:decimal ;
    rdfs:label "y" ;
    rdfs:comment "Vertical position on the page (in diagram coordinate units)." .

expg:width
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range xsd:decimal ;
    rdfs:label "width" ;
    rdfs:comment "Width of the element bounding box. If absent, the renderer
                  MUST compute a default from the label length." .

expg:height
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range xsd:decimal ;
    rdfs:label "height" ;
    rdfs:comment "Height of the element bounding box. If absent, the renderer
                  MUST compute a default." .

# ── Element Kind ──────────────────────────────────────────────
# The visual rendering (entity box, type box, line, page connector)
# is determined by the ontology type of the represented resource.
# These element-kind markers allow the layout graph to record
# the Express-G symbol type explicitly, supporting round-tripping
# even when the ontology graph is not loaded.

expg:elementKind
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range expg:ElementKind ;
    rdfs:label "element kind" ;
    rdfs:comment "The Express-G symbol type for this element." .

expg:ElementKind
    a rdfs:Class ;
    rdfs:label "Element Kind" ;
    rdfs:comment "Enumeration of Express-G visual symbol types." .

expg:EntityBox         a expg:ElementKind ; rdfs:label "Entity"         .
expg:SimpleTypeBox     a expg:ElementKind ; rdfs:label "Simple Type"    .
expg:DefinedTypeBox    a expg:ElementKind ; rdfs:label "Defined Type"   .
expg:EnumerationBox    a expg:ElementKind ; rdfs:label "Enumeration"    .
expg:SelectTypeBox     a expg:ElementKind ; rdfs:label "Select Type"    .
expg:AttributeLine     a expg:ElementKind ; rdfs:label "Attribute"      .
expg:SubtypeLine       a expg:ElementKind ; rdfs:label "Subtype"        .
expg:PageConnector     a expg:ElementKind ; rdfs:label "Page Connector" .
expg:SchemaReference   a expg:ElementKind ; rdfs:label "Schema Ref"     .

# ── Line Routing (for relationship lines) ─────────────────────

expg:sourceElement
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range expg:DiagramElement ;
    rdfs:label "source element" ;
    rdfs:comment "For a relationship line: the element at the source end." .

expg:targetElement
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range expg:DiagramElement ;
    rdfs:label "target element" ;
    rdfs:comment "For a relationship line: the element at the target end." .

expg:waypoints
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range xsd:string ;
    rdfs:label "waypoints" ;
    rdfs:comment "Serialised intermediate routing points for a relationship line.
                  Format: comma-separated x,y pairs (e.g., '120.5,80.0,200.0,80.0').
                  If absent, the renderer MUST compute a default route." .

# ── Page Connector Detail ─────────────────────────────────────

expg:connectsTo
    a rdf:Property ;
    rdfs:domain expg:DiagramElement ;
    rdfs:range expg:DiagramElement ;
    rdfs:label "connects to" ;
    rdfs:comment "For a page connector element: the full element on the target page
                  that this connector references." .
```

#### 5.5.3 Example: Layout Data for a Class

```turtle
@prefix expg:   <https://example.org/ns/expressg/> .
@prefix tax:    <https://example.org/ns/taxonomy/> .
@prefix rdfs:   <http://www.w3.org/2000/01/rdf-schema#> .

# In :graph/layout/core-taxonomy-overview

expg:diagram-core-overview
    a expg:Diagram ;
    rdfs:label "Core Taxonomy Overview" ;
    expg:diagramOf <https://example.org/ns/graph/core/taxonomy> .

expg:page-1
    a expg:Page ;
    expg:pageOf expg:diagram-core-overview ;
    expg:pageNumber 1 ;
    expg:pageLabel "Root and Dimensions" .

expg:elem-anything
    a expg:DiagramElement ;
    expg:onPage expg:page-1 ;
    expg:represents tax:Anything ;
    expg:elementKind expg:EntityBox ;
    expg:x 400.0 ;
    expg:y 50.0 .

expg:elem-continuant
    a expg:DiagramElement ;
    expg:onPage expg:page-1 ;
    expg:represents tax:Continuant ;
    expg:elementKind expg:EntityBox ;
    expg:x 200.0 ;
    expg:y 200.0 .

expg:elem-subclass-continuant
    a expg:DiagramElement ;
    expg:onPage expg:page-1 ;
    expg:represents tax:Continuant ;
    expg:elementKind expg:SubtypeLine ;
    expg:sourceElement expg:elem-anything ;
    expg:targetElement expg:elem-continuant .
```

### 5.6 Synchronisation

#### 5.6.1 Invariants

| # | Rule |
|---|------|
| **S-1** | The canonical in-memory RDF graph is the single source of truth. Both the Turtle view and the Express-G view MUST be derived from it. |
| **S-2** | Every edit, regardless of originating view, MUST be decomposed into a set of triple additions and removals applied to the canonical graph. |
| **S-3** | After an edit is applied to the canonical graph, both views MUST be notified and MUST update to reflect the new graph state. |
| **S-4** | Layout changes (moving an element on the canvas) MUST modify only the layout graph. They MUST NOT trigger changes in the ontology graph or the Turtle view. |
| **S-5** | Semantic changes made on the canvas (adding a class, drawing a relationship, editing a label) MUST modify the ontology graph, which MUST then be reflected in both the Turtle view and the Express-G view. |

#### 5.6.2 Synchronisation Flow

```
  Turtle View                   Canonical Graph              Express-G View
  ───────────                   ───────────────              ──────────────
       │                              │                            │
       │  (user edits text)           │                            │
       ├─── parse to triples ────────►│                            │
       │                              ├─── re-render affected ────►│
       │                              │    elements                │
       │                              │                            │
       │                              │     (user edits canvas)    │
       │                              │◄── generate triples ───────┤
       │◄── re-render affected ───────┤                            │
       │    text regions              │                            │
       │                              │                            │
       │                              │     (user moves element)   │
       │                              │    [layout graph only]     │
       │    (no change)               │◄── update layout graph ────┤
       │                              │                            │
```

### 5.7 Specialised Panels

#### 5.7.1 Class Hierarchy Browser (Left Pane)

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| CB-01 | Class tree | MUST | Display all `rdfs:Class` instances in a tree structured by `rdfs:subClassOf`. The tree MUST be rooted at `tax:Anything` (or the most general loaded class). |
| CB-02 | Selection → detail | MUST | Selecting a class MUST display its details in a detail panel: `rdfs:label`, `rdfs:comment`, superclasses, taxonomy coordinates, all properties where it is `rdfs:domain`, and all SHACL shapes targeting it. |
| CB-03 | Selection → diagram | MUST | Selecting a class MUST highlight it in the Express-G view if it appears on the current page. Double-clicking a class MUST navigate the Express-G view to the page where it is rendered. |
| CB-04 | Selection → source | MUST | Selecting a class MUST highlight or scroll to its definition in the Turtle view. |
| CB-05 | Hierarchy relation selector | MUST | By default, the tree is structured by `rdfs:subClassOf`. The user MUST be able to select an alternative parent-child relation from a dropdown (e.g., `idef0:decomposedInto`, `garm:decomposedInto`, `rea:hasParentCategory`). The tree MUST re-render using the selected relation. |
| CB-06 | Cross-graph | MUST | The browser MUST display classes from all loaded graphs, visually distinguishing which graph each class belongs to (e.g., by colour or icon). |

#### 5.7.2 Property Hierarchy Browser (Right Pane)

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| PB-01 | Property tree | MUST | Display all `rdf:Property` instances in a tree structured by `rdfs:subPropertyOf`. Properties without a super-property appear at the root level. |
| PB-02 | Selection → detail | MUST | Selecting a property MUST display its details: `rdfs:label`, `rdfs:comment`, `rdfs:domain`, `rdfs:range`, all SHACL property shapes constraining it, and a list of instances using it. |
| PB-03 | Selection → diagram | MUST | Selecting a property MUST highlight it in the Express-G view if it appears as an attribute line on the current page. |
| PB-04 | Selection → source | MUST | Selecting a property MUST highlight or scroll to its definition in the Turtle view. |
| PB-05 | Hierarchy relation selector | MUST | By default, the tree is structured by `rdfs:subPropertyOf`. The user MUST be able to select an alternative grouping (e.g., group by `rdfs:domain`, or group by named graph). |
| PB-06 | Cross-graph | MUST | Same as CB-06. |

#### 5.7.3 Validation Panel

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| VP-01 | SHACL validation results | MUST | Display all validation results from SHACL validation of the loaded graphs against active shapes. |
| VP-02 | Severity levels | MUST | Results MUST be categorised by SHACL severity: Violation (`sh:Violation`), Warning (`sh:Warning`), Info (`sh:Info`). |
| VP-03 | Taxonomy-specific results | MUST | Validation results from taxonomy structural shapes (§3.4) MUST be included and identifiable (e.g., prefixed with "T-" for taxonomy). |
| VP-04 | Click-to-navigate | MUST | Clicking a validation result MUST navigate to the offending resource in both the Turtle view (scroll to triple) and the Express-G view (highlight element). |
| VP-05 | Validation trigger | MUST | Validation MUST run automatically on every graph change (debounced). The user MUST also be able to trigger a full validation manually. |
| VP-06 | Result count summary | SHOULD | Display a count of violations, warnings, and informational messages, visible even when the panel is collapsed. |

#### 5.7.4 Dimension Browser

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| DB-01 | Multi-tree display | SHOULD | Display the taxonomy dimensions as parallel trees (one tree per dimension), as defined in §3.3. |
| DB-02 | Colour coding | SHOULD | Each dimension SHOULD be assigned a distinct colour, consistent across all views and panels. A hierarchy tree that displays all classes in one tree SHOULD still bundle SHACL `sh:xone` dimension siblings together and use one colour per dimension. |
| DB-03 | Cross-highlighting | SHOULD | Selecting a taxonomy class in the dimension browser SHOULD highlight all domain classes that have that class as a superclass (i.e., all classes classified in that category). |

#### 5.7.5 Classification Matrix

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| CM-01 | Matrix view | MAY | Display domain classes as rows and taxonomy dimensions as columns. Each cell shows which taxonomy class the domain class inherits from in that dimension. |
| CM-02 | Gap indicators | MAY | Cells where a domain class has no superclass in a given dimension MUST be visually flagged. |

### 5.8 Workspace Layout

The editor workspace MUST arrange its components in a single integrated window, comparable in layout to [TopBraid Composer Maestro Edition](https://www.topquadrant.com/products/topbraid-composer/):

```
┌─────────────────────────────────────────────────────────────────────┐
│  Menu Bar · Tool Bar · Graph Tabs                                   │
├───────────┬──────────────────────────────────────┬──────────────────┤
│           │                                      │                  │
│  Class    │    Main Editor Area                   │  Property       │
│  Hierarchy│    ┌──────────────────────────────┐   │  Hierarchy      │
│  Browser  │    │  Turtle Source View           │   │  Browser        │
│           │    │  ─── or ───                   │   │                 │
│  (§5.7.1) │    │  Express-G Graphical View     │   │  (§5.7.2)      │
│           │    │  ─── or ───                   │   │                 │
│           │    │  Split View (both)             │   │                 │
│           │    └──────────────────────────────┘   │                  │
│           │                                      │                  │
├───────────┴──────────────────────────────────────┴──────────────────┤
│  Bottom Panel: Validation (§5.7.3) · SPARQL Scratchpad (TE-15)     │
│                Dimension Browser (§5.7.4) · Classification Matrix   │
│                (§5.7.5) — selectable via tabs                       │
└─────────────────────────────────────────────────────────────────────┘
```

| ID | Requirement | Level | Description |
|----|-------------|-------|-------------|
| WS-01 | Left pane | MUST | Class hierarchy browser (§5.7.1), resizable. |
| WS-02 | Right pane | MUST | Property hierarchy browser (§5.7.2), resizable. |
| WS-03 | Centre pane | MUST | Main editing area showing Turtle view, Express-G view, or both in a split layout. The user MUST be able to switch between these arrangements. |
| WS-04 | Bottom panel | MUST | Tabbed panel area for Validation, SPARQL Scratchpad, and (if implemented) Dimension Browser and Classification Matrix. |
| WS-05 | Panel visibility | MUST | All panels MUST be individually collapsible and restorable. |

---
