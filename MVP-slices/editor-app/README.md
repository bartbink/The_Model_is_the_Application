# Ontology Editor MVP App

React/Vite prototype for the Ontology Editor vertical slice.

## Current Baseline

The app contains:

- IDE-style workspace shell
- Form, Turtle, and Express-G tabs
- Graph selection shows the Graph Context form
- Class selection shows the Class form
- Monaco Turtle editor
- N3-backed canonical in-memory RDF graph
- Zustand editor state
- Class Hierarchy pane from `rdfs:subClassOf`
- SHACL `sh:xone` dimensions bundled and color-coded in the hierarchy
- React Flow Express-G canvas
- dimension-aware `rdfs:subClassOf` fork routing
- `1` distinctness mark on multi-class distinct subclass forks
- compact prefixed property labels on Express-G lollipop lines
- distributed subclass lollipop handles on class left edges
- localStorage persistence for Turtle text, graph context, and layout
- Graph Context IRI strategy setting
- Class Hierarchy actions for new class, new subclass, clone class, and delete class

## Commands

```bash
npm run dev
npm run build
npm run lint
```

There is no test script yet.

## Important Files

- `src/core/graph/GraphEngine.ts`
- `src/core/state/useEditorStore.ts`
- `src/components/context/GraphContextEditor.tsx`
- `src/components/hierarchy/ClassHierarchyPane.tsx`
- `src/components/expressg/ExpressGCanvas.tsx`
- `src/components/expressg/nodes/ClassNode.tsx`
- `src/components/expressg/edges/SubclassEdge.tsx`

## Next Focus

Next session should finish and verify the Express-G `Inherited` toggle. Also create or load a Turtle file with more SHACL `sh:xone` dimensions and deeper subclass chains so the Express-G tab can be checked properly.
