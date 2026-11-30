import * as N3 from 'n3';
import type { RespecterDocumentationState } from '../documentation/respecter';
import { splitMultilineValues } from '../documentation/respecter';
import { DCT, OWL, RDF, RDFS, SCHEMA, SH, VANN, XSD } from '../rdf/constants';
import { compactIri } from '../rdf/semanticQueries';

const RESPECTER_METADATA_PREDICATES = [
  DCT.title,
  DCT.description,
  DCT.abstract,
  DCT.modified,
  DCT.creator,
  DCT.contributor,
  DCT.license,
  DCT.downloadURL,
  VANN.preferredNamespacePrefix,
  VANN.preferredNamespaceUri,
  SCHEMA.creativeWorkStatus,
  OWL.versionInfo,
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compactExactNamespaceIris(turtle: string, prefixes?: { [prefix: string]: string }): string {
  if (!prefixes) {
    return turtle;
  }

  return turtle
    .split('\n')
    .map((line) => {
      if (line.trimStart().startsWith('@prefix')) {
        return line;
      }

      return Object.entries(prefixes).reduce((current, [prefix, namespace]) => {
        const exactIriPattern = new RegExp(`<${escapeRegExp(namespace)}>`, 'g');
        return current.replace(exactIriPattern, `${prefix}:`);
      }, line);
    })
    .join('\n');
}

function addBaseDirective(turtle: string, baseIRI?: string): string {
  const trimmedBaseIri = baseIRI?.trim();
  if (!trimmedBaseIri) {
    return turtle;
  }

  return `@base <${trimmedBaseIri}> .\n${turtle}`;
}

function formatTurtleDocument(
  turtle: string,
  ontologySubjects: Set<string>,
  classSubjects: Set<string>,
  prefixes?: { [prefix: string]: string },
): string {
  const ontologySubjectLabels = new Set(Array.from(ontologySubjects).map((iri) => compactIri(iri, prefixes, 'angle')));
  const classSubjectLabels = new Set(Array.from(classSubjects).map((iri) => compactIri(iri, prefixes, 'angle')));
  const lines = turtle.trimEnd().split('\n');
  const formattedLines: string[] = [];
  let insertedOntologySection = false;
  let insertedClassSection = false;

  lines.forEach((line) => {
    const trimmedLine = line.trim();
    const firstToken = trimmedLine.split(/\s+/)[0];
    const isDirective = trimmedLine.startsWith('@base') || trimmedLine.startsWith('@prefix');

    if (!insertedOntologySection && ontologySubjectLabels.has(firstToken)) {
      if (formattedLines[formattedLines.length - 1] !== '') {
        formattedLines.push('');
      }
      formattedLines.push('# ontology description');
      insertedOntologySection = true;
    }

    if (!insertedClassSection && classSubjectLabels.has(firstToken)) {
      if (formattedLines[formattedLines.length - 1] !== '') {
        formattedLines.push('');
      }
      formattedLines.push('# Class definitions');
      insertedClassSection = true;
    }

    formattedLines.push(line);

    if (!isDirective && trimmedLine.endsWith('.')) {
      formattedLines.push('');
    }
  });

  return `${formattedLines.join('\n').trimEnd()}\n`;
}

export type GraphPatch = {
  add?: N3.Quad[];
  remove?: N3.Quad[];
};

export interface LiteralValue {
  value: string;
  language: string;
}

export interface ClassDraft {
  iri: string;
  parentIri: string;
  label: string;
  comment: string;
  definedByIri?: string;
  memberOfIri?: string;
}

export interface PropertyDraft {
  iri: string;
  parentIri?: string;
  label: string;
  comment: string;
  definedByIri?: string;
  memberOfIri?: string;
}

export class GraphEngine {
  private store: N3.Store;
  private orderedClasses: string[] = [];
  private orderedProperties: Map<string, string[]> = new Map();
  private labelProperties: Set<string> = new Set([RDFS.label]);

  constructor() {
    this.store = new N3.Store();
  }

  /**
   * Parse a Turtle string into the store, replacing existing content.
   */
  public async loadTurtle(turtleStr: string): Promise<void> {
    const parser = new N3.Parser();
    const quads = parser.parse(turtleStr);

    // Clear and load new quads
    this.store = new N3.Store();
    this.store.addQuads(quads);
    this.rebuildIndexes();

  }

  private rebuildIndexes(): void {
    const quads = this.store.getQuads(null, null, null, null);
    this.orderedClasses = [];
    this.orderedProperties = new Map();
    this.labelProperties = new Set([RDFS.label]);
    const seenClasses = new Set<string>();
    const subclassParents = new Map<string, Set<string>>();
    const subpropertyParents = new Map<string, Set<string>>();

    quads.forEach(quad => {
      if (quad.predicate.value === RDFS.subClassOf) {
        const child = quad.subject.value;
        const parent = quad.object.value;

        if (!subclassParents.has(child)) {
          subclassParents.set(child, new Set());
        }

        subclassParents.get(child)!.add(parent);
      }

      if (quad.predicate.value === RDFS.subPropertyOf) {
        const child = quad.subject.value;
        const parent = quad.object.value;

        if (!subpropertyParents.has(child)) {
          subpropertyParents.set(child, new Set());
        }

        subpropertyParents.get(child)!.add(parent);
      }
    });

    const isRdfsClassType = (typeIri: string, visited = new Set<string>()): boolean => {
      if (typeIri === RDFS.Class || typeIri === OWL.Class) {
        return true;
      }

      if (visited.has(typeIri)) {
        return false;
      }

      visited.add(typeIri);

      const parents = subclassParents.get(typeIri);
      if (!parents) {
        return false;
      }

      return Array.from(parents).some(parent => isRdfsClassType(parent, visited));
    };

    const isRdfsLabelProperty = (propertyIri: string, visited = new Set<string>()): boolean => {
      if (propertyIri === RDFS.label) {
        return true;
      }

      if (visited.has(propertyIri)) {
        return false;
      }

      visited.add(propertyIri);

      const parents = subpropertyParents.get(propertyIri);
      if (!parents) {
        return false;
      }

      return Array.from(parents).some(parent => isRdfsLabelProperty(parent, visited));
    };

    quads.forEach(quad => {
      if (isRdfsLabelProperty(quad.predicate.value)) {
        this.labelProperties.add(quad.predicate.value);
      }
    });

    quads.forEach(quad => {
      const subj = quad.subject.value;
      const pred = quad.predicate.value;
      const obj = quad.object.value;

      // Track classes
      if (pred === RDF.type && isRdfsClassType(obj)) {
        if (!seenClasses.has(subj)) {
          seenClasses.add(subj);
          this.orderedClasses.push(subj);
        }
      }

      // Track properties (anything that's not rdf:type or a known label property)
      if (pred !== RDF.type && !this.labelProperties.has(pred)) {
        if (!this.orderedProperties.has(subj)) {
          this.orderedProperties.set(subj, []);
        }
        // Only push if not already present to avoid duplicates if same property defined multiple times
        if (!this.orderedProperties.get(subj)!.includes(pred)) {
          this.orderedProperties.get(subj)!.push(pred);
        }
      }
    });
  }

  /**
   * Serialize the current store to Turtle.
   */
  public serializeTurtle(baseIRI?: string, prefixes?: { [prefix: string]: string }): string {
    const writer = new N3.Writer({ prefixes });
    const quads = this.store.getQuads(null, null, null, null);
    const ontologySubjects = new Set(
      this.store
        .getQuads(null, N3.DataFactory.namedNode(RDF.type), N3.DataFactory.namedNode(OWL.Ontology), null)
        .map((quad) => quad.subject.value),
    );
    const classSubjects = new Set(this.orderedClasses);
    const getSubjectRank = (subjectIri: string): number => {
      if (ontologySubjects.has(subjectIri)) {
        return 0;
      }

      if (classSubjects.has(subjectIri)) {
        return 1;
      }

      return 2;
    };
    const orderedQuads = [...quads].sort((left, right) => (
      getSubjectRank(left.subject.value) - getSubjectRank(right.subject.value)
    ));
    writer.addQuads(orderedQuads);
    
    let result = '';
    writer.end((error, res) => {
      if (!error && res) {
        const compactedTurtle = compactExactNamespaceIris(res, prefixes);
        result = formatTurtleDocument(
          addBaseDirective(compactedTurtle, baseIRI),
          ontologySubjects,
          classSubjects,
          prefixes,
        );
      }
    });
    return result;
  }

  public serializeSubjectTurtle(subjectIri: string, baseIRI?: string, prefixes?: { [prefix: string]: string }): string {
    const writer = new N3.Writer({ prefixes });
    writer.addQuads(this.store.getQuads(N3.DataFactory.namedNode(subjectIri), null, null, null));

    let result = '';
    writer.end((error, res) => {
      if (!error && res) {
        result = addBaseDirective(compactExactNamespaceIris(res, prefixes), baseIRI);
      }
    });
    return result;
  }

  /**
   * Apply a patch to the graph.
   */
  public applyPatch(patch: GraphPatch): void {
    if (patch.remove) {
      this.store.removeQuads(patch.remove);
    }
    if (patch.add) {
      this.store.addQuads(patch.add);
    }
    this.rebuildIndexes();
  }

  public resourceExists(iri: string): boolean {
    const node = N3.DataFactory.namedNode(iri);

    return (
      this.store.getQuads(node, null, null, null).length > 0 ||
      this.store.getQuads(null, null, node, null).length > 0 ||
      this.store.getQuads(null, node, null, null).length > 0
    );
  }

  public getLiteralValue(subjectIri: string, predicateIri: string): string {
    return this.getLiteralDetails(subjectIri, predicateIri).value;
  }

  public getLiteralDetails(subjectIri: string, predicateIri: string): LiteralValue {
    const literal = this.store
      .getQuads(N3.DataFactory.namedNode(subjectIri), N3.DataFactory.namedNode(predicateIri), null, null)
      .find((quad) => quad.object.termType === 'Literal')
      ?.object;

    if (!literal || literal.termType !== 'Literal') {
      return { value: '', language: '' };
    }

    return {
      value: literal.value,
      language: literal.language,
    };
  }

  public getLiteralValues(subjectIri: string, predicateIri: string): LiteralValue[] {
    return this.store
      .getQuads(N3.DataFactory.namedNode(subjectIri), N3.DataFactory.namedNode(predicateIri), null, null)
      .filter((quad) => quad.object.termType === 'Literal')
      .map((quad) => ({
        value: quad.object.value,
        language: quad.object.termType === 'Literal' ? quad.object.language : '',
      }));
  }

  public setLiteralValue(subjectIri: string, predicateIri: string, value: string, language = ''): void {
    this.setLiteralValues(subjectIri, predicateIri, [{ value, language }]);
  }

  public setLiteralValues(subjectIri: string, predicateIri: string, values: LiteralValue[]): void {
    const subject = N3.DataFactory.namedNode(subjectIri);
    const predicate = N3.DataFactory.namedNode(predicateIri);
    this.store.removeQuads(this.store.getQuads(subject, predicate, null, null));

    values.forEach(({ value, language }) => {
      const trimmedValue = value.trim();
      const trimmedLanguage = language.trim();
      if (!trimmedValue) {
        return;
      }

      this.store.addQuad(
        subject,
        predicate,
        trimmedLanguage
          ? N3.DataFactory.literal(trimmedValue, trimmedLanguage)
          : N3.DataFactory.literal(trimmedValue),
      );
    });

    this.rebuildIndexes();
  }

  public getNamedNodeValues(subjectIri: string, predicateIri: string): string[] {
    return this.store
      .getQuads(N3.DataFactory.namedNode(subjectIri), N3.DataFactory.namedNode(predicateIri), null, null)
      .filter((quad) => quad.object.termType === 'NamedNode')
      .map((quad) => quad.object.value);
  }

  public setNamedNodeValues(subjectIri: string, predicateIri: string, objectIris: string[]): void {
    const subject = N3.DataFactory.namedNode(subjectIri);
    const predicate = N3.DataFactory.namedNode(predicateIri);
    this.store.removeQuads(this.store.getQuads(subject, predicate, null, null));
    Array.from(new Set(objectIris.filter(Boolean))).forEach((objectIri) => {
      this.store.addQuad(subject, predicate, N3.DataFactory.namedNode(objectIri));
    });
    this.rebuildIndexes();
  }

  public setShaclPropertyShapeOrders(updates: { propertyShapeId: string; order: number }[]): void {
    const subjectsById = new Map<string, N3.Quad_Subject>();

    this.store.getQuads(null, null, null, null).forEach((quad) => {
      subjectsById.set(quad.subject.id, quad.subject);
    });

    updates.forEach(({ propertyShapeId, order }) => {
      const subject = subjectsById.get(propertyShapeId);
      if (!subject) {
        return;
      }

      const predicate = N3.DataFactory.namedNode(SH.order);
      this.store.removeQuads(this.store.getQuads(subject, predicate, null, null));
      this.store.addQuad(
        subject,
        predicate,
        N3.DataFactory.literal(String(order), N3.DataFactory.namedNode(XSD.decimal)),
      );
    });

    this.rebuildIndexes();
  }

  public getClassParents(classIri: string): string[] {
    return this.store
      .getQuads(N3.DataFactory.namedNode(classIri), N3.DataFactory.namedNode(RDFS.subClassOf), null, null)
      .filter((quad) => quad.object.termType === 'NamedNode')
      .map((quad) => quad.object.value);
  }

  public getClassChildren(parentIri: string): string[] {
    return this.store
      .getQuads(null, N3.DataFactory.namedNode(RDFS.subClassOf), N3.DataFactory.namedNode(parentIri), null)
      .filter((quad) => quad.subject.termType === 'NamedNode')
      .map((quad) => quad.subject.value);
  }

  public setClassParent(classIri: string, parentIri: string): void {
    this.setClassParents(classIri, [parentIri]);
  }

  public setClassParents(classIri: string, parentIris: string[]): void {
    const subject = N3.DataFactory.namedNode(classIri);
    const predicate = N3.DataFactory.namedNode(RDFS.subClassOf);
    this.store.removeQuads(this.store.getQuads(subject, predicate, null, null));
    Array.from(new Set(parentIris.filter(Boolean))).forEach((parentIri) => {
      this.store.addQuad(subject, predicate, N3.DataFactory.namedNode(parentIri));
    });
    this.rebuildIndexes();
  }

  public getPropertyParents(propertyIri: string): string[] {
    return this.store
      .getQuads(N3.DataFactory.namedNode(propertyIri), N3.DataFactory.namedNode(RDFS.subPropertyOf), null, null)
      .filter((quad) => quad.object.termType === 'NamedNode')
      .map((quad) => quad.object.value);
  }

  public getPropertyChildren(parentIri: string): string[] {
    return this.store
      .getQuads(null, N3.DataFactory.namedNode(RDFS.subPropertyOf), N3.DataFactory.namedNode(parentIri), null)
      .filter((quad) => quad.subject.termType === 'NamedNode')
      .map((quad) => quad.subject.value);
  }

  public setPropertyParents(propertyIri: string, parentIris: string[]): void {
    this.setNamedNodeValues(propertyIri, RDFS.subPropertyOf, parentIris);
  }

  public addClass(draft: ClassDraft): void {
    const subject = N3.DataFactory.namedNode(draft.iri);

    this.store.addQuad(subject, N3.DataFactory.namedNode(RDF.type), N3.DataFactory.namedNode(RDFS.Class));
    this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.subClassOf), N3.DataFactory.namedNode(draft.parentIri));
    this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.label), N3.DataFactory.literal(draft.label));
    this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.comment), N3.DataFactory.literal(draft.comment));

    if (draft.definedByIri) {
      this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.isDefinedBy), N3.DataFactory.namedNode(draft.definedByIri));
    }

    if (draft.memberOfIri) {
      this.store.addQuad(subject, N3.DataFactory.namedNode(DCT.isPartOf), N3.DataFactory.namedNode(draft.memberOfIri));
    }

    this.rebuildIndexes();
  }

  public addProperty(draft: PropertyDraft): void {
    const subject = N3.DataFactory.namedNode(draft.iri);

    this.store.addQuad(subject, N3.DataFactory.namedNode(RDF.type), N3.DataFactory.namedNode(RDF.Property));
    this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.label), N3.DataFactory.literal(draft.label));
    this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.comment), N3.DataFactory.literal(draft.comment));

    if (draft.parentIri) {
      this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.subPropertyOf), N3.DataFactory.namedNode(draft.parentIri));
    }

    if (draft.definedByIri) {
      this.store.addQuad(subject, N3.DataFactory.namedNode(RDFS.isDefinedBy), N3.DataFactory.namedNode(draft.definedByIri));
    }

    if (draft.memberOfIri) {
      this.store.addQuad(subject, N3.DataFactory.namedNode(DCT.isPartOf), N3.DataFactory.namedNode(draft.memberOfIri));
    }

    this.rebuildIndexes();
  }

  public cloneClass(sourceIri: string, targetIri: string, targetLabel: string): void {
    const source = N3.DataFactory.namedNode(sourceIri);
    const target = N3.DataFactory.namedNode(targetIri);
    const copiedQuads = this.store
      .getQuads(source, null, null, null)
      .filter((quad) => quad.predicate.value !== RDFS.label && quad.predicate.value !== RDFS.comment)
      .map((quad) => N3.DataFactory.quad(target, quad.predicate, quad.object, quad.graph));

    this.store.addQuads(copiedQuads);
    this.store.addQuad(target, N3.DataFactory.namedNode(RDFS.label), N3.DataFactory.literal(targetLabel));
    this.store.addQuad(target, N3.DataFactory.namedNode(RDFS.comment), N3.DataFactory.literal(`A description of ${targetLabel}`));
    this.rebuildIndexes();
  }

  public cloneProperty(sourceIri: string, targetIri: string, targetLabel: string): void {
    const source = N3.DataFactory.namedNode(sourceIri);
    const target = N3.DataFactory.namedNode(targetIri);
    const copiedQuads = this.store
      .getQuads(source, null, null, null)
      .filter((quad) => quad.predicate.value !== RDFS.label && quad.predicate.value !== RDFS.comment)
      .map((quad) => N3.DataFactory.quad(target, quad.predicate, quad.object, quad.graph));

    this.store.addQuads(copiedQuads);
    this.store.addQuad(target, N3.DataFactory.namedNode(RDFS.label), N3.DataFactory.literal(targetLabel));
    this.store.addQuad(target, N3.DataFactory.namedNode(RDFS.comment), N3.DataFactory.literal(`A description of ${targetLabel}`));
    this.rebuildIndexes();
  }

  public renameResource(oldIri: string, newIri: string): void {
    const oldNode = N3.DataFactory.namedNode(oldIri);
    const newNode = N3.DataFactory.namedNode(newIri);
    const affectedQuads = this.store.getQuads(null, null, null, null)
      .filter((quad) => (
        quad.subject.equals(oldNode) ||
        quad.predicate.equals(oldNode) ||
        quad.object.equals(oldNode) ||
        quad.graph.equals(oldNode)
      ));

    const renamedQuads = affectedQuads.map((quad) => N3.DataFactory.quad(
      quad.subject.equals(oldNode) ? newNode : quad.subject,
      quad.predicate.equals(oldNode) ? newNode : quad.predicate,
      quad.object.equals(oldNode) ? newNode : quad.object,
      quad.graph.equals(oldNode) ? newNode : quad.graph,
    ));

    this.store.removeQuads(affectedQuads);
    this.store.addQuads(renamedQuads);
    this.rebuildIndexes();
  }

  public renameNamespace(oldNamespace: string, newNamespace: string): Map<string, string> {
    const trimmedOldNamespace = oldNamespace.trim();
    const trimmedNewNamespace = newNamespace.trim();
    const renamedIris = new Map<string, string>();

    if (!trimmedOldNamespace || !trimmedNewNamespace || trimmedOldNamespace === trimmedNewNamespace) {
      return renamedIris;
    }

    const allQuads = this.store.getQuads(null, null, null, null);
    allQuads.forEach((quad) => {
      [quad.subject, quad.predicate, quad.object, quad.graph].forEach((term) => {
        if (term.termType === 'NamedNode' && term.value.startsWith(trimmedOldNamespace)) {
          renamedIris.set(
            term.value,
            `${trimmedNewNamespace}${term.value.slice(trimmedOldNamespace.length)}`,
          );
        }
      });
    });

    if (renamedIris.size === 0) {
      return renamedIris;
    }

    const renameNamedNode = <T extends N3.Term>(term: T): T | N3.NamedNode => {
      if (term.termType === 'NamedNode' && renamedIris.has(term.value)) {
        return N3.DataFactory.namedNode(renamedIris.get(term.value)!);
      }

      return term;
    };

    const affectedQuads = allQuads.filter((quad) => (
      [quad.subject, quad.predicate, quad.object, quad.graph].some((term) => (
        term.termType === 'NamedNode' && renamedIris.has(term.value)
      ))
    ));
    const renamedQuads = affectedQuads.map((quad) => N3.DataFactory.quad(
      renameNamedNode(quad.subject),
      renameNamedNode(quad.predicate),
      renameNamedNode(quad.object),
      renameNamedNode(quad.graph),
    ));

    this.store.removeQuads(affectedQuads);
    this.store.addQuads(renamedQuads);
    this.rebuildIndexes();

    return renamedIris;
  }

  public deleteClass(classIri: string, mode: 'move-up' | 'delete-tree'): void {
    const classesToDelete = new Set<string>([classIri]);
    const collectChildren = (parentIri: string) => {
      this.getClassChildren(parentIri).forEach((childIri) => {
        if (!classesToDelete.has(childIri)) {
          classesToDelete.add(childIri);
          collectChildren(childIri);
        }
      });
    };

    if (mode === 'delete-tree') {
      collectChildren(classIri);
    }

    const deletedNodes = Array.from(classesToDelete).map((iri) => N3.DataFactory.namedNode(iri));
    const shouldRemoveQuad = (quad: N3.Quad) => deletedNodes.some((node) => (
      quad.subject.equals(node) ||
      quad.object.equals(node) ||
      quad.predicate.equals(node)
    ));

    const parents = this.getClassParents(classIri).filter((parentIri) => !classesToDelete.has(parentIri));
    const replacementParents = parents.length > 0 ? parents : [RDFS.Class];
    const childIrisToMove = mode === 'move-up'
      ? this.getClassChildren(classIri).filter((childIri) => !classesToDelete.has(childIri))
      : [];

    this.store.removeQuads(this.store.getQuads(null, null, null, null).filter(shouldRemoveQuad));

    childIrisToMove.forEach((childIri) => {
      replacementParents.forEach((parentIri) => {
        this.store.addQuad(
          N3.DataFactory.namedNode(childIri),
          N3.DataFactory.namedNode(RDFS.subClassOf),
          N3.DataFactory.namedNode(parentIri),
        );
      });
    });

    this.rebuildIndexes();
  }

  public deleteProperty(propertyIri: string, mode: 'move-up' | 'delete-tree'): void {
    const propertiesToDelete = new Set<string>([propertyIri]);
    const collectChildren = (parentIri: string) => {
      this.getPropertyChildren(parentIri).forEach((childIri) => {
        if (!propertiesToDelete.has(childIri)) {
          propertiesToDelete.add(childIri);
          collectChildren(childIri);
        }
      });
    };

    if (mode === 'delete-tree') {
      collectChildren(propertyIri);
    }

    const deletedNodes = Array.from(propertiesToDelete).map((iri) => N3.DataFactory.namedNode(iri));
    const shouldRemoveQuad = (quad: N3.Quad) => deletedNodes.some((node) => (
      quad.subject.equals(node) ||
      quad.object.equals(node) ||
      quad.predicate.equals(node)
    ));
    const replacementParents = this.getPropertyParents(propertyIri)
      .filter((parentIri) => !propertiesToDelete.has(parentIri));
    const childIrisToMove = mode === 'move-up'
      ? this.getPropertyChildren(propertyIri).filter((childIri) => !propertiesToDelete.has(childIri))
      : [];

    this.store.removeQuads(this.store.getQuads(null, null, null, null).filter(shouldRemoveQuad));

    childIrisToMove.forEach((childIri) => {
      replacementParents.forEach((parentIri) => {
        this.store.addQuad(
          N3.DataFactory.namedNode(childIri),
          N3.DataFactory.namedNode(RDFS.subPropertyOf),
          N3.DataFactory.namedNode(parentIri),
        );
      });
    });

    this.rebuildIndexes();
  }

  public syncRespecterOntologyMetadata(
    previousGraphIri: string,
    graphIri: string,
    version: string,
    status: string,
    documentation: RespecterDocumentationState,
  ): void {
    const ontologySubjects = this.store
      .getQuads(null, N3.DataFactory.namedNode(RDF.type), N3.DataFactory.namedNode(OWL.Ontology), null)
      .map((quad) => quad.subject.value);
    const subjectsToClear = new Set([
      ...ontologySubjects,
      previousGraphIri,
      graphIri,
    ].filter(Boolean));

    subjectsToClear.forEach((subjectIri) => {
      const subject = N3.DataFactory.namedNode(subjectIri);
      RESPECTER_METADATA_PREDICATES.forEach((predicateIri) => {
        this.store.removeQuads(this.store.getQuads(subject, N3.DataFactory.namedNode(predicateIri), null, null));
      });
      this.store.removeQuads(this.store.getQuads(subject, N3.DataFactory.namedNode(RDF.type), N3.DataFactory.namedNode(OWL.Ontology), null));
    });

    if (!graphIri) {
      return;
    }

    const subject = N3.DataFactory.namedNode(graphIri);
    const addLiteral = (predicateIri: string, value: string, datatypeIri: string = XSD.string) => {
      const trimmedValue = value.trim();
      if (!trimmedValue) {
        return;
      }

      this.store.addQuad(
        subject,
        N3.DataFactory.namedNode(predicateIri),
        N3.DataFactory.literal(trimmedValue, N3.DataFactory.namedNode(datatypeIri)),
      );
    };

    const addNamedNodeOrLiteral = (predicateIri: string, value: string) => {
      const trimmedValue = value.trim();
      if (!trimmedValue) {
        return;
      }

      const object = /^https?:\/\//.test(trimmedValue)
        ? N3.DataFactory.namedNode(trimmedValue)
        : N3.DataFactory.literal(trimmedValue);

      this.store.addQuad(subject, N3.DataFactory.namedNode(predicateIri), object);
    };

    this.store.addQuad(subject, N3.DataFactory.namedNode(RDF.type), N3.DataFactory.namedNode(OWL.Ontology));
    addLiteral(DCT.title, documentation.title);
    addLiteral(DCT.description, documentation.description);
    addLiteral(DCT.abstract, documentation.abstract);
    addLiteral(DCT.modified, documentation.modified, XSD.date);
    addLiteral(OWL.versionInfo, version);
    addLiteral(SCHEMA.creativeWorkStatus, status);
    addLiteral(VANN.preferredNamespacePrefix, documentation.preferredNamespacePrefix);
    addLiteral(VANN.preferredNamespaceUri, documentation.preferredNamespaceUri);
    addNamedNodeOrLiteral(DCT.license, documentation.licenseIri);
    addNamedNodeOrLiteral(DCT.downloadURL, documentation.downloadUrl);

    splitMultilineValues(documentation.creators).forEach((creator) => addLiteral(DCT.creator, creator));
    splitMultilineValues(documentation.contributors).forEach((contributor) => addLiteral(DCT.contributor, contributor));
  }

  /**
   * Expose raw store for querying components (e.g., Express-G renderer).
   */
  public getStore(): N3.Store {
    return this.store;
  }

  public getOrderedClasses(): string[] {
    return this.orderedClasses;
  }

  public getOrderedProperties(classIri: string): string[] {
    return this.orderedProperties.get(classIri) || [];
  }

  public getDisplayLabel(term: N3.Term | string): string {
    if (typeof term !== 'string' && term.termType === 'Literal') {
      return term.value;
    }

    const iri = typeof term === 'string' ? term : term.value;
    const preferredLabelPropertyIris = Array.from(this.labelProperties)
      .filter((labelPropertyIri) => labelPropertyIri !== RDFS.label)
      .sort((left, right) => left.localeCompare(right));
    const labelPropertyIris = [...preferredLabelPropertyIris, RDFS.label];

    for (const labelPropertyIri of labelPropertyIris) {
      const preferredLabel = this.getPreferredLabelLiteral(iri, labelPropertyIri);
      if (preferredLabel) {
        return preferredLabel;
      }
    }

    return iri;
  }

  public isLabelProperty(propertyIri: string): boolean {
    return this.labelProperties.has(propertyIri);
  }

  private getPreferredLabelLiteral(subjectIri: string, labelPropertyIri: string): string {
    const labelQuads = this.store
      .getQuads(
        N3.DataFactory.namedNode(subjectIri),
        N3.DataFactory.namedNode(labelPropertyIri),
        null,
        null,
      )
      .filter(quad => quad.object.termType === 'Literal');

    return labelQuads
      .sort((left, right) => {
        const leftLiteral = left.object;
        const rightLiteral = right.object;

        if (leftLiteral.termType !== 'Literal' || rightLiteral.termType !== 'Literal') {
          return 0;
        }

        const leftLanguageRank = leftLiteral.language === 'en'
          ? 0
          : leftLiteral.language === ''
            ? 1
            : 2;
        const rightLanguageRank = rightLiteral.language === 'en'
          ? 0
          : rightLiteral.language === ''
            ? 1
            : 2;

        return (
          leftLanguageRank - rightLanguageRank ||
          leftLiteral.value.localeCompare(rightLiteral.value) ||
          leftLiteral.language.localeCompare(rightLiteral.language)
        );
      })
      .find(quad => quad.object.termType === 'Literal')
      ?.object.value || '';
  }
}
