import { RDFS } from '../../core/rdf/constants';
import { compactIri } from '../../core/rdf/semanticQueries';
import { useEditorStore } from '../../core/state/useEditorStore';
import { ResourceForm, type LiteralFieldConfig, type ReferenceFieldConfig } from './ResourceForm';

const literalFields: LiteralFieldConfig[] = [
  {
    predicateIri: RDFS.label,
    label: 'rdfs:label',
    placeholder: 'Anything @en',
    fallbackLanguage: 'en',
  },
  {
    predicateIri: RDFS.comment,
    label: 'rdfs:comment',
    placeholder: 'A description @en',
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

export function ClassForm({ iri }: { iri: string }) {
  const graphEngine = useEditorStore((state) => state.graphEngine);
  const context = useEditorStore((state) => state.context);

  const classOptions = Array.from(new Set([
    RDFS.Class,
    ...graphEngine.getOrderedClasses().filter((classIri) => classIri !== iri),
  ])).map((classIri) => ({
    iri: classIri,
    label: getOptionLabel(classIri, graphEngine, context.prefixes),
  }));

  const referenceFields: ReferenceFieldConfig[] = [
    {
      predicateIri: RDFS.subClassOf,
      label: 'rdfs:subClassOf',
      options: classOptions,
      fallbackValue: RDFS.Class,
      disabled: iri === RDFS.Class || iri === RDFS.Resource,
      removeDisabled: (rows) => rows.length === 1,
    },
  ];

  return (
    <ResourceForm
      iri={iri}
      resourceType="class"
      title="Class"
      sectionTitle="Class Attributes"
      isProtected={iri === RDFS.Class || iri === RDFS.Resource}
      protectedMessage="System classes cannot be renamed."
      showLocalNameInput={false}
      literalFields={literalFields}
      referenceFields={referenceFields}
    />
  );
}
