import { useMemo, useState } from 'react';
import { Copy, FilePlus2, GitBranchPlus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import * as N3 from 'n3';
import { useEditorStore } from '../../core/state/useEditorStore';
import { RDFS } from '../../core/rdf/constants';
import { getShaclXoneDimensions, type ShaclXoneDimension } from '../../core/rdf/semanticQueries';

const DIMENSION_COLORS = [
  '#9CCBFF',
  '#B7E4C7',
  '#FFD6A5',
  '#D7C6FF',
  '#FFCAD4',
  '#CDEAC0',
];
const NON_DIMENSION_COLOR = '#BFC7D5';

interface HierarchyNode {
  iri: string;
  label: string;
  color: string;
  children: HierarchyNode[];
}

function buildDimensionColorMap(dimensions: ShaclXoneDimension[]): Map<string, string> {
  const colorByClass = new Map<string, string>();

  dimensions.forEach((dimension, index) => {
    const color = DIMENSION_COLORS[index % DIMENSION_COLORS.length];
    dimension.classIris.forEach((classIri) => {
      colorByClass.set(classIri, color);
    });
  });

  return colorByClass;
}

function buildDimensionClassMap(dimensions: ShaclXoneDimension[]): Map<string, string[]> {
  const dimensionClassByClass = new Map<string, string[]>();

  dimensions.forEach((dimension) => {
    dimension.classIris.forEach((classIri) => {
      dimensionClassByClass.set(classIri, dimension.classIris);
    });
  });

  return dimensionClassByClass;
}

function orderSiblingClassIris(
  classIris: string[],
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  dimensionClassByClass: Map<string, string[]>,
): string[] {
  const presentClassIris = new Set(classIris);
  const bucketByKey = new Map<string, { classIris: string[]; sortLabel: string }>();

  classIris.forEach((classIri) => {
    const dimensionClassIris = dimensionClassByClass.get(classIri);
    const bucketClassIris = dimensionClassIris
      ? dimensionClassIris.filter((dimensionClassIri) => presentClassIris.has(dimensionClassIri))
      : [classIri];

    const bucketKey = bucketClassIris.join('\u0000');
    if (bucketByKey.has(bucketKey)) {
      return;
    }

    bucketByKey.set(bucketKey, {
      classIris: bucketClassIris,
      sortLabel: graphEngine.getDisplayLabel(bucketClassIris[0]),
    });
  });

  return Array.from(bucketByKey.values())
    .sort((left, right) => left.sortLabel.localeCompare(right.sortLabel))
    .flatMap((bucket) => bucket.classIris);
}

function buildHierarchy(
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
): HierarchyNode {
  const store = graphEngine.getStore();
  const orderedClasses = graphEngine.getOrderedClasses();
  const childrenByParent = new Map<string, Set<string>>();
  const dimensions = getShaclXoneDimensions(store, (iri) => graphEngine.getDisplayLabel(iri));
  const dimensionColorByClass = buildDimensionColorMap(dimensions);
  const dimensionClassByClass = buildDimensionClassMap(dimensions);
  const hasDimensionColors = dimensionColorByClass.size > 0;

  orderedClasses.forEach((classIri) => {
    const parents = store
        .getQuads(N3.DataFactory.namedNode(classIri), RDFS.subClassOf, null, null)
      .filter((quad) => quad.object.termType === 'NamedNode')
      .map((quad) => quad.object.value);

    parents.forEach((parentIri) => {
      if (!childrenByParent.has(parentIri)) {
        childrenByParent.set(parentIri, new Set());
      }

      childrenByParent.get(parentIri)!.add(classIri);
    });
  });

  if (childrenByParent.has(RDFS.Class)) {
    if (!childrenByParent.has(RDFS.Resource)) {
      childrenByParent.set(RDFS.Resource, new Set());
    }

    childrenByParent.get(RDFS.Resource)!.add(RDFS.Class);
  }

  const buildNode = (
    iri: string,
    visited = new Set<string>(),
    inheritedColor: string | null = null,
  ): HierarchyNode => {
    const nodeColor = dimensionColorByClass.get(iri) || inheritedColor;
    const visibleChildIris = Array.from(childrenByParent.get(iri) || [])
      .filter((childIri) => !visited.has(childIri));
    const children = orderSiblingClassIris(visibleChildIris, graphEngine, dimensionClassByClass)
      .map((childIri) => buildNode(childIri, new Set([...visited, iri]), nodeColor));

    return {
      iri,
      label: iri === RDFS.Resource
        ? 'rdfs:Resource'
        : iri === RDFS.Class
          ? 'rdfs:Class'
          : graphEngine.getDisplayLabel(iri),
      color: nodeColor || (hasDimensionColors ? NON_DIMENSION_COLOR : DIMENSION_COLORS[0]),
      children,
    };
  };

  return buildNode(RDFS.Resource);
}

function TreeNode({
  node,
  depth,
}: {
  node: HierarchyNode;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const selection = useEditorStore((state) => state.selection);
  const selectClass = useEditorStore((state) => state.selectClass);
  const isSelected = selection.type === 'class' && selection.iri === node.iri;

  return (
    <div>
      <button
        className={`hierarchy-row ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        title={node.iri}
        onClick={() => selectClass(node.iri)}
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
        <span
          className="hierarchy-class-dot"
          style={{ backgroundColor: node.color }}
          aria-hidden="true"
        />
        <span className="hierarchy-label">{node.label}</span>
      </button>

      {expanded && node.children.map((child) => (
        <TreeNode key={child.iri} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export function ClassHierarchyPane() {
  const graphEngine = useEditorStore((state) => state.graphEngine);
  const graphVersion = useEditorStore((state) => state.graphVersion);
  const selection = useEditorStore((state) => state.selection);
  const selectGraph = useEditorStore((state) => state.selectGraph);
  const createClass = useEditorStore((state) => state.createClass);
  const cloneClass = useEditorStore((state) => state.cloneClass);
  const deleteClass = useEditorStore((state) => state.deleteClass);

  const root = useMemo(
    () => {
      void graphVersion;
      return buildHierarchy(graphEngine);
    },
    [graphEngine, graphVersion],
  );
  const selectedClassIri = selection.type === 'class' ? selection.iri : null;
  const selectedClassIsProtected = selectedClassIri === RDFS.Resource || selectedClassIri === RDFS.Class;
  const canActOnSelectedClass = Boolean(selectedClassIri && !selectedClassIsProtected);

  const handleDeleteClass = () => {
    if (!selectedClassIri || selectedClassIsProtected) {
      return;
    }

    const childIris = graphEngine.getClassChildren(selectedClassIri);
    if (childIris.length === 0) {
      if (window.confirm('Delete this class?')) {
        deleteClass(selectedClassIri, 'move-up');
      }
      return;
    }

    const choice = window.prompt(
      `This class has ${childIris.length} subclass(es).\n\nType "move" to move subclasses up.\nType "delete" to delete the full subtree.`,
      'move',
    );

    if (choice === 'move') {
      deleteClass(selectedClassIri, 'move-up');
    }

    if (choice === 'delete') {
      deleteClass(selectedClassIri, 'delete-tree');
    }
  };

  return (
    <div className="hierarchy-tree">
      <div className="hierarchy-actions">
        <button
          className="hierarchy-action-button"
          title="New class"
          onClick={() => createClass(RDFS.Class)}
        >
          <FilePlus2 size={15} />
        </button>
        <button
          className="hierarchy-action-button"
          title="New subclass"
          disabled={!selectedClassIri}
          onClick={() => createClass(selectedClassIri || RDFS.Class)}
        >
          <GitBranchPlus size={15} />
        </button>
        <button
          className="hierarchy-action-button"
          title="Clone class"
          disabled={!canActOnSelectedClass}
          onClick={() => selectedClassIri && cloneClass(selectedClassIri)}
        >
          <Copy size={15} />
        </button>
        <button
          className="hierarchy-action-button"
          title="Delete class"
          disabled={!canActOnSelectedClass}
          onClick={handleDeleteClass}
        >
          <Trash2 size={15} />
        </button>
      </div>
      <button
        className={`hierarchy-row ${selection.type === 'graph' ? 'selected' : ''}`}
        style={{ paddingLeft: '8px' }}
        title="Complete graph"
        onClick={selectGraph}
      >
        <span className="hierarchy-toggle">
          <span className="hierarchy-spacer" />
        </span>
        <span className="hierarchy-graph-dot" aria-hidden="true" />
        <span className="hierarchy-label">Graph</span>
      </button>
      <TreeNode node={root} depth={1} />
    </div>
  );
}
