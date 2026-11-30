import * as N3 from 'n3';
import { COMMON_XSD_RANGE_IRIS, RDF, RDFS, RDFS_SEED_PROPERTIES } from '../../core/rdf/constants';
import { compactIri } from '../../core/rdf/semanticQueries';
import { useEditorStore } from '../../core/state/useEditorStore';
import {
  ResourceForm,
  type LiteralFieldConfig,
  type ReferenceFieldConfig,
  type ReferenceOption,
} from './ResourceForm';

const literalFields: LiteralFieldConfig[] = [
  {
    predicateIri: RDFS.label,
    label: 'rdfs:label',
    placeholder: 'has part @en',
    fallbackLanguage: 'en',
  },
  {
    predicateIri: RDFS.comment,
    label: 'rdfs:comment',
    placeholder: 'A property description @en',
    fallbackLanguage: 'en',
  },
];

function getOptionLabel(
  iri: string,
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  prefixes: Record<string, string>,
): string {
  const displayLabel = graphEngine.getDisplayLabel(iri);
  return displayLabel === iri ? compactIri(iri, prefixes) : displayLabel;
}

function buildPropertyOptions(
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  prefixes: Record<string, string>,
  currentIri: string,
): ReferenceOption[] {
  const store = graphEngine.getStore();
  const propertyIris = new Set<string>([RDF.Property, ...RDFS_SEED_PROPERTIES]);

  store.getQuads(null, RDF.type, N3.DataFactory.namedNode(RDF.Property), null)
    .forEach((quad) => {
      if (quad.subject.termType === 'NamedNode') {
        propertyIris.add(quad.subject.value);
      }
    });

  store.getQuads(null, RDFS.subPropertyOf, null, null)
    .forEach((quad) => {
      if (quad.subject.termType === 'NamedNode') {
        propertyIris.add(quad.subject.value);
      }

      if (quad.object.termType === 'NamedNode') {
        propertyIris.add(quad.object.value);
      }
    });

  return Array.from(propertyIris)
    .filter((propertyIri) => propertyIri !== currentIri)
    .map((propertyIri) => ({
      iri: propertyIri,
      label: getOptionLabel(propertyIri, graphEngine, prefixes),
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

function buildClassOptions(
  graphEngine: ReturnType<typeof useEditorStore.getState>['graphEngine'],
  prefixes: Record<string, string>,
): ReferenceOption[] {
  return Array.from(new Set([
    RDFS.Resource,
    RDFS.Class,
    ...graphEngine.getOrderedClasses(),
  ]))
    .map((classIri) => ({
      iri: classIri,
      label: getOptionLabel(classIri, graphEngine, prefixes),
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

export function PropertyForm({ iri }: { iri: string }) {
  const graphEngine = useEditorStore((state) => state.graphEngine);
  const context = useEditorStore((state) => state.context);
  const isSystemProperty = iri === RDF.Property || RDFS_SEED_PROPERTIES.includes(iri);
  const propertyOptions = buildPropertyOptions(graphEngine, context.prefixes, iri);
  const classOptions = buildClassOptions(graphEngine, context.prefixes);
  const rangeOptions = [
    ...classOptions,
    ...COMMON_XSD_RANGE_IRIS.map((rangeIri) => ({
      iri: rangeIri,
      label: compactIri(rangeIri, context.prefixes),
    })),
  ];

  const referenceFields: ReferenceFieldConfig[] = [
    {
      predicateIri: RDFS.subPropertyOf,
      label: 'rdfs:subPropertyOf',
      options: propertyOptions,
      fallbackValue: RDF.Property,
      disabled: isSystemProperty,
      removeDisabled: (rows) => rows.length === 1,
      persistValues: (values) => values.filter((parentIri) => parentIri && parentIri !== RDF.Property),
    },
    {
      predicateIri: RDFS.domain,
      label: 'rdfs:domain',
      options: classOptions,
      emptyOptionLabel: 'No domain',
      fallbackValue: '',
      removeDisabled: (rows, value) => rows.length === 1 && !value,
    },
    {
      predicateIri: RDFS.range,
      label: 'rdfs:range',
      options: rangeOptions,
      emptyOptionLabel: 'No range',
      fallbackValue: '',
      removeDisabled: (rows, value) => rows.length === 1 && !value,
    },
  ];

  return (
    <ResourceForm
      iri={iri}
      resourceType="property"
      title="Property"
      sectionTitle="Property Attributes"
      isProtected={isSystemProperty}
      protectedMessage="Core properties cannot be renamed."
      showLocalNameInput
      literalFields={literalFields}
      referenceFields={referenceFields}
    />
  );
}
