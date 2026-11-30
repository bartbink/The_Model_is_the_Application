export const RDF = {
  namespace: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
  type: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type',
  Property: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#Property',
  first: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#first',
  rest: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#rest',
  nil: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#nil',
} as const;

export const RDFS = {
  namespace: 'http://www.w3.org/2000/01/rdf-schema#',
  Resource: 'http://www.w3.org/2000/01/rdf-schema#Resource',
  Class: 'http://www.w3.org/2000/01/rdf-schema#Class',
  label: 'http://www.w3.org/2000/01/rdf-schema#label',
  comment: 'http://www.w3.org/2000/01/rdf-schema#comment',
  seeAlso: 'http://www.w3.org/2000/01/rdf-schema#seeAlso',
  isDefinedBy: 'http://www.w3.org/2000/01/rdf-schema#isDefinedBy',
  subClassOf: 'http://www.w3.org/2000/01/rdf-schema#subClassOf',
  subPropertyOf: 'http://www.w3.org/2000/01/rdf-schema#subPropertyOf',
  domain: 'http://www.w3.org/2000/01/rdf-schema#domain',
  range: 'http://www.w3.org/2000/01/rdf-schema#range',
  member: 'http://www.w3.org/2000/01/rdf-schema#member',
} as const;

export const OWL = {
  namespace: 'http://www.w3.org/2002/07/owl#',
  Class: 'http://www.w3.org/2002/07/owl#Class',
  Ontology: 'http://www.w3.org/2002/07/owl#Ontology',
  versionInfo: 'http://www.w3.org/2002/07/owl#versionInfo',
} as const;

export const SH = {
  namespace: 'http://www.w3.org/ns/shacl#',
  NodeShape: 'http://www.w3.org/ns/shacl#NodeShape',
  PropertyShape: 'http://www.w3.org/ns/shacl#PropertyShape',
  targetClass: 'http://www.w3.org/ns/shacl#targetClass',
  property: 'http://www.w3.org/ns/shacl#property',
  path: 'http://www.w3.org/ns/shacl#path',
  minCount: 'http://www.w3.org/ns/shacl#minCount',
  maxCount: 'http://www.w3.org/ns/shacl#maxCount',
  datatype: 'http://www.w3.org/ns/shacl#datatype',
  class: 'http://www.w3.org/ns/shacl#class',
  in: 'http://www.w3.org/ns/shacl#in',
  nodeKind: 'http://www.w3.org/ns/shacl#nodeKind',
  name: 'http://www.w3.org/ns/shacl#name',
  description: 'http://www.w3.org/ns/shacl#description',
  group: 'http://www.w3.org/ns/shacl#group',
  order: 'http://www.w3.org/ns/shacl#order',
  PropertyGroup: 'http://www.w3.org/ns/shacl#PropertyGroup',
  Literal: 'http://www.w3.org/ns/shacl#Literal',
  IRI: 'http://www.w3.org/ns/shacl#IRI',
  xone: 'http://www.w3.org/ns/shacl#xone',
} as const;

export const XSD = {
  namespace: 'http://www.w3.org/2001/XMLSchema#',
  string: 'http://www.w3.org/2001/XMLSchema#string',
  boolean: 'http://www.w3.org/2001/XMLSchema#boolean',
  integer: 'http://www.w3.org/2001/XMLSchema#integer',
  decimal: 'http://www.w3.org/2001/XMLSchema#decimal',
  date: 'http://www.w3.org/2001/XMLSchema#date',
  dateTime: 'http://www.w3.org/2001/XMLSchema#dateTime',
} as const;

export const DCT = {
  namespace: 'http://purl.org/dc/terms/',
  title: 'http://purl.org/dc/terms/title',
  description: 'http://purl.org/dc/terms/description',
  abstract: 'http://purl.org/dc/terms/abstract',
  modified: 'http://purl.org/dc/terms/modified',
  creator: 'http://purl.org/dc/terms/creator',
  contributor: 'http://purl.org/dc/terms/contributor',
  isPartOf: 'http://purl.org/dc/terms/isPartOf',
  license: 'http://purl.org/dc/terms/license',
  downloadURL: 'http://purl.org/dc/terms/downloadURL',
} as const;

export const VANN = {
  namespace: 'http://purl.org/vocab/vann/',
  preferredNamespacePrefix: 'http://purl.org/vocab/vann/preferredNamespacePrefix',
  preferredNamespaceUri: 'http://purl.org/vocab/vann/preferredNamespaceUri',
} as const;

export const SCHEMA = {
  namespace: 'http://schema.org/',
  creativeWorkStatus: 'http://schema.org/creativeWorkStatus',
} as const;

export const RDFS_SEED_PROPERTIES: readonly string[] = [
  RDFS.label,
  RDFS.comment,
  RDFS.seeAlso,
  RDFS.isDefinedBy,
  RDFS.subClassOf,
  RDFS.subPropertyOf,
  RDFS.domain,
  RDFS.range,
  RDFS.member,
];

export const RDFS_SEED_PARENT_BY_PROPERTY: Readonly<Record<string, string>> = {
  [RDFS.isDefinedBy]: RDFS.seeAlso,
};

export const COMMON_XSD_RANGE_IRIS: readonly string[] = [
  XSD.string,
  XSD.boolean,
  XSD.integer,
  XSD.decimal,
  XSD.date,
  XSD.dateTime,
];

export const SYSTEM_CLASS_IRIS: readonly string[] = [
  RDFS.Class,
  RDFS.Resource,
];

export const SYSTEM_PROPERTY_IRIS: readonly string[] = [
  RDF.Property,
  ...RDFS_SEED_PROPERTIES,
];
