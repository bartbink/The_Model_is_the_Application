import { useCallback, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
  ConnectionLineType,
  ReactFlowProvider,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import * as N3 from 'n3';

import { useEditorStore } from '../../core/state/useEditorStore';
import { ClassNode } from './nodes/ClassNode';
import { DatatypeNode } from './nodes/DatatypeNode';
import { PageReferenceNode } from './nodes/PageReferenceNode';
import { PropertyEdge } from './edges/PropertyEdge';
import { SubclassEdge } from './edges/SubclassEdge';
import { RDF, RDFS } from '../../core/rdf/constants';
import {
  compactIri,
  getShaclXoneDimensions,
  getSuperclassClosure,
  type ShaclXoneDimension,
} from '../../core/rdf/semanticQueries';

const CLASS_X = 280;
const ATTRIBUTE_X = 640;
const START_Y = 80;
const ROW_GAP = 74;
const CLASS_GAP = 96;

interface ExpressGAttribute {
  handleId: string;
  iri: string;
  label: string;
  targetIri: string;
  targetLabel: string;
  targetKind: 'datatype' | 'reference';
  inherited: boolean;
}

const nodeTypes = {
  classNode: ClassNode,
  datatypeNode: DatatypeNode,
  pageReferenceNode: PageReferenceNode,
};

const edgeTypes = {
  propertyEdge: PropertyEdge,
  subclassEdge: SubclassEdge,
};

function buildDimensionClassMap(dimensions: ShaclXoneDimension[]): Map<string, string[]> {
  const dimensionClassByClass = new Map<string, string[]>();

  dimensions.forEach((dimension) => {
    dimension.classIris.forEach((classIri) => {
      dimensionClassByClass.set(classIri, dimension.classIris);
    });
  });

  return dimensionClassByClass;
}

function getSiblingBuckets(
  classIris: string[],
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  dimensionClassByClass: Map<string, string[]>,
): Array<{ classIris: string[]; sortLabel: string }> {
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
    .sort((left, right) => left.sortLabel.localeCompare(right.sortLabel));
}

function compareDimensionAwareClassIris(
  left: string,
  right: string,
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  dimensionClassByClass: Map<string, string[]>,
): number {
  const leftDimensionClassIris = dimensionClassByClass.get(left);
  const rightDimensionClassIris = dimensionClassByClass.get(right);
  const leftBucketClassIris = leftDimensionClassIris || [left];
  const rightBucketClassIris = rightDimensionClassIris || [right];
  const leftBucketKey = leftBucketClassIris.join('\u0000');
  const rightBucketKey = rightBucketClassIris.join('\u0000');

  if (leftBucketKey === rightBucketKey) {
    return leftBucketClassIris.indexOf(left) - rightBucketClassIris.indexOf(right);
  }

  return graphEngine.getDisplayLabel(leftBucketClassIris[0])
    .localeCompare(graphEngine.getDisplayLabel(rightBucketClassIris[0]));
}

function CanvasInner() {
  const { graphEngine, graphVersion, layoutEngine, updateNodePosition, clearLayout, context, turtleCode, selection } = useEditorStore();

  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [showInheritedAttributes, setShowInheritedAttributes] = useState(false);

  useEffect(() => {
    const store = graphEngine.getStore();
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];
    const prefixMap = {
      ...context.prefixes,
      ...Object.fromEntries(
        Array.from(turtleCode.matchAll(/@prefix\s+([A-Za-z][\w-]*):\s*<([^>]+)>\s*\./g))
          .map((match) => [match[1], match[2]])
      ),
    };

    const getPrefixedDisplayLabel = (iri: string): string => {
      const compactedIri = compactIri(iri, prefixMap);
      const hasPrefix = compactedIri !== iri && compactedIri.includes(':');
      const displayLabel = graphEngine.getDisplayLabel(iri);
      const fallbackTerm = hasPrefix
        ? compactedIri.slice(compactedIri.indexOf(':') + 1)
        : iri.slice(Math.max(iri.lastIndexOf('#'), iri.lastIndexOf('/'), iri.lastIndexOf(':')) + 1);
      const preferredTerm = displayLabel && displayLabel !== iri ? displayLabel : fallbackTerm;

      if (!hasPrefix) {
        return preferredTerm || iri;
      }

      return `${compactedIri.slice(0, compactedIri.indexOf(':'))}:${preferredTerm}`;
    };

    const compactLabel = (term: N3.Term | string, preferPrefix = false): string => {
      const iri = typeof term === 'string' ? term : term.value;
      const exactPrefix = Object.entries(prefixMap).find(([, namespace]) => iri === namespace);

      if (exactPrefix) {
        return `${exactPrefix[0]}:`;
      }

      if (iri === RDFS.Class) {
        return 'rdfs:Class';
      }

      if (preferPrefix) {
        const prefix = Object.entries(prefixMap)
          .find(([, namespace]) => iri.startsWith(namespace) && iri.length > namespace.length);

        if (prefix) {
          return `${prefix[0]}:${iri.slice(prefix[1].length)}`;
        }
      }

      const displayLabel = graphEngine.getDisplayLabel(term);
      if (displayLabel) {
        return displayLabel === iri ? getPrefixedDisplayLabel(iri) : displayLabel;
      }

      return getPrefixedDisplayLabel(iri);
    };

    const declaredClasses = graphEngine.getOrderedClasses();
    const classSet = new Set(declaredClasses);
    if (selection.type === 'class') {
      classSet.add(selection.iri);
    }

    const dimensions = getShaclXoneDimensions(store, (iri) => graphEngine.getDisplayLabel(iri));
    const dimensionClassByClass = buildDimensionClassMap(dimensions);

    declaredClasses.forEach(classIri => {
      const hasRdfsClassParent = store
        .getQuads(N3.DataFactory.namedNode(classIri), RDFS.subClassOf, N3.DataFactory.namedNode(RDFS.Class), null)
        .length > 0;

      if (hasRdfsClassParent) {
        classSet.add(RDFS.Class);
      }
    });

    const classParents = new Map<string, Set<string>>();
    const subclassParents = new Map<string, Set<string>>();
    const subclassChildrenByParent = new Map<string, Set<string>>();
    Array.from(classSet).forEach(classIri => classParents.set(classIri, new Set()));
    Array.from(classSet).forEach(classIri => subclassParents.set(classIri, new Set()));

    Array.from(classSet).forEach(classIri => {
      const subject = N3.DataFactory.namedNode(classIri);

      store
        .getQuads(subject, RDFS.subClassOf, null, null)
        .filter(quad => quad.object.termType === 'NamedNode' && classSet.has(quad.object.value))
        .forEach(quad => {
          classParents.get(classIri)?.add(quad.object.value);
          subclassParents.get(classIri)?.add(quad.object.value);
          if (!subclassChildrenByParent.has(quad.object.value)) {
            subclassChildrenByParent.set(quad.object.value, new Set());
          }
          subclassChildrenByParent.get(quad.object.value)?.add(classIri);
        });

      store
        .getQuads(subject, RDF.type, null, null)
        .filter(quad => quad.object.termType === 'NamedNode' && classSet.has(quad.object.value) && quad.object.value !== classIri)
        .forEach(quad => classParents.get(classIri)?.add(quad.object.value));
    });

    const orderRank = new Map<string, number>();
    [RDFS.Class, ...declaredClasses].forEach((iri, index) => {
      if (!orderRank.has(iri)) {
        orderRank.set(iri, index);
      }
    });

    const getDepth = (iri: string, visited = new Set<string>()): number => {
      if (iri === RDFS.Class) {
        return 0;
      }

      if (visited.has(iri)) {
        return 1;
      }

      visited.add(iri);
      const parents = Array.from(classParents.get(iri) || []);

      if (parents.length === 0) {
        return 1;
      }

      return Math.max(...parents.map(parent => getDepth(parent, new Set(visited)))) + 1;
    };

    const classSubjects = Array.from(classSet).sort((left, right) => {
      const depthDelta = getDepth(left) - getDepth(right);
      if (depthDelta !== 0) {
        return depthDelta;
      }

      const dimensionOrderDelta = compareDimensionAwareClassIris(
        left,
        right,
        graphEngine,
        dimensionClassByClass,
      );
      if (dimensionOrderDelta !== 0) {
        return dimensionOrderDelta;
      }

      return (orderRank.get(left) ?? Number.MAX_SAFE_INTEGER) - (orderRank.get(right) ?? Number.MAX_SAFE_INTEGER);
    });
    const renderClassSubjects = selection.type === 'class' ? [selection.iri] : classSubjects;
    const savedClassPositionKeys = new Set<string>();
    const savedLayoutHasOverlap = selection.type !== 'class' && renderClassSubjects.some((classIri) => {
      const savedPosition = layoutEngine.getPosition(classIri);

      if (!savedPosition) {
        return false;
      }

      const positionKey = `${Math.round(savedPosition.x)}:${Math.round(savedPosition.y)}`;
      if (savedClassPositionKeys.has(positionKey)) {
        return true;
      }

      savedClassPositionKeys.add(positionKey);
      return false;
    });
    const subclassTargetByChild = new Map<string, Map<string, number>>();
    Array.from(classSet).forEach((classIri) => {
      const sortedParentIris = Array.from(subclassParents.get(classIri) || [])
        .sort((left, right) => (
          getDepth(left) - getDepth(right) ||
          graphEngine.getDisplayLabel(left).localeCompare(graphEngine.getDisplayLabel(right))
        ));

      subclassTargetByChild.set(
        classIri,
        new Map(sortedParentIris.map((parentIri, index) => [parentIri, index])),
      );
    });

    const attributesByClass = new Map<string, ExpressGAttribute[]>();
    renderClassSubjects.forEach(classIri => attributesByClass.set(classIri, []));

    const subclassRouteByParent = new Map<string, Map<string, number>>();
    const distinctMarkByParent = new Map<string, Set<string>>();
    Array.from(subclassChildrenByParent.entries()).forEach(([parentIri, childIriSet]) => {
      const offsetByChild = new Map<string, number>();
      const markedChildren = new Set<string>();

      getSiblingBuckets(Array.from(childIriSet), graphEngine, dimensionClassByClass)
        .forEach((bucket, bucketIndex) => {
          if (bucket.classIris.length > 1) {
            markedChildren.add(bucket.classIris[0]);
          }

          bucket.classIris.forEach((childIri) => {
            offsetByChild.set(childIri, bucketIndex);
          });
        });

      subclassRouteByParent.set(parentIri, offsetByChild);
      distinctMarkByParent.set(parentIri, markedChildren);
    });

    const addAttribute = (
      classIri: string,
      attributeIri: string,
      label: string,
      target: N3.Term,
      indexSuffix: string,
      inherited = false,
    ) => {
      if (target.termType !== 'NamedNode') {
        return;
      }

      const targetIsNamespace = Object.values(prefixMap).includes(target.value);
      const targetIsClass = classSet.has(target.value);
      const targetKind = targetIsNamespace || targetIsClass ? 'reference' : 'datatype';
      const attributes = attributesByClass.get(classIri);

      if (!attributes) {
        return;
      }

      if (inherited && attributes.some(attribute => attribute.iri === attributeIri)) {
        return;
      }

      attributes.push({
        handleId: `${attributeIri}:${target.value}:${indexSuffix}`,
        iri: attributeIri,
        label,
        targetIri: target.value,
        targetLabel: compactLabel(target, true),
        targetKind,
        inherited,
      });
    };

    renderClassSubjects.forEach(classIri => {
      const subject = N3.DataFactory.namedNode(classIri);
      const directQuads = store.getQuads(subject, null, null, null);

      directQuads.forEach((quad, index) => {
        const predicateIri = quad.predicate.value;

        if (
          predicateIri === RDF.type ||
          predicateIri === RDFS.subClassOf ||
          graphEngine.isLabelProperty(predicateIri)
        ) {
          return;
        }

        addAttribute(
          classIri,
          predicateIri,
          getPrefixedDisplayLabel(predicateIri),
          quad.object,
          `direct-${index}`,
          false,
        );
      });
    });

    const addDomainRangeAttributesForClass = (
      targetClassIri: string,
      domainClassIri: string,
      inherited: boolean,
      propertyKeyPrefix: string,
    ) => {
      store.getQuads(null, RDFS.domain, N3.DataFactory.namedNode(domainClassIri), null).forEach(domainQuad => {
        const property = domainQuad.subject;
        const domain = store.getQuads(property, RDFS.domain, null, null)[0]?.object;
        const range = store.getQuads(property, RDFS.range, null, null)[0]?.object;

        if (
          property.termType !== 'NamedNode' ||
          !domain ||
          !range ||
          domain.termType !== 'NamedNode' ||
          domain.value !== domainClassIri
        ) {
          return;
        }

        addAttribute(
          targetClassIri,
          property.value,
          getPrefixedDisplayLabel(property.value),
          range,
          `${propertyKeyPrefix}-${domainClassIri}`,
          inherited,
        );
      });
    };

    renderClassSubjects.forEach(classIri => {
      addDomainRangeAttributesForClass(classIri, classIri, false, 'domain-range');
    });

    if (showInheritedAttributes) {
      renderClassSubjects.forEach(classIri => {
        getSuperclassClosure(store, classIri)
          .forEach(superclassIri => {
            addDomainRangeAttributesForClass(classIri, superclassIri, true, 'inherited-domain-range');
          });
        });
    }

    let nextY = START_Y;
    renderClassSubjects.forEach(classIri => {
      const attributes = attributesByClass.get(classIri) || [];
      const classHeight = attributes.length > 1 ? 29 + (attributes.length - 1) * ROW_GAP + 29 : 58;
      const savedPosition = selection.type !== 'class' && !savedLayoutHasOverlap
        ? layoutEngine.getPosition(classIri)
        : undefined;
      const classPosition = savedPosition || { x: CLASS_X, y: nextY };

      if (!savedPosition) {
        layoutEngine.setPosition(classIri, classPosition);
      }

      newNodes.push({
        id: classIri,
        type: 'classNode',
        position: classPosition,
        data: {
          label: compactLabel(classIri),
          subclassSourceCount: subclassRouteByParent.get(classIri)?.size
            ? Math.max(...subclassRouteByParent.get(classIri)!.values()) + 1
            : 0,
          subclassTargetCount: subclassTargetByChild.get(classIri)?.size || 0,
          properties: attributes.map(attribute => ({
            iri: attribute.iri,
            label: attribute.label,
            handleId: attribute.handleId,
            inherited: attribute.inherited,
          })),
        },
      });

      attributes.forEach((attribute, index) => {
        const sourceCenterY = classPosition.y + 29 + index * ROW_GAP;
        const targetId = `attr:${classIri}:${attribute.handleId}`;
        const isReference = attribute.targetKind === 'reference';

        newNodes.push({
          id: targetId,
          type: isReference ? 'pageReferenceNode' : 'datatypeNode',
          position: {
            x: ATTRIBUTE_X,
            y: isReference ? sourceCenterY - 16 : sourceCenterY - 29,
          },
          data: { label: attribute.targetLabel, inherited: attribute.inherited },
          draggable: false,
        });

        newEdges.push({
          id: `property:${classIri}:${attribute.handleId}`,
          source: classIri,
          target: targetId,
          sourceHandle: attribute.handleId,
          type: 'propertyEdge',
          data: { label: attribute.label, inherited: attribute.inherited },
          label: attribute.label,
        });
      });

      nextY = Math.max(nextY, classPosition.y + classHeight + CLASS_GAP);
    });

    if (selection.type === 'class') {
      setNodes(newNodes);
      setEdges(newEdges);
      return;
    }

    const getSubclassRouteOffset = (superclassIri: string, subclassIri: string): number => {
      return subclassRouteByParent.get(superclassIri)?.get(subclassIri) ?? 0;
    };

    const getSubclassRouteCount = (superclassIri: string): number => {
      const routeOffsets = Array.from(subclassRouteByParent.get(superclassIri)?.values() || []);
      return routeOffsets.length > 0 ? Math.max(...routeOffsets) + 1 : 1;
    };

    const shouldShowDistinctMark = (superclassIri: string, subclassIri: string): boolean => {
      return distinctMarkByParent.get(superclassIri)?.has(subclassIri) ?? false;
    };

    const getSubclassTargetIndex = (subclassIri: string, superclassIri: string): number => {
      return subclassTargetByChild.get(subclassIri)?.get(superclassIri) ?? 0;
    };

    classSubjects.forEach(subclassIri => {
      const subject = N3.DataFactory.namedNode(subclassIri);

      store
        .getQuads(subject, RDFS.subClassOf, null, null)
        .filter(quad => quad.object.termType === 'NamedNode' && classSet.has(quad.object.value))
        .forEach(quad => {
          const superclassIri = quad.object.value;
          const routeOffset = getSubclassRouteOffset(superclassIri, subclassIri);
          const depthOffset = Math.max(0, getDepth(superclassIri));

          newEdges.push({
            id: `subclass:${superclassIri}:${subclassIri}`,
            source: superclassIri,
            target: subclassIri,
            sourceHandle: `subclass-source-${routeOffset}`,
            targetHandle: `subclass-target-${getSubclassTargetIndex(subclassIri, superclassIri)}`,
            type: 'subclassEdge',
            data: {
              routeOffset: routeOffset + depthOffset,
              routeCount: getSubclassRouteCount(superclassIri),
              showDistinctMark: shouldShowDistinctMark(superclassIri, subclassIri),
            },
          });
        });
    });

    setNodes(newNodes);
    setEdges(newEdges);
  }, [context.prefixes, graphEngine, graphVersion, layoutEngine, selection, showInheritedAttributes, turtleCode]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nds) => applyNodeChanges(changes, nds));

      changes.forEach(change => {
        if (change.type === 'position' && change.position && !change.dragging) {
          updateNodePosition(change.id, change.position);
        }
      });
    },
    [updateNodePosition]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      connectionLineType={ConnectionLineType.SmoothStep}
      fitView
      style={{ backgroundColor: '#F8F9FA' }}
    >
      <Panel position="top-right">
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {selection.type !== 'property' && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 10px',
                backgroundColor: '#fff',
                border: '1px solid #ccc',
                borderRadius: '4px',
                color: '#333',
                fontSize: '13px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={showInheritedAttributes}
                onChange={(event) => setShowInheritedAttributes(event.target.checked)}
              />
              Inherited
            </label>
          )}
          <button
            onClick={clearLayout}
            style={{
              padding: '8px 12px',
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            Re-Layout Diagram
          </button>
        </div>
      </Panel>
      <Background color="#ccc" gap={16} />
      <Controls />
    </ReactFlow>
  );
}

export function ExpressGCanvas() {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlowProvider>
        <CanvasInner />
      </ReactFlowProvider>
    </div>
  );
}
