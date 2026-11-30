import { create } from 'zustand';
import {
  FormPresentationGraph,
  type ResourceFieldVisibilityKey,
  type ResourceFieldVisibilityState,
  type ResourceFormGroupKey,
} from '../form/FormPresentationGraph';
import { GraphEngine } from '../graph/GraphEngine';
import type { LiteralValue } from '../graph/GraphEngine';
import { LayoutEngine, type NodePosition } from '../layout/LayoutEngine';
import {
  DEFAULT_LICENSE_URL,
  DEFAULT_RESPECTER_CONFIG,
  DEFAULT_RESPECTER_DOCUMENTATION,
  type RespecterConfigState,
  type RespecterDocumentationState,
} from '../documentation/respecter';
import { DCT, OWL, RDF, RDFS, SCHEMA, SH, VANN, XSD } from '../rdf/constants';
import { getLocalName } from '../rdf/semanticQueries';

const LAYOUT_STORAGE_KEY = 'editor-layout-v3';
const WORD_WRAP_STORAGE_KEY = 'editor-turtle-word-wrap';
const FORM_PRESENTATION_STORAGE_KEY = 'editor-form-presentation-v1';

export type IriStrategy = 'name' | 'guid';

export interface GraphContextState {
  baseIRI: string;
  prefixes: Record<string, string>;
  metadata: {
    graphIRI: string;
    label: string;
    version: string;
    status: string;
  };
  documentation: RespecterDocumentationState;
  respecter: RespecterConfigState;
  iriStrategy: IriStrategy;
}

export type EditorSelection =
  | { type: 'graph' }
  | { type: 'class'; iri: string }
  | { type: 'property'; iri: string };

interface EditorState {
  // Canonical graph
  graphEngine: GraphEngine;
  graphVersion: number;
  
  // Layout persistence
  layoutEngine: LayoutEngine;
  
  // Graph Context
  context: GraphContextState;

  // Derived serialization (for Turtle editor to display)
  turtleCode: string;

  // Error state for parsing
  syntaxError: string | null;

  // Current navigation scope
  selection: EditorSelection;

  // Editor preferences
  turtleWordWrap: boolean;

  // Form presentation persistence
  formPresentationGraph: FormPresentationGraph;
  formPresentationVersion: number;

  // Actions
  selectGraph: () => void;
  selectClass: (iri: string) => void;
  selectProperty: (iri: string) => void;
  setTurtleWordWrap: (enabled: boolean) => void;
  updateContext: (newContext: Partial<GraphContextState>) => void;
  updateTurtleCode: (newCode: string) => void;
  createClass: (parentIri?: string) => void;
  cloneClass: (sourceIri: string) => void;
  deleteClass: (classIri: string, mode: 'move-up' | 'delete-tree') => void;
  createProperty: (parentIri?: string) => void;
  cloneProperty: (sourceIri: string) => void;
  deleteProperty: (propertyIri: string, mode: 'move-up' | 'delete-tree') => void;
  renameClassIri: (oldIri: string, newIri: string) => boolean;
  renamePropertyIri: (oldIri: string, newIri: string) => boolean;
  updateClassLiteral: (classIri: string, predicateIri: string, value: string, language?: string) => void;
  updateClassLiterals: (classIri: string, predicateIri: string, values: LiteralValue[]) => void;
  updateClassParent: (classIri: string, parentIri: string) => void;
  updateClassParents: (classIri: string, parentIris: string[]) => void;
  updatePropertyLiterals: (propertyIri: string, predicateIri: string, values: LiteralValue[]) => void;
  updatePropertyReferences: (propertyIri: string, predicateIri: string, objectIris: string[]) => void;
  updatePropertyParents: (propertyIri: string, parentIris: string[]) => void;
  // Generic resource actions (Phase 2 — resource-form foundation)
  renameResourceIri: (oldIri: string, newIri: string) => boolean;
  updateResourceLiteralValues: (subjectIri: string, predicateIri: string, values: LiteralValue[]) => void;
  updateResourceNamedNodeValues: (subjectIri: string, predicateIri: string, objectIris: string[]) => void;
  setResourceFieldVisibility: (
    key: ResourceFieldVisibilityKey,
    state: ResourceFieldVisibilityState,
  ) => void;
  setResourceFormGroupCollapsed: (
    key: ResourceFormGroupKey,
    collapsed: boolean,
  ) => void;
  updateResourceFieldOrder: (updates: { propertyShapeId: string; order: number }[]) => void;
  reSerializeGraph: () => void;
  updateNodePosition: (iri: string, position: NodePosition) => void;
  clearLayout: () => void;
}

const defaultContext: GraphContextState = {
  baseIRI: 'https://example.org/ns/instance/',
  prefixes: {
    rdfs: RDFS.namespace,
    rdf: RDF.namespace,
    xsd: XSD.namespace,
    sh: SH.namespace,
    dct: DCT.namespace,
    vann: VANN.namespace,
    owl: OWL.namespace,
    schema: SCHEMA.namespace,
  },
  metadata: {
    graphIRI: '',
    label: '',
    version: '0.1.0',
    status: 'Draft'
  },
  documentation: DEFAULT_RESPECTER_DOCUMENTATION,
  respecter: DEFAULT_RESPECTER_CONFIG,
  iriStrategy: 'name',
};

const defaultTurtle = `@prefix rdfs: <${RDFS.namespace}> .

<https://example.org/ns/instance/ExampleClass> a rdfs:Class ;
  rdfs:label "Example Class" .
`;

function normalizePreferredNamespacePrefix(context: GraphContextState): GraphContextState {
  const namespaceUri = context.documentation.preferredNamespaceUri.trim();
  if (!namespaceUri) {
    return context;
  }

  const preferredPrefix = context.documentation.preferredNamespacePrefix.trim() || 'ex';
  const cleanedPrefixes = Object.fromEntries(
    Object.entries(context.prefixes).filter(([, uri]) => uri !== namespaceUri),
  );

  return {
    ...context,
    prefixes: {
      ...cleanedPrefixes,
      [preferredPrefix]: namespaceUri,
    },
  };
}

function mergeContext(savedContext: Partial<GraphContextState>): GraphContextState {
  const documentation = {
    ...DEFAULT_RESPECTER_DOCUMENTATION,
    ...(savedContext.documentation || {}),
  };

  return normalizePreferredNamespacePrefix({
    ...defaultContext,
    ...savedContext,
    prefixes: {
      ...defaultContext.prefixes,
      ...(savedContext.prefixes || {}),
    },
    metadata: {
      ...defaultContext.metadata,
      ...(savedContext.metadata || {}),
    },
    documentation: {
      ...documentation,
      licenseIri: documentation.licenseIri || DEFAULT_LICENSE_URL,
    },
    respecter: {
      ...DEFAULT_RESPECTER_CONFIG,
      ...(savedContext.respecter || {}),
    },
  });
}

function normalizeBaseIri(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return '';
  }

  if (trimmedValue.endsWith('#')) {
    return `${trimmedValue.slice(0, -1)}/`;
  }

  return trimmedValue.endsWith('/') ? trimmedValue : `${trimmedValue}/`;
}

function slugifyGraphName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getGeneratedNamespaceUri(context: GraphContextState): string {
  const normalizedBaseIri = normalizeBaseIri(context.baseIRI);
  const graphSlug = slugifyGraphName(context.metadata.label);

  if (!normalizedBaseIri || !graphSlug) {
    return '';
  }

  return `${normalizedBaseIri}${graphSlug}${context.respecter.ontologySeparator || '#'}`;
}

function getPreferredNamespace(context: GraphContextState): string {
  const preferredPrefix = context.documentation.preferredNamespacePrefix.trim() || 'ex';
  return (
    context.prefixes[preferredPrefix] ||
    context.documentation.preferredNamespaceUri ||
    context.baseIRI
  );
}

function buildClassIri(context: GraphContextState, localName: string): string {
  return `${getPreferredNamespace(context)}${localName}`;
}

function buildPropertyIri(context: GraphContextState, localName: string): string {
  return `${getPreferredNamespace(context)}${localName}`;
}

function makeUniqueLocalName(
  graphEngine: GraphEngine,
  context: GraphContextState,
  baseName: string,
  buildIri: (context: GraphContextState, localName: string) => string,
  guidPrefix: string,
): string {
  if (context.iriStrategy === 'guid') {
    return `${guidPrefix}-${crypto.randomUUID()}`;
  }

  let index = 1;
  let localName = `${baseName}${index}`;
  while (graphEngine.resourceExists(buildIri(context, localName))) {
    index += 1;
    localName = `${baseName}${index}`;
  }

  return localName;
}

function makeUniqueClassLocalName(
  graphEngine: GraphEngine,
  context: GraphContextState,
  baseName: string,
): string {
  return makeUniqueLocalName(graphEngine, context, baseName, buildClassIri, 'class');
}

function makeUniquePropertyLocalName(
  graphEngine: GraphEngine,
  context: GraphContextState,
  baseName: string,
): string {
  return makeUniqueLocalName(graphEngine, context, baseName, buildPropertyIri, 'property');
}

function serializeAndPersist(
  graphEngine: GraphEngine,
  context: GraphContextState,
): string {
  const code = graphEngine.serializeTurtle(context.baseIRI, context.prefixes);
  localStorage.setItem('editor-turtleCode', code);
  return code;
}

function persistFormPresentationGraph(formPresentationGraph: FormPresentationGraph): void {
  localStorage.setItem(
    FORM_PRESENTATION_STORAGE_KEY,
    JSON.stringify(formPresentationGraph.export()),
  );
}

export const useEditorStore = create<EditorState>((set, get) => {
  const initialEngine = new GraphEngine();
  const initialLayout = new LayoutEngine();
  let initialFormPresentationGraph = new FormPresentationGraph();
  
  // Try to restore from localStorage
  const savedTurtle = localStorage.getItem('editor-turtleCode');
  const savedContext = localStorage.getItem('editor-context');
  const savedLayout = localStorage.getItem(LAYOUT_STORAGE_KEY);
  const savedWordWrap = localStorage.getItem(WORD_WRAP_STORAGE_KEY);
  const savedFormPresentation = localStorage.getItem(FORM_PRESENTATION_STORAGE_KEY);

  let initialContext = { ...defaultContext };
  if (savedContext) {
    try { initialContext = mergeContext(JSON.parse(savedContext)); } catch { /* ignore */ }
  }

  if (savedLayout) {
    try { initialLayout.import(JSON.parse(savedLayout)); } catch { /* ignore */ }
  }

  if (savedFormPresentation) {
    try {
      initialFormPresentationGraph = FormPresentationGraph.fromSnapshot(JSON.parse(savedFormPresentation));
    } catch { /* ignore */ }
  }

  const initialTurtleText = savedTurtle || defaultTurtle;
  
  // Seed initial graph
  initialEngine
    .loadTurtle(initialTurtleText)
    .then(() => {
      const generatedNamespaceUri = getGeneratedNamespaceUri(initialContext);
      const preferredNamespaceUri = initialContext.documentation.preferredNamespaceUri.trim();
      const renamedIris = generatedNamespaceUri && preferredNamespaceUri !== generatedNamespaceUri
        ? initialEngine.renameNamespace(generatedNamespaceUri, preferredNamespaceUri)
        : new Map<string, string>();

      if (renamedIris.size > 0) {
        initialLayout.renamePositions(renamedIris);
        localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(initialLayout.export()));
      }

      initialEngine.syncRespecterOntologyMetadata(
        '',
        initialContext.metadata.graphIRI,
        initialContext.metadata.version,
        initialContext.metadata.status,
        initialContext.documentation,
      );

      if (initialContext.metadata.graphIRI) {
        const serialized = initialEngine.serializeTurtle(initialContext.baseIRI, initialContext.prefixes);
        localStorage.setItem('editor-turtleCode', serialized);
        set({ turtleCode: serialized, graphVersion: 1 });
      }
    })
    .catch((err) => {
      const errorMsg = err instanceof Error ? err.message : String(err);
      set({ syntaxError: errorMsg });
    });

  return {
    graphEngine: initialEngine,
    graphVersion: 0,
    layoutEngine: initialLayout,
    context: initialContext,
    turtleCode: initialTurtleText,
    syntaxError: null,
    selection: { type: 'graph' },
    turtleWordWrap: savedWordWrap === 'true',
    formPresentationGraph: initialFormPresentationGraph,
    formPresentationVersion: 0,

    selectGraph: () => set({ selection: { type: 'graph' } }),

    selectClass: (iri: string) => set({ selection: { type: 'class', iri } }),

    selectProperty: (iri: string) => set({ selection: { type: 'property', iri } }),

    setTurtleWordWrap: (enabled: boolean) => {
      localStorage.setItem(WORD_WRAP_STORAGE_KEY, String(enabled));
      set({ turtleWordWrap: enabled });
    },

    updateContext: (newContext) => {
      set((state) => {
        const previousGraphIri = state.context.metadata.graphIRI;
        const previousNamespaceUri = state.context.documentation.preferredNamespaceUri.trim();
        const previousGeneratedNamespaceUri = getGeneratedNamespaceUri(state.context);
        const mergedContext: GraphContextState = normalizePreferredNamespacePrefix({
          ...state.context,
          ...newContext,
          metadata: {
            ...state.context.metadata,
            ...(newContext.metadata || {}),
          },
          documentation: {
            ...state.context.documentation,
            ...(newContext.documentation || {}),
          },
          respecter: {
            ...state.context.respecter,
            ...(newContext.respecter || {}),
          },
          prefixes: newContext.prefixes || state.context.prefixes,
        });
        const nextNamespaceUri = mergedContext.documentation.preferredNamespaceUri.trim();
        const renamedIris = state.graphEngine.renameNamespace(previousNamespaceUri, nextNamespaceUri);
        const generatedNamespaceRenames = previousGeneratedNamespaceUri !== nextNamespaceUri
          ? state.graphEngine.renameNamespace(previousGeneratedNamespaceUri, nextNamespaceUri)
          : new Map<string, string>();
        generatedNamespaceRenames.forEach((newIri, oldIri) => {
          renamedIris.set(oldIri, newIri);
        });
        let nextLayoutEngine = state.layoutEngine;
        let nextSelection = state.selection;

        if (renamedIris.size > 0) {
          nextLayoutEngine = new LayoutEngine();
          nextLayoutEngine.import(state.layoutEngine.export());
          nextLayoutEngine.renamePositions(renamedIris);
          localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(nextLayoutEngine.export()));

          if (state.selection.type === 'class' && renamedIris.has(state.selection.iri)) {
            nextSelection = { type: 'class', iri: renamedIris.get(state.selection.iri)! };
          }

          if (state.selection.type === 'property' && renamedIris.has(state.selection.iri)) {
            nextSelection = { type: 'property', iri: renamedIris.get(state.selection.iri)! };
          }
        }

        state.graphEngine.syncRespecterOntologyMetadata(
          previousGraphIri,
          mergedContext.metadata.graphIRI,
          mergedContext.metadata.version,
          mergedContext.metadata.status,
          mergedContext.documentation,
        );
        localStorage.setItem('editor-context', JSON.stringify(mergedContext));
        
        // Changing context updates the serialized view
        const newTurtle = state.graphEngine.serializeTurtle(mergedContext.baseIRI, mergedContext.prefixes);
        localStorage.setItem('editor-turtleCode', newTurtle);
        return {
          context: mergedContext,
          turtleCode: newTurtle,
          graphVersion: state.graphVersion + 1,
          layoutEngine: nextLayoutEngine,
          selection: nextSelection,
        };
      });
    },

    updateTurtleCode: async (newCode) => {
      // 1. Immediately sync the text state to avoid cursor jumping
      localStorage.setItem('editor-turtleCode', newCode);
      set({ turtleCode: newCode });

      // 2. Try parsing to update the graph and surface errors
      const state = get();
      try {
        await state.graphEngine.loadTurtle(newCode);
        set({ syntaxError: null, graphVersion: state.graphVersion + 1 });
      } catch (err: unknown) {
        if (err instanceof Error) {
          set({ syntaxError: err.message });
        } else {
          set({ syntaxError: String(err) });
        }
      }
    },

    createClass: (parentIri = RDFS.Class) => {
      set((state) => {
        const localName = makeUniqueClassLocalName(state.graphEngine, state.context, 'Class');
        const classIri = buildClassIri(state.context, localName);

        state.graphEngine.addClass({
          iri: classIri,
          parentIri,
          label: localName,
          comment: `A description of ${localName}`,
          definedByIri: state.context.documentation.preferredNamespaceUri || undefined,
          memberOfIri: state.context.metadata.graphIRI || undefined,
        });

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
          selection: { type: 'class', iri: classIri },
        };
      });
    },

    cloneClass: (sourceIri: string) => {
      set((state) => {
        const sourceLabel = state.graphEngine.getDisplayLabel(sourceIri);
        const baseLocalName = getLocalName(sourceIri).replace(/\d+$/, '') || sourceLabel || 'Class';
        const localName = makeUniqueClassLocalName(state.graphEngine, state.context, baseLocalName);
        const classIri = buildClassIri(state.context, localName);

        state.graphEngine.cloneClass(sourceIri, classIri, localName);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
          selection: { type: 'class', iri: classIri },
        };
      });
    },

    deleteClass: (classIri: string, mode: 'move-up' | 'delete-tree') => {
      set((state) => {
        state.graphEngine.deleteClass(classIri, mode);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
          selection: { type: 'graph' },
        };
      });
    },

    createProperty: (parentIri?: string) => {
      set((state) => {
        const localName = makeUniquePropertyLocalName(state.graphEngine, state.context, 'Property');
        const propertyIri = buildPropertyIri(state.context, localName);

        state.graphEngine.addProperty({
          iri: propertyIri,
          parentIri: parentIri && parentIri !== RDF.Property ? parentIri : undefined,
          label: localName,
          comment: `A description of ${localName}`,
          definedByIri: state.context.documentation.preferredNamespaceUri || undefined,
          memberOfIri: state.context.metadata.graphIRI || undefined,
        });

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
          selection: { type: 'property', iri: propertyIri },
        };
      });
    },

    cloneProperty: (sourceIri: string) => {
      set((state) => {
        const sourceLabel = state.graphEngine.getDisplayLabel(sourceIri);
        const baseLocalName = getLocalName(sourceIri).replace(/\d+$/, '') || sourceLabel || 'Property';
        const localName = makeUniquePropertyLocalName(state.graphEngine, state.context, baseLocalName);
        const propertyIri = buildPropertyIri(state.context, localName);

        state.graphEngine.cloneProperty(sourceIri, propertyIri, localName);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
          selection: { type: 'property', iri: propertyIri },
        };
      });
    },

    deleteProperty: (propertyIri: string, mode: 'move-up' | 'delete-tree') => {
      set((state) => {
        state.graphEngine.deleteProperty(propertyIri, mode);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
          selection: { type: 'graph' },
        };
      });
    },

    renameClassIri: (oldIri: string, newIri: string) => {
      if (oldIri === newIri) {
        return true;
      }

      const state = get();
      if (state.graphEngine.resourceExists(newIri)) {
        return false;
      }

      state.graphEngine.renameResource(oldIri, newIri);
      const newLayout = new LayoutEngine();
      newLayout.import(state.layoutEngine.export());
      newLayout.renamePosition(oldIri, newIri);
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayout.export()));

      set({
        turtleCode: serializeAndPersist(state.graphEngine, state.context),
        graphVersion: state.graphVersion + 1,
        layoutEngine: newLayout,
        selection: { type: 'class', iri: newIri },
      });

      return true;
    },

    renamePropertyIri: (oldIri: string, newIri: string) => {
      if (oldIri === newIri) {
        return true;
      }

      const state = get();
      if (state.graphEngine.resourceExists(newIri)) {
        return false;
      }

      state.graphEngine.renameResource(oldIri, newIri);

      set({
        turtleCode: serializeAndPersist(state.graphEngine, state.context),
        graphVersion: state.graphVersion + 1,
        selection: { type: 'property', iri: newIri },
      });

      return true;
    },

    updateClassLiteral: (classIri: string, predicateIri: string, value: string, language = '') => {
      set((state) => {
        state.graphEngine.setLiteralValue(classIri, predicateIri, value, language);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updateClassLiterals: (classIri: string, predicateIri: string, values: LiteralValue[]) => {
      set((state) => {
        state.graphEngine.setLiteralValues(classIri, predicateIri, values);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updateClassParent: (classIri: string, parentIri: string) => {
      set((state) => {
        state.graphEngine.setClassParent(classIri, parentIri);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updateClassParents: (classIri: string, parentIris: string[]) => {
      set((state) => {
        state.graphEngine.setClassParents(classIri, parentIris);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updatePropertyLiterals: (propertyIri: string, predicateIri: string, values: LiteralValue[]) => {
      set((state) => {
        state.graphEngine.setLiteralValues(propertyIri, predicateIri, values);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updatePropertyReferences: (propertyIri: string, predicateIri: string, objectIris: string[]) => {
      set((state) => {
        state.graphEngine.setNamedNodeValues(propertyIri, predicateIri, objectIris);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updatePropertyParents: (propertyIri: string, parentIris: string[]) => {
      set((state) => {
        state.graphEngine.setPropertyParents(
          propertyIri,
          parentIris.filter((parentIri) => parentIri !== RDF.Property),
        );

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    reSerializeGraph: () => {
      set((state) => {
        const code = state.graphEngine.serializeTurtle(state.context.baseIRI, state.context.prefixes);
        localStorage.setItem('editor-turtleCode', code);
        return { turtleCode: code, syntaxError: null };
      });
    },

    updateNodePosition: (iri: string, position: NodePosition) => {
      set((state) => {
        // Clone layout engine for immutability/reactivity
        const newLayout = new LayoutEngine();
        newLayout.import(state.layoutEngine.export());
        newLayout.setPosition(iri, position);
        localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayout.export()));
        return { layoutEngine: newLayout };
      });
    },

    clearLayout: () => {
      set((state) => {
        const newLayout = new LayoutEngine();
        localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayout.export()));
        return { layoutEngine: newLayout, graphVersion: state.graphVersion + 1 };
      });
    },

    // Generic resource actions (Phase 2)
    renameResourceIri: (oldIri: string, newIri: string) => {
      if (oldIri === newIri) {
        return true;
      }

      const state = get();
      if (state.graphEngine.resourceExists(newIri)) {
        return false;
      }

      state.graphEngine.renameResource(oldIri, newIri);
      const newLayout = new LayoutEngine();
      newLayout.import(state.layoutEngine.export());
      newLayout.renamePosition(oldIri, newIri);
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(newLayout.export()));
      const nextFormPresentationGraph = state.formPresentationGraph.clone();
      nextFormPresentationGraph.renameResource(oldIri, newIri);
      persistFormPresentationGraph(nextFormPresentationGraph);

      const nextSelection = state.selection.type !== 'graph' && 'iri' in state.selection && state.selection.iri === oldIri
        ? { ...state.selection, iri: newIri }
        : state.selection;

      set({
        turtleCode: serializeAndPersist(state.graphEngine, state.context),
        graphVersion: state.graphVersion + 1,
        layoutEngine: newLayout,
        selection: nextSelection as EditorSelection,
        formPresentationGraph: nextFormPresentationGraph,
        formPresentationVersion: state.formPresentationVersion + 1,
      });

      return true;
    },

    updateResourceLiteralValues: (subjectIri: string, predicateIri: string, values: LiteralValue[]) => {
      set((state) => {
        state.graphEngine.setLiteralValues(subjectIri, predicateIri, values);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    updateResourceNamedNodeValues: (subjectIri: string, predicateIri: string, objectIris: string[]) => {
      set((state) => {
        state.graphEngine.setNamedNodeValues(subjectIri, predicateIri, objectIris);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },

    setResourceFieldVisibility: (key, visibilityState) => {
      set((state) => {
        const nextFormPresentationGraph = state.formPresentationGraph.clone();
        nextFormPresentationGraph.setFieldVisibility(key, visibilityState);
        persistFormPresentationGraph(nextFormPresentationGraph);

        return {
          formPresentationGraph: nextFormPresentationGraph,
          formPresentationVersion: state.formPresentationVersion + 1,
        };
      });
    },

    setResourceFormGroupCollapsed: (key, collapsed) => {
      set((state) => {
        const nextFormPresentationGraph = state.formPresentationGraph.clone();
        nextFormPresentationGraph.setGroupCollapsed(key, collapsed);
        persistFormPresentationGraph(nextFormPresentationGraph);

        return {
          formPresentationGraph: nextFormPresentationGraph,
          formPresentationVersion: state.formPresentationVersion + 1,
        };
      });
    },

    updateResourceFieldOrder: (updates) => {
      set((state) => {
        state.graphEngine.setShaclPropertyShapeOrders(updates);

        return {
          turtleCode: serializeAndPersist(state.graphEngine, state.context),
          graphVersion: state.graphVersion + 1,
        };
      });
    },
  };
});
