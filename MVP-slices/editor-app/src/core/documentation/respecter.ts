export interface RespecterDocumentationState {
  title: string;
  description: string;
  abstract: string;
  modified: string;
  creators: string;
  contributors: string;
  licenseIri: string;
  downloadUrl: string;
  preferredNamespacePrefix: string;
  preferredNamespaceUri: string;
}

export interface RespecterConfigState {
  ontologyUriBase: string;
  ontologySeparator: string;
  classTypeIri: string;
  propertyTypeIri: string;
  enumerationTypeIri: string;
  labelPredicateIri: string;
  definitionPredicateIri: string;
  examplePredicateIri: string;
}

export interface LicenseOption {
  name: string;
  url: string;
}

export const LICENSE_OPTIONS: LicenseOption[] = [
  { name: 'MIT License', url: 'https://spdx.org/licenses/MIT.html' },
  { name: 'Apache License 2.0', url: 'https://spdx.org/licenses/Apache-2.0.html' },
  { name: 'BSD 2-Clause License', url: 'https://spdx.org/licenses/BSD-2-Clause.html' },
  { name: 'BSD 3-Clause License', url: 'https://spdx.org/licenses/BSD-3-Clause.html' },
  { name: 'Mozilla Public License 2.0', url: 'https://spdx.org/licenses/MPL-2.0.html' },
  { name: 'GNU GPL 3.0 only', url: 'https://spdx.org/licenses/GPL-3.0-only.html' },
  { name: 'GNU LGPL 3.0 only', url: 'https://spdx.org/licenses/LGPL-3.0-only.html' },
  { name: 'Creative Commons Attribution 4.0', url: 'https://spdx.org/licenses/CC-BY-4.0.html' },
  { name: 'Creative Commons Zero 1.0', url: 'https://spdx.org/licenses/CC0-1.0.html' },
];

export const DEFAULT_LICENSE_URL = LICENSE_OPTIONS[0].url;

export const DEFAULT_RESPECTER_DOCUMENTATION: RespecterDocumentationState = {
  title: '',
  description: '',
  abstract: '',
  modified: '',
  creators: '',
  contributors: '',
  licenseIri: DEFAULT_LICENSE_URL,
  downloadUrl: '',
  preferredNamespacePrefix: '',
  preferredNamespaceUri: '',
};

export const DEFAULT_RESPECTER_CONFIG: RespecterConfigState = {
  ontologyUriBase: 'https://example.org/ns/instance',
  ontologySeparator: '#',
  classTypeIri: 'http://www.w3.org/2000/01/rdf-schema#Class',
  propertyTypeIri: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#Property',
  enumerationTypeIri: 'http://schema.org/Enumeration',
  labelPredicateIri: 'http://www.w3.org/2000/01/rdf-schema#label',
  definitionPredicateIri: 'http://www.w3.org/2000/01/rdf-schema#comment',
  examplePredicateIri: '',
};

export function splitMultilineValues(value: string): string[] {
  return value
    .split('\n')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function iriYamlValue(iri: string): string {
  return `<${iri.trim()}>`;
}

function yamlString(value: string): string {
  return JSON.stringify(value);
}

export function buildRespecterConfigYaml(
  config: RespecterConfigState,
  prefixes: Record<string, string>,
): string {
  const prefixLines = Object.entries(prefixes)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([prefix, namespace]) => `  ${prefix}: ${iriYamlValue(namespace)}`)
    .join('\n');

  return [
    'ontology:',
    `  uri_base: ${yamlString(config.ontologyUriBase)}`,
    `  separator: ${yamlString(config.ontologySeparator)}`,
    '',
    'type:',
    `  class: ${iriYamlValue(config.classTypeIri)}`,
    `  property: ${iriYamlValue(config.propertyTypeIri)}`,
    `  enumeration: ${iriYamlValue(config.enumerationTypeIri)}`,
    '',
    'predicate:',
    `  definition: ${iriYamlValue(config.definitionPredicateIri)}`,
    `  label: ${iriYamlValue(config.labelPredicateIri)}`,
    config.examplePredicateIri.trim()
      ? `  example: ${iriYamlValue(config.examplePredicateIri)}`
      : '',
    '',
    'prefix:',
    prefixLines,
    '',
  ].join('\n');
}
