import * as N3 from 'n3';
import { RDF, RDFS, SH } from './constants';

export type PrefixMap = Record<string, string>;

export interface PredicateMetadata {
  iri: string;
  label: string;
  comment: string;
}

export interface ShaclXoneDimension {
  classIris: string[];
  sourceIndex: number;
  sortLabel: string;
}

export function getLocalName(iri: string): string {
  const lastSeparator = Math.max(iri.lastIndexOf('#'), iri.lastIndexOf('/'), iri.lastIndexOf(':'));
  return lastSeparator >= 0 ? iri.slice(lastSeparator + 1) : iri;
}

export function getPrefixForIri(iri: string, prefixes: PrefixMap): string {
  const match = Object.entries(prefixes)
    .filter(([, namespace]) => iri.startsWith(namespace))
    .sort((left, right) => right[1].length - left[1].length)[0];

  return match?.[0] || Object.keys(prefixes)[0] || '';
}

export function compactIri(
  iri: string,
  prefixes: PrefixMap = {},
  fallback: 'iri' | 'angle' = 'iri',
): string {
  const match = Object.entries(prefixes)
    .filter(([, namespace]) => iri.startsWith(namespace))
    .sort((left, right) => right[1].length - left[1].length)[0];

  if (!match) {
    return fallback === 'angle' ? `<${iri}>` : iri;
  }

  const [prefix, namespace] = match;
  return `${prefix}:${iri.slice(namespace.length)}`;
}

export function readRdfList(store: N3.Store, listNode: N3.Term): N3.Term[] {
  const items: N3.Term[] = [];
  const visited = new Set<string>();
  let current: N3.Term | null = listNode;

  while (current && current.termType !== 'Literal' && current.value !== RDF.nil && !visited.has(current.id)) {
    visited.add(current.id);

    const first = store.getQuads(current, RDF.first, null, null)[0]?.object;
    if (first) {
      items.push(first);
    }

    const rest: N3.Term | undefined = store.getQuads(current, RDF.rest, null, null)[0]?.object;
    current = rest || null;
  }

  return items;
}

export function getSubjectQuads(store: N3.Store, subjectIri: string): N3.Quad[] {
  return store.getQuads(N3.DataFactory.namedNode(subjectIri), null, null, null);
}

export function getNamedNodeValues(store: N3.Store, subjectIri: string, predicateIri: string): string[] {
  return store
    .getQuads(N3.DataFactory.namedNode(subjectIri), N3.DataFactory.namedNode(predicateIri), null, null)
    .filter((quad) => quad.object.termType === 'NamedNode')
    .map((quad) => quad.object.value);
}

export function getSuperclassClosure(store: N3.Store, classIri: string, visited = new Set<string>()): string[] {
  if (visited.has(classIri)) {
    return [];
  }

  visited.add(classIri);

  return getNamedNodeValues(store, classIri, RDFS.subClassOf)
    .flatMap((parentIri) => [parentIri, ...getSuperclassClosure(store, parentIri, new Set(visited))]);
}

export function getSubPropertyClosure(store: N3.Store, propertyIri: string, visited = new Set<string>()): string[] {
  if (visited.has(propertyIri)) {
    return [];
  }

  visited.add(propertyIri);

  return getNamedNodeValues(store, propertyIri, RDFS.subPropertyOf)
    .flatMap((parentIri) => [parentIri, ...getSubPropertyClosure(store, parentIri, new Set(visited))]);
}

export function getPredicateMetadata(
  store: N3.Store,
  predicateIri: string,
  getDisplayLabel: (iri: string) => string,
): PredicateMetadata {
  const comment = store
    .getQuads(N3.DataFactory.namedNode(predicateIri), N3.DataFactory.namedNode(RDFS.comment), null, null)
    .find((quad) => quad.object.termType === 'Literal')
    ?.object.value || '';

  return {
    iri: predicateIri,
    label: getDisplayLabel(predicateIri),
    comment,
  };
}

export function getApplicablePredicatesForResource(store: N3.Store, subjectIri: string): string[] {
  const directPredicates = getSubjectQuads(store, subjectIri).map((quad) => quad.predicate.value);
  const typeIris = getNamedNodeValues(store, subjectIri, RDF.type);
  const domainPredicates = typeIris.flatMap((typeIri) => (
    store
      .getQuads(null, N3.DataFactory.namedNode(RDFS.domain), N3.DataFactory.namedNode(typeIri), null)
      .filter((quad) => quad.subject.termType === 'NamedNode')
      .map((quad) => quad.subject.value)
  ));

  return Array.from(new Set([...directPredicates, ...domainPredicates]));
}

export function getShaclXoneClassIris(store: N3.Store, xoneList: N3.Term): string[] {
  return readRdfList(store, xoneList)
    .map((shapeNode) => {
      if (shapeNode.termType === 'NamedNode') {
        return shapeNode.value;
      }

      return store.getQuads(shapeNode, SH.class, null, null)
        .find((quad) => quad.object.termType === 'NamedNode')
        ?.object.value;
    })
    .filter((classIri): classIri is string => Boolean(classIri));
}

export function getShaclXoneDimensions(
  store: N3.Store,
  getDisplayLabel: (iri: string) => string,
): ShaclXoneDimension[] {
  return store
    .getQuads(null, SH.xone, null, null)
    .map((quad) => getShaclXoneClassIris(store, quad.object))
    .filter((classIris) => classIris.length > 1)
    .map((classIris, sourceIndex) => {
      const sortedClassIris = [...classIris].sort((left, right) =>
        getDisplayLabel(left).localeCompare(getDisplayLabel(right)),
      );

      return {
        classIris: sortedClassIris,
        sourceIndex,
        sortLabel: getDisplayLabel(sortedClassIris[0]),
      };
    })
    .sort((left, right) => (
      left.sortLabel.localeCompare(right.sortLabel) || left.sourceIndex - right.sourceIndex
    ));
}
