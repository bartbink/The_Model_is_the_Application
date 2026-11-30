import * as N3 from 'n3';
import type { GraphEngine, LiteralValue } from '../graph/GraphEngine';
import {
  compactIri,
  getLocalName,
  getNamedNodeValues,
  getPrefixForIri,
  getPredicateMetadata,
  readRdfList,
  getSubPropertyClosure,
  getSuperclassClosure,
  getSubjectQuads,
  type PrefixMap,
} from '../rdf/semanticQueries';
import { OWL, RDF, RDFS, SH, XSD } from '../rdf/constants';

export type ResourceFieldValueKind = 'literal' | 'named-node' | 'blank-node' | 'unknown';
export type ResourceFieldSource = 'direct' | 'inherited' | 'applicable' | 'shape';
export type ResourceFormResourceType = 'class' | 'property' | 'generic';

export interface ResourceIdentityModel {
  iri: string;
  compactIri: string;
  displayLabel: string;
  prefix: string;
  localName: string;
}

export interface ResourceFieldValue {
  kind: ResourceFieldValueKind;
  value: string;
  language: string;
  datatypeIri: string;
}

export interface ResourceField {
  subjectIri: string;
  predicateIri: string;
  predicateLabel: string;
  predicateDescription: string;
  source: ResourceFieldSource;
  valueKind: ResourceFieldValueKind;
  values: ResourceFieldValue[];
  editable: boolean;
  hidden: boolean;
  minCount?: number;
  maxCount?: number;
  propertyShapeId?: string;
  order?: number;
}

export interface ResourceFieldGroup {
  id: string;
  label: string;
  source: ResourceFieldSource;
  fields: ResourceField[];
  collapsed: boolean;
  sourceIri?: string;
}

export interface ResourceFormDiagnostic {
  severity: 'info' | 'warning' | 'error';
  message: string;
  fieldPredicateIri?: string;
}

export interface ResourceFormModel {
  identity: ResourceIdentityModel;
  directGroups: ResourceFieldGroup[];
  applicableGroups: ResourceFieldGroup[];
  inheritedGroups: ResourceFieldGroup[];
  hiddenFields: ResourceField[];
  diagnostics: ResourceFormDiagnostic[];
}

export interface ResourceFormProjectionInput {
  iri: string;
  resourceType?: ResourceFormResourceType;
  graphEngine: GraphEngine;
  prefixes: PrefixMap;
}

function getTermValueKind(term: N3.Term): ResourceFieldValueKind {
  if (term.termType === 'Literal') {
    return 'literal';
  }

  if (term.termType === 'NamedNode') {
    return 'named-node';
  }

  if (term.termType === 'BlankNode') {
    return 'blank-node';
  }

  return 'unknown';
}

function toFieldValue(term: N3.Term): ResourceFieldValue {
  if (term.termType === 'Literal') {
    return {
      kind: 'literal',
      value: term.value,
      language: term.language,
      datatypeIri: term.datatype.value,
    };
  }

  return {
    kind: getTermValueKind(term),
    value: term.value,
    language: '',
    datatypeIri: '',
  };
}

function getFieldValueKind(values: ResourceFieldValue[]): ResourceFieldValueKind {
  return values[0]?.kind || 'unknown';
}

function buildIdentityModel(
  iri: string,
  graphEngine: GraphEngine,
  prefixes: PrefixMap,
): ResourceIdentityModel {
  return {
    iri,
    compactIri: compactIri(iri, prefixes),
    displayLabel: graphEngine.getDisplayLabel(iri),
    prefix: getPrefixForIri(iri, prefixes),
    localName: getLocalName(iri),
  };
}

function buildDirectFields(
  iri: string,
  graphEngine: GraphEngine,
): ResourceField[] {
  const store = graphEngine.getStore();
  const quadsByPredicate = new Map<string, N3.Quad[]>();

  getSubjectQuads(store, iri).forEach((quad) => {
    const predicateIri = quad.predicate.value;
    const currentQuads = quadsByPredicate.get(predicateIri) || [];
    quadsByPredicate.set(predicateIri, [...currentQuads, quad]);
  });

  return Array.from(quadsByPredicate.entries())
    .map(([predicateIri, quads]) => {
      const predicateMetadata = getPredicateMetadata(
        store,
        predicateIri,
        (metadataIri) => graphEngine.getDisplayLabel(metadataIri),
      );
      const values = quads.map((quad) => toFieldValue(quad.object));

      return {
        subjectIri: iri,
        predicateIri,
        predicateLabel: predicateMetadata.label,
        predicateDescription: predicateMetadata.comment,
        source: 'direct' as const,
        valueKind: getFieldValueKind(values),
        values,
        editable: true,
        hidden: false,
      };
    })
    .sort((left, right) => left.predicateLabel.localeCompare(right.predicateLabel));
}

export function projectResourceForm(input: ResourceFormProjectionInput): ResourceFormModel {
  const directFields = buildDirectFields(input.iri, input.graphEngine);
  const applicableFieldGroups = input.resourceType && input.resourceType !== 'generic'
    ? buildApplicableLiteralFieldGroups(input.iri, input.resourceType, input.graphEngine, input.prefixes)
    : { applicableGroups: [], inheritedGroups: [] };
  const shaclGroups = input.resourceType && input.resourceType !== 'generic'
    ? buildShaclLiteralFieldGroups(input.iri, input.resourceType, input.graphEngine, input.prefixes)
    : [];
  const diagnostics = buildResourceFormDiagnostics([...applicableFieldGroups.applicableGroups, ...shaclGroups]);

  return {
    identity: buildIdentityModel(input.iri, input.graphEngine, input.prefixes),
    directGroups: [
      {
        id: `${input.iri}:direct`,
        label: 'Direct properties',
        source: 'direct',
        fields: directFields,
        collapsed: false,
      },
    ],
    applicableGroups: [...applicableFieldGroups.applicableGroups, ...shaclGroups],
    inheritedGroups: applicableFieldGroups.inheritedGroups,
    hiddenFields: [],
    diagnostics,
  };
}

export function getLiteralFieldValues(field: ResourceField): LiteralValue[] {
  return field.values
    .filter((value) => value.kind === 'literal')
    .map((value) => ({
      value: value.value,
      language: value.language,
    }));
}

export function getNamedNodeFieldValues(field: ResourceField): string[] {
  return field.values
    .filter((value) => value.kind === 'named-node')
    .map((value) => value.value);
}

export interface ApplicableLiteralPredicate {
  iri: string;
  label: string;
  groupId: string;
  groupLabel: string;
  groupSource: Exclude<ResourceFieldSource, 'direct'>;
  sourceIri?: string;
  priority: number;
}

export interface ApplicableLiteralPredicateInput {
  resourceIri: string;
  resourceType: Exclude<ResourceFormResourceType, 'generic'>;
  store: N3.Store;
  getDisplayLabel: (iri: string) => string;
  prefixes: PrefixMap;
}

interface ApplicableDomainTarget {
  domainIri: string;
  groupId: string;
  groupLabel: string;
  groupSource: Exclude<ResourceFieldSource, 'direct'>;
  priority: number;
}

function buildApplicableDomainTargets(
  input: ApplicableLiteralPredicateInput,
): ApplicableDomainTarget[] {
  const { resourceIri, resourceType, store, getDisplayLabel, prefixes } = input;
  const targets: ApplicableDomainTarget[] = [
    {
      domainIri: resourceIri,
      groupId: 'applicable',
      groupLabel: 'Applicable properties',
      groupSource: 'applicable',
      priority: 0,
    },
  ];

  if (resourceType === 'class') {
    getSuperclassClosure(store, resourceIri).forEach((superIri, index) => {
      targets.push({
        domainIri: superIri,
        groupId: `inherited:${superIri}`,
        groupLabel: `Inherited from ${getDisplayLabel(superIri) || compactIri(superIri, prefixes)}`,
        groupSource: 'inherited',
        priority: 10 + index,
      });
    });
  } else {
    getSubPropertyClosure(store, resourceIri)
      .filter((parentIri) => parentIri !== RDF.Property)
      .forEach((parentIri, index) => {
        targets.push({
          domainIri: parentIri,
          groupId: `inherited:${parentIri}`,
          groupLabel: `Inherited from ${getDisplayLabel(parentIri) || compactIri(parentIri, prefixes)}`,
          groupSource: 'inherited',
          priority: 10 + index,
        });
      });

    targets.push({
      domainIri: RDF.Property,
      groupId: 'applicable',
      groupLabel: 'Applicable properties',
      groupSource: 'applicable',
      priority: 9000,
    });

    store.getQuads(N3.DataFactory.namedNode(resourceIri), RDF.type, null, null)
      .filter((quad) => quad.object.termType === 'NamedNode')
      .forEach((quad, index) => {
        targets.push({
          domainIri: quad.object.value,
          groupId: 'applicable',
          groupLabel: 'Applicable properties',
          groupSource: 'applicable',
          priority: 9100 + index,
        });
      });
  }

  targets.push({
    domainIri: RDFS.Resource,
    groupId: 'applicable',
    groupLabel: 'Applicable properties',
    groupSource: 'applicable',
    priority: 10000,
  });

  const bestTargets = new Map<string, ApplicableDomainTarget>();
  targets.forEach((target) => {
    const currentTarget = bestTargets.get(target.domainIri);
    if (!currentTarget || target.priority < currentTarget.priority) {
      bestTargets.set(target.domainIri, target);
    }
  });

  return Array.from(bestTargets.values()).sort((left, right) => left.priority - right.priority);
}

function predicateHasLiteralRange(store: N3.Store, predicateIri: string): boolean {
  const ranges = store.getQuads(
    N3.DataFactory.namedNode(predicateIri),
    RDFS.range,
    null,
    null,
  )
    .filter((quad) => quad.object.termType === 'NamedNode')
    .map((quad) => quad.object.value);

  const parentProperties = getSubPropertyClosure(store, predicateIri);
  const isCommentLike = parentProperties.includes(RDFS.comment);
  const isLiteralRange = ranges.length === 0 || ranges.some((rangeIri) => rangeIri.startsWith(XSD.namespace));

  return isCommentLike || isLiteralRange;
}

export function getApplicableLiteralPredicates(
  input: ApplicableLiteralPredicateInput,
): ApplicableLiteralPredicate[] {
  const { resourceType, store, getDisplayLabel, prefixes } = input;
  const domainTargets = buildApplicableDomainTargets(input);
  const targetByDomainIri = new Map(domainTargets.map((target) => [target.domainIri, target]));
  const predicateTargets = new Map<string, ApplicableDomainTarget>();

  const excludedPredicates = resourceType === 'class'
    ? new Set<string>([RDFS.label, RDFS.comment, RDFS.subClassOf])
    : new Set<string>([RDFS.label, RDFS.comment, RDFS.subPropertyOf, RDFS.domain, RDFS.range]);

  store.getQuads(null, RDFS.domain, null, null)
    .forEach((quad) => {
      const target = quad.object.termType === 'NamedNode'
        ? targetByDomainIri.get(quad.object.value)
        : undefined;

      if (
        quad.subject.termType === 'NamedNode' &&
        target &&
        !excludedPredicates.has(quad.subject.value) &&
        predicateHasLiteralRange(store, quad.subject.value)
      ) {
        const currentTarget = predicateTargets.get(quad.subject.value);
        if (!currentTarget || target.priority < currentTarget.priority) {
          predicateTargets.set(quad.subject.value, target);
        }
      }
    });

  return Array.from(predicateTargets.entries())
    .map(([predicateIri, target]) => ({
      iri: predicateIri,
      label: getDisplayLabel(predicateIri) || compactIri(predicateIri, prefixes),
      groupId: target.groupId,
      groupLabel: target.groupLabel,
      groupSource: target.groupSource,
      sourceIri: target.domainIri,
      priority: target.priority,
    }))
    .sort((left, right) => (
      left.priority - right.priority ||
      left.label.localeCompare(right.label)
    ));
}

function makeApplicableLiteralField(
  iri: string,
  predicate: ApplicableLiteralPredicate,
  graphEngine: GraphEngine,
): ResourceField {
  const predicateMetadata = getPredicateMetadata(
    graphEngine.getStore(),
    predicate.iri,
    (metadataIri) => graphEngine.getDisplayLabel(metadataIri),
  );
  const values = graphEngine.getLiteralValues(iri, predicate.iri).map((literal) => ({
    kind: 'literal' as const,
    value: literal.value,
    language: literal.language,
    datatypeIri: XSD.string,
  }));

  return {
    subjectIri: iri,
    predicateIri: predicate.iri,
    predicateLabel: predicateMetadata.label || predicate.label,
    predicateDescription: predicateMetadata.comment,
    // Keep field visibility source as applicable so a hide on a parent resource
    // still applies when the same field is displayed inside an inherited group.
    source: 'applicable' as const,
    valueKind: 'literal' as const,
    values,
    editable: true,
    hidden: false,
  };
}

function buildApplicableLiteralFieldGroups(
  iri: string,
  resourceType: Exclude<ResourceFormResourceType, 'generic'>,
  graphEngine: GraphEngine,
  prefixes: PrefixMap,
): Pick<ResourceFormModel, 'applicableGroups' | 'inheritedGroups'> {
  const predicates = getApplicableLiteralPredicates({
    resourceIri: iri,
    resourceType,
    store: graphEngine.getStore(),
    getDisplayLabel: (labelIri) => graphEngine.getDisplayLabel(labelIri),
    prefixes,
  });
  const groupsById = new Map<string, ResourceFieldGroup & { priority: number }>();
  const toFieldGroup = (group: ResourceFieldGroup & { priority: number }): ResourceFieldGroup => ({
    id: group.id,
    label: group.label,
    source: group.source,
    fields: group.fields,
    collapsed: group.collapsed,
    sourceIri: group.sourceIri,
  });

  predicates.forEach((predicate) => {
    const group = groupsById.get(predicate.groupId) || {
      id: predicate.groupId,
      label: predicate.groupLabel,
      source: predicate.groupSource,
      fields: [],
      collapsed: false,
      sourceIri: predicate.sourceIri,
      priority: predicate.priority,
    };

    group.fields.push(makeApplicableLiteralField(iri, predicate, graphEngine));
    group.priority = Math.min(group.priority, predicate.priority);
    groupsById.set(predicate.groupId, group);
  });

  const groups = Array.from(groupsById.values())
    .map((group) => ({
      ...group,
      fields: group.fields.sort((left, right) => left.predicateLabel.localeCompare(right.predicateLabel)),
    }))
    .sort((left, right) => left.priority - right.priority || left.label.localeCompare(right.label));

  return {
    applicableGroups: groups
      .filter((group) => group.source === 'applicable')
      .map(toFieldGroup),
    inheritedGroups: groups
      .filter((group) => group.source === 'inherited')
      .map(toFieldGroup),
  };
}

interface ShaclLiteralPropertyShape {
  nodeShapeId: string;
  nodeShapeLabel: string;
  propertyShapeId: string;
  pathIri: string;
  targetClassIris: string[];
  name?: string;
  description?: string;
  groupIri?: string;
  groupLabel?: string;
  groupOrder?: number;
  order?: number;
  minCount?: number;
  maxCount?: number;
  datatypeIri?: string;
  allowedValues: string[];
}

function getIntegerObject(store: N3.Store, subject: N3.Term, predicateIri: string): number | undefined {
  const value = store.getQuads(subject, predicateIri, null, null)
    .find((quad) => quad.object.termType === 'Literal')
    ?.object.value;
  const parsedValue = value ? Number.parseInt(value, 10) : Number.NaN;

  return Number.isNaN(parsedValue) ? undefined : parsedValue;
}

function getNamedObjectValue(store: N3.Store, subject: N3.Term, predicateIri: string): string | undefined {
  return store.getQuads(subject, predicateIri, null, null)
    .find((quad) => quad.object.termType === 'NamedNode')
    ?.object.value;
}

function getLiteralObjectValue(store: N3.Store, subject: N3.Term, predicateIri: string): string | undefined {
  const literals: N3.Literal[] = store.getQuads(subject, predicateIri, null, null)
    .flatMap((quad) => (quad.object.termType === 'Literal' ? [quad.object] : []));
  const preferredLiteral = literals.find((literal) => literal.language === 'en')
    || literals.find((literal) => !literal.language)
    || literals[0];

  return preferredLiteral?.value;
}

function getShaclTargetClassIris(store: N3.Store, nodeShape: N3.Term): string[] {
  return store.getQuads(nodeShape, SH.targetClass, null, null)
    .filter((quad) => quad.object.termType === 'NamedNode')
    .map((quad) => quad.object.value);
}

function getResourceShapeTargetClassIris(
  iri: string,
  resourceType: Exclude<ResourceFormResourceType, 'generic'>,
  store: N3.Store,
): Set<string> {
  const targetClassIris = new Set<string>([RDFS.Resource]);

  getNamedNodeValues(store, iri, RDF.type).forEach((typeIri) => targetClassIris.add(typeIri));

  if (resourceType === 'class') {
    targetClassIris.add(RDFS.Class);
    targetClassIris.add(OWL.Class);
  }

  if (resourceType === 'property') {
    targetClassIris.add(RDF.Property);
  }

  return targetClassIris;
}

function getShaclAllowedValues(store: N3.Store, propertyShape: N3.Term): string[] {
  const inList = store.getQuads(propertyShape, SH.in, null, null)[0]?.object;

  if (!inList) {
    return [];
  }

  return readRdfList(store, inList).map((term) => term.value);
}

function isLiteralPropertyShape(store: N3.Store, propertyShape: N3.Term): boolean {
  const nodeKindIri = getNamedObjectValue(store, propertyShape, SH.nodeKind);
  const datatypeIri = getNamedObjectValue(store, propertyShape, SH.datatype);
  const classIri = getNamedObjectValue(store, propertyShape, SH.class);

  if (classIri) {
    return false;
  }

  return (
    !nodeKindIri ||
    nodeKindIri === SH.Literal ||
    Boolean(datatypeIri?.startsWith(XSD.namespace))
  );
}

function buildShaclLiteralPropertyShapes(
  graphEngine: GraphEngine,
  prefixes: PrefixMap,
): ShaclLiteralPropertyShape[] {
  const store = graphEngine.getStore();

  return store.getQuads(null, SH.property, null, null)
    .flatMap((quad) => {
      const nodeShape = quad.subject;
      const propertyShape = quad.object;
      const pathIri = getNamedObjectValue(store, propertyShape, SH.path);
      const targetClassIris = getShaclTargetClassIris(store, nodeShape);
      const groupIri = getNamedObjectValue(store, propertyShape, SH.group);

      if (!pathIri || targetClassIris.length === 0 || !isLiteralPropertyShape(store, propertyShape)) {
        return [];
      }

      const nodeShapeLabel = nodeShape.termType === 'NamedNode'
        ? graphEngine.getDisplayLabel(nodeShape.value)
        : 'SHACL shape';
      const groupTerm = groupIri ? N3.DataFactory.namedNode(groupIri) : undefined;
      const groupLabel = groupTerm && groupIri
        ? getLiteralObjectValue(store, groupTerm, RDFS.label) || graphEngine.getDisplayLabel(groupIri)
        : undefined;

      return [{
        nodeShapeId: nodeShape.id,
        nodeShapeLabel: nodeShapeLabel || (
          nodeShape.termType === 'NamedNode' ? compactIri(nodeShape.value, prefixes) : 'SHACL shape'
        ),
        propertyShapeId: propertyShape.id,
        pathIri,
        targetClassIris,
        name: getLiteralObjectValue(store, propertyShape, SH.name),
        description: getLiteralObjectValue(store, propertyShape, SH.description),
        groupIri,
        groupLabel: groupIri && groupLabel ? groupLabel : undefined,
        groupOrder: groupTerm ? getIntegerObject(store, groupTerm, SH.order) : undefined,
        order: getIntegerObject(store, propertyShape, SH.order),
        minCount: getIntegerObject(store, propertyShape, SH.minCount),
        maxCount: getIntegerObject(store, propertyShape, SH.maxCount),
        datatypeIri: getNamedObjectValue(store, propertyShape, SH.datatype),
        allowedValues: getShaclAllowedValues(store, propertyShape),
      }];
    });
}

function buildShaclLiteralFieldGroups(
  iri: string,
  resourceType: Exclude<ResourceFormResourceType, 'generic'>,
  graphEngine: GraphEngine,
  prefixes: PrefixMap,
): ResourceFieldGroup[] {
  const store = graphEngine.getStore();
  const targetClassIris = getResourceShapeTargetClassIris(iri, resourceType, store);
  const groupsById = new Map<string, ResourceFieldGroup & { order?: number }>();

  buildShaclLiteralPropertyShapes(graphEngine, prefixes)
    .filter((shape) => shape.targetClassIris.some((targetClassIri) => targetClassIris.has(targetClassIri)))
    .forEach((shape) => {
      const groupSourceIri = shape.groupIri || shape.nodeShapeId;
      const groupId = `shape:${shape.nodeShapeId}:${groupSourceIri}`;
      const group = groupsById.get(groupId) || {
        id: groupId,
        label: shape.groupLabel || shape.nodeShapeLabel,
        source: 'shape' as const,
        fields: [],
        collapsed: false,
        sourceIri: groupSourceIri,
        order: shape.groupOrder,
      };
      const predicateMetadata = getPredicateMetadata(
        store,
        shape.pathIri,
        (metadataIri) => graphEngine.getDisplayLabel(metadataIri),
      );
      const values = graphEngine.getLiteralValues(iri, shape.pathIri).map((literal) => ({
        kind: 'literal' as const,
        value: literal.value,
        language: literal.language,
        datatypeIri: shape.datatypeIri || XSD.string,
      }));

      group.fields.push({
        subjectIri: iri,
        predicateIri: shape.pathIri,
        predicateLabel: shape.name || predicateMetadata.label || compactIri(shape.pathIri, prefixes),
        predicateDescription: shape.description || predicateMetadata.comment,
        source: 'shape' as const,
        valueKind: 'literal' as const,
        values,
        editable: true,
        hidden: false,
        minCount: shape.minCount,
        maxCount: shape.maxCount,
        propertyShapeId: shape.propertyShapeId,
        order: shape.order,
      });
      groupsById.set(groupId, group);
    });

  return Array.from(groupsById.values())
    .map((group) => ({
      ...group,
      fields: group.fields.sort((left, right) => (
        (left.order ?? Number.MAX_SAFE_INTEGER) - (right.order ?? Number.MAX_SAFE_INTEGER) ||
        left.predicateLabel.localeCompare(right.predicateLabel)
      )),
    }))
    .sort((left, right) => (
      (left.order ?? Number.MAX_SAFE_INTEGER) - (right.order ?? Number.MAX_SAFE_INTEGER) ||
      left.label.localeCompare(right.label)
    ))
    .map((group) => ({
      id: group.id,
      label: group.label,
      source: group.source,
      fields: group.fields,
      collapsed: group.collapsed,
      sourceIri: group.sourceIri,
    }));
}

function buildResourceFormDiagnostics(groups: ResourceFieldGroup[]): ResourceFormDiagnostic[] {
  return groups.flatMap((group) => group.fields.flatMap((field) => {
    const diagnostics: ResourceFormDiagnostic[] = [];

    if (field.minCount && field.values.length < field.minCount) {
      diagnostics.push({
        severity: 'error',
        message: `${field.predicateLabel} requires at least ${field.minCount} value${field.minCount === 1 ? '' : 's'}.`,
        fieldPredicateIri: field.predicateIri,
      });
    }

    if (field.maxCount !== undefined && field.values.length > field.maxCount) {
      diagnostics.push({
        severity: 'error',
        message: `${field.predicateLabel} allows at most ${field.maxCount} value${field.maxCount === 1 ? '' : 's'}.`,
        fieldPredicateIri: field.predicateIri,
      });
    }

    return diagnostics;
  }));
}
