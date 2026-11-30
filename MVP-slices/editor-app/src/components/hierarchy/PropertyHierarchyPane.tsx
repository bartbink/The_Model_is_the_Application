import { useMemo, useState } from 'react';
import { Copy, FilePlus2, GitBranchPlus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import * as N3 from 'n3';
import { useEditorStore } from '../../core/state/useEditorStore';
import { RDF, RDFS, RDFS_SEED_PARENT_BY_PROPERTY, RDFS_SEED_PROPERTIES } from '../../core/rdf/constants';
import { compactIri } from '../../core/rdf/semanticQueries';

interface PropertyNode {
  iri: string;
  label: string;
  children: PropertyNode[];
}

function getPropertyLabel(
  iri: string,
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  prefixes: Record<string, string>,
): string {
  if (iri === RDF.Property) {
    return 'rdf:Property';
  }

  const displayLabel = graphEngine.getDisplayLabel(iri);
  const compactedIri = compactIri(iri, prefixes);

  return displayLabel === iri ? compactedIri : displayLabel;
}

function addChild(parentToChildren: Map<string, Set<string>>, parentIri: string, childIri: string) {
  if (parentIri === childIri) {
    return;
  }

  if (!parentToChildren.has(parentIri)) {
    parentToChildren.set(parentIri, new Set());
  }

  parentToChildren.get(parentIri)!.add(childIri);
}

function buildPropertyHierarchy(
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  prefixes: Record<string, string>,
): PropertyNode {
  const store = graphEngine.getStore();
  const propertyIris = new Set<string>([RDF.Property, ...RDFS_SEED_PROPERTIES]);
  const parentByProperty = new Map<string, Set<string>>();

  Object.entries(RDFS_SEED_PARENT_BY_PROPERTY).forEach(([propertyIri, parentIri]) => {
    propertyIris.add(propertyIri);
    propertyIris.add(parentIri);
    parentByProperty.set(propertyIri, new Set([parentIri]));
  });

  store.getQuads(null, RDF.type, N3.DataFactory.namedNode(RDF.Property), null)
    .forEach((quad) => {
      if (quad.subject.termType === 'NamedNode') {
        propertyIris.add(quad.subject.value);
      }
    });

  store.getQuads(null, RDFS.subPropertyOf, null, null)
    .forEach((quad) => {
      if (quad.subject.termType !== 'NamedNode' || quad.object.termType !== 'NamedNode') {
        return;
      }

      propertyIris.add(quad.subject.value);
      propertyIris.add(quad.object.value);

      if (!parentByProperty.has(quad.subject.value)) {
        parentByProperty.set(quad.subject.value, new Set());
      }

      parentByProperty.get(quad.subject.value)!.add(quad.object.value);
    });

  const parentToChildren = new Map<string, Set<string>>();
  propertyIris.forEach((propertyIri) => {
    if (propertyIri === RDF.Property) {
      return;
    }

    const parents = parentByProperty.get(propertyIri);
    if (!parents || parents.size === 0) {
      addChild(parentToChildren, RDF.Property, propertyIri);
      return;
    }

    parents.forEach((parentIri) => addChild(parentToChildren, parentIri, propertyIri));
  });

  const buildNode = (iri: string, visited = new Set<string>()): PropertyNode => {
    const childIris = Array.from(parentToChildren.get(iri) || [])
      .filter((childIri) => !visited.has(childIri))
      .sort((left, right) => (
        getPropertyLabel(left, graphEngine, prefixes)
          .localeCompare(getPropertyLabel(right, graphEngine, prefixes))
      ));

    return {
      iri,
      label: getPropertyLabel(iri, graphEngine, prefixes),
      children: childIris.map((childIri) => buildNode(childIri, new Set([...visited, iri]))),
    };
  };

  return buildNode(RDF.Property);
}

function TreeNode({
  node,
  depth,
  selectedIri,
  onSelect,
}: {
  node: PropertyNode;
  depth: number;
  selectedIri: string | null;
  onSelect: (iri: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedIri === node.iri;

  return (
    <div>
      <button
        className={`hierarchy-row ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        title={node.iri}
        onClick={() => onSelect(node.iri)}
      >
        <span
          className="hierarchy-toggle"
          onClick={(event) => {
            event.stopPropagation();
            if (hasChildren) {
              setExpanded((current) => !current);
            }
          }}
        >
          {hasChildren ? (
            expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : (
            <span className="hierarchy-spacer" />
          )}
        </span>
        <span className="hierarchy-property-dot" aria-hidden="true" />
        <span className="hierarchy-label">{node.label}</span>
      </button>

      {expanded && node.children.map((child) => (
        <TreeNode
          key={child.iri}
          node={child}
          depth={depth + 1}
          selectedIri={selectedIri}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export function PropertyHierarchyPane() {
  const graphEngine = useEditorStore((state) => state.graphEngine);
  const graphVersion = useEditorStore((state) => state.graphVersion);
  const prefixes = useEditorStore((state) => state.context.prefixes);
  const selection = useEditorStore((state) => state.selection);
  const selectProperty = useEditorStore((state) => state.selectProperty);
  const createProperty = useEditorStore((state) => state.createProperty);
  const cloneProperty = useEditorStore((state) => state.cloneProperty);
  const deleteProperty = useEditorStore((state) => state.deleteProperty);

  const root = useMemo(
    () => {
      void graphVersion;
      return buildPropertyHierarchy(graphEngine, prefixes);
    },
    [graphEngine, graphVersion, prefixes],
  );
  const selectedIri = selection.type === 'property' ? selection.iri : null;
  const selectedPropertyIsProtected = selectedIri === RDF.Property || RDFS_SEED_PROPERTIES.includes(selectedIri || '');
  const canActOnSelectedProperty = Boolean(selectedIri && !selectedPropertyIsProtected);

  const handleDeleteProperty = () => {
    if (!selectedIri || selectedPropertyIsProtected) {
      return;
    }

    const childIris = graphEngine.getPropertyChildren(selectedIri);
    if (childIris.length === 0) {
      if (window.confirm('Delete this property?')) {
        deleteProperty(selectedIri, 'move-up');
      }
      return;
    }

    const choice = window.prompt(
      `This property has ${childIris.length} subproperty/subproperties.\n\nType "move" to move subproperties up.\nType "delete" to delete the full subtree.`,
      'move',
    );

    if (choice === 'move') {
      deleteProperty(selectedIri, 'move-up');
    }

    if (choice === 'delete') {
      deleteProperty(selectedIri, 'delete-tree');
    }
  };

  return (
    <div className="hierarchy-tree">
      <div className="hierarchy-actions">
        <button
          className="hierarchy-action-button"
          title="New property"
          onClick={() => createProperty()}
        >
          <FilePlus2 size={15} />
        </button>
        <button
          className="hierarchy-action-button"
          title="New subproperty"
          disabled={!selectedIri}
          onClick={() => createProperty(selectedIri || RDF.Property)}
        >
          <GitBranchPlus size={15} />
        </button>
        <button
          className="hierarchy-action-button"
          title="Clone property"
          disabled={!canActOnSelectedProperty}
          onClick={() => selectedIri && cloneProperty(selectedIri)}
        >
          <Copy size={15} />
        </button>
        <button
          className="hierarchy-action-button"
          title="Delete property"
          disabled={!canActOnSelectedProperty}
          onClick={handleDeleteProperty}
        >
          <Trash2 size={15} />
        </button>
      </div>
      <TreeNode
        node={root}
        depth={0}
        selectedIri={selectedIri}
        onSelect={selectProperty}
      />
    </div>
  );
}
