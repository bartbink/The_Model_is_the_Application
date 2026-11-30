import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Download, Plus, Trash2, Clipboard, Save, FolderOpen } from 'lucide-react';
import { useEditorStore, type GraphContextState } from '../../core/state/useEditorStore';
import {
  DEFAULT_LICENSE_URL,
  LICENSE_OPTIONS,
  buildRespecterConfigYaml,
} from '../../core/documentation/respecter';

function isAbsoluteIri(value: string): boolean {
  if (!value.trim()) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

interface NativeSaveFileHandle {
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

type NativeSaveFilePicker = (options?: {
  id?: string;
  suggestedName?: string;
  types?: Array<{
    description: string;
    accept: Record<string, string[]>;
  }>;
}) => Promise<NativeSaveFileHandle>;

type NativeOpenFilePicker = (options?: {
  id?: string;
  multiple?: boolean;
  types?: Array<{
    description: string;
    accept: Record<string, string[]>;
  }>;
}) => Promise<FileSystemFileHandle[]>;

async function saveTextFile(
  filename: string,
  content: string,
  mimeType: string,
): Promise<'saved' | 'downloaded'> {
  const saveFilePicker = (window as Window & {
    showSaveFilePicker?: NativeSaveFilePicker;
  }).showSaveFilePicker;

  if (!saveFilePicker) {
    downloadTextFile(filename, content, mimeType);
    return 'downloaded';
  }

  const fileHandle = await saveFilePicker.call(window, {
    id: 'ontology-turtle-graph',
    suggestedName: filename,
    types: [
      {
        description: 'Turtle RDF graph',
        accept: {
          [mimeType]: ['.ttl'],
        },
      },
    ],
  });
  const writable = await fileHandle.createWritable();
  await writable.write(new Blob([content], { type: mimeType }));
  await writable.close();

  return 'saved';
}

function openTextFileWithInput(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ttl,text/turtle';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      try {
        resolve(await file.text());
      } catch (err) {
        reject(err);
      }
    };
    input.click();
  });
}

async function openTextFile(): Promise<string | null> {
  const openFilePicker = (window as Window & {
    showOpenFilePicker?: NativeOpenFilePicker;
  }).showOpenFilePicker;

  if (!openFilePicker) {
    return openTextFileWithInput();
  }

  const [fileHandle] = await openFilePicker.call(window, {
    id: 'ontology-turtle-graph',
    multiple: false,
    types: [
      {
        description: 'Turtle RDF graph',
        accept: {
          'text/turtle': ['.ttl'],
        },
      },
    ],
  });

  if (!fileHandle) {
    return null;
  }

  const file = await fileHandle.getFile();
  return file.text();
}

function normalizeBaseIri(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return '';
  }

  if (trimmedValue.endsWith('#')) {
    return `${trimmedValue.slice(0, -1)}/`;
  }

  return trimmedValue.endsWith('/') ? trimmedValue : `${trimmedValue}/`;
}

function slugifyGraphName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function derivePrefixFromNamespaceUri(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return 'ex';
  }

  const withoutTrailingSeparator = trimmedValue.replace(/[/#]+$/g, '');
  const lastSeparator = Math.max(
    withoutTrailingSeparator.lastIndexOf('/'),
    withoutTrailingSeparator.lastIndexOf('#'),
  );
  const candidate = lastSeparator >= 0
    ? withoutTrailingSeparator.slice(lastSeparator + 1)
    : withoutTrailingSeparator;
  const slug = candidate
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!slug) {
    return 'ex';
  }

  return /^[a-z]/.test(slug) ? slug : `ns-${slug}`;
}

function buildTurtleFilename(graphName: string): string {
  const slug = slugifyGraphName(graphName);
  return `${slug || 'ontology'}.ttl`;
}

function buildDerivedIdentity(baseIRI: string, graphName: string, separator: string) {
  const normalizedBaseIri = normalizeBaseIri(baseIRI);
  const graphSlug = slugifyGraphName(graphName);

  if (!normalizedBaseIri || !graphSlug || !isAbsoluteIri(normalizedBaseIri)) {
    return {
      graphIRI: '',
      namespaceUri: '',
      ontologyUriBase: '',
    };
  }

  const ontologySeparator = separator || '#';
  const ontologyUriBase = `${normalizedBaseIri}${graphSlug}`;

  return {
    graphIRI: `${normalizedBaseIri}graphs/${graphSlug}`,
    namespaceUri: `${ontologyUriBase}${ontologySeparator}`,
    ontologyUriBase,
  };
}

function replacePreferredNamespacePrefix(
  prefixes: Record<string, string>,
  previousNamespaceUri: string,
  nextNamespaceUri: string,
  preferredPrefix: string,
): Record<string, string> {
  if (!nextNamespaceUri) {
    return prefixes;
  }

  const cleanedPrefixes = Object.fromEntries(
    Object.entries(prefixes).filter(([, uri]) => (
      uri !== previousNamespaceUri && uri !== nextNamespaceUri
    )),
  );

  return {
    ...cleanedPrefixes,
    [preferredPrefix || 'ex']: nextNamespaceUri,
  };
}

export function GraphContextEditor() {
  const context = useEditorStore((state) => state.context);
  const turtleCode = useEditorStore((state) => state.turtleCode);
  const updateContext = useEditorStore((state) => state.updateContext);
  const updateTurtleCode = useEditorStore((state) => state.updateTurtleCode);

  const [newPrefix, setNewPrefix] = useState('');
  const [newUri, setNewUri] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [openStatus, setOpenStatus] = useState('');

  const respecterConfigYaml = useMemo(
    () => buildRespecterConfigYaml(context.respecter, context.prefixes),
    [context.prefixes, context.respecter],
  );
  const derivedIdentity = useMemo(
    () => buildDerivedIdentity(
      context.baseIRI,
      context.metadata.label,
      context.respecter.ontologySeparator,
    ),
    [context.baseIRI, context.metadata.label, context.respecter.ontologySeparator],
  );

  const respecterCommand = 'respecter run -c respecter.config.yaml ontology.ttl -o ontology.html';

  const buildDerivedContextUpdate = (
    baseIRI: string,
    graphName: string,
    separator: string,
  ): Partial<GraphContextState> => {
    const nextDerivedIdentity = buildDerivedIdentity(baseIRI, graphName, separator);
    const preferredPrefix = context.documentation.preferredNamespacePrefix.trim() || 'ex';
    const nextPrefixes = nextDerivedIdentity.namespaceUri
      ? replacePreferredNamespacePrefix(
          context.prefixes,
          context.documentation.preferredNamespaceUri,
          nextDerivedIdentity.namespaceUri,
          preferredPrefix,
        )
      : context.prefixes;

    return {
      baseIRI,
      metadata: {
        ...context.metadata,
        label: graphName,
        graphIRI: nextDerivedIdentity.graphIRI,
      },
      documentation: {
        ...context.documentation,
        preferredNamespaceUri: nextDerivedIdentity.namespaceUri,
      },
      respecter: {
        ...context.respecter,
        ontologySeparator: separator,
        ontologyUriBase: nextDerivedIdentity.ontologyUriBase,
      },
      prefixes: nextPrefixes,
    };
  };

  const handleGraphNameChange = (value: string) => {
    updateContext(buildDerivedContextUpdate(
      context.baseIRI,
      value,
      context.respecter.ontologySeparator,
    ));
  };

  const handleBaseIriChange = (value: string) => {
    updateContext(buildDerivedContextUpdate(
      value,
      context.metadata.label,
      context.respecter.ontologySeparator,
    ));
  };

  const handleMetadataChange = (field: keyof typeof context.metadata, value: string) => {
    updateContext({
      metadata: {
        ...context.metadata,
        [field]: value,
      },
    });
  };

  const handleDocumentationChange = (field: keyof typeof context.documentation, value: string) => {
    if (field === 'preferredNamespacePrefix') {
      const trimmedPrefix = value.trim();
      const namespaceUri = context.documentation.preferredNamespaceUri || derivedIdentity.namespaceUri;
      const prefixes = trimmedPrefix && namespaceUri
        ? replacePreferredNamespacePrefix(
            context.prefixes,
            context.documentation.preferredNamespaceUri,
            namespaceUri,
            trimmedPrefix,
          )
        : context.prefixes;

      updateContext({
        documentation: {
          ...context.documentation,
          [field]: value,
        },
        prefixes,
      });
      return;
    }

    if (field === 'preferredNamespaceUri') {
      const nextNamespaceUri = value.trim();
      const nextPreferredPrefix = derivePrefixFromNamespaceUri(nextNamespaceUri);

      updateContext({
        documentation: {
          ...context.documentation,
          preferredNamespaceUri: value,
          preferredNamespacePrefix: nextPreferredPrefix,
        },
        prefixes: replacePreferredNamespacePrefix(
          context.prefixes,
          context.documentation.preferredNamespaceUri,
          nextNamespaceUri,
          nextPreferredPrefix,
        ),
      });
      return;
    }

    updateContext({
      documentation: {
        ...context.documentation,
        [field]: value,
      },
    });
  };

  const handleRespecterConfigChange = (field: keyof typeof context.respecter, value: string) => {
    if (field === 'ontologySeparator') {
      updateContext(buildDerivedContextUpdate(
        context.baseIRI,
        context.metadata.label,
        value,
      ));
      return;
    }

    updateContext({
      respecter: {
        ...context.respecter,
        [field]: value,
      },
    });
  };

  const handleRemovePrefix = (prefixToRemove: string) => {
    const newPrefixes = { ...context.prefixes };
    delete newPrefixes[prefixToRemove];
    updateContext({ prefixes: newPrefixes });
  };

  const handleRenamePrefix = (currentPrefix: string, nextPrefix: string) => {
    const trimmedPrefix = nextPrefix.trim();
    if (!trimmedPrefix || trimmedPrefix === currentPrefix || context.prefixes[trimmedPrefix]) {
      return;
    }

    const prefixes = Object.fromEntries(
      Object.entries(context.prefixes).map(([prefix, uri]) => (
        prefix === currentPrefix ? [trimmedPrefix, uri] : [prefix, uri]
      )),
    );
    const preferredNamespacePrefix = context.documentation.preferredNamespacePrefix.trim();

    updateContext({
      documentation: preferredNamespacePrefix === currentPrefix
        ? {
            ...context.documentation,
            preferredNamespacePrefix: trimmedPrefix,
          }
        : context.documentation,
      prefixes,
    });
  };

  const handleUpdatePrefixUri = (prefixToUpdate: string, nextUri: string) => {
    const trimmedUri = nextUri.trim();
    if (!trimmedUri || context.prefixes[prefixToUpdate] === trimmedUri) {
      return;
    }

    const preferredNamespacePrefix = context.documentation.preferredNamespacePrefix.trim() || 'ex';
    const nextPreferredPrefix = preferredNamespacePrefix === prefixToUpdate
      ? derivePrefixFromNamespaceUri(trimmedUri)
      : preferredNamespacePrefix;

    updateContext({
      documentation: preferredNamespacePrefix === prefixToUpdate
        ? {
            ...context.documentation,
            preferredNamespaceUri: trimmedUri,
            preferredNamespacePrefix: nextPreferredPrefix,
          }
        : context.documentation,
      prefixes: preferredNamespacePrefix === prefixToUpdate
        ? replacePreferredNamespacePrefix(
            context.prefixes,
            context.documentation.preferredNamespaceUri,
            trimmedUri,
            nextPreferredPrefix,
          )
        : {
            ...context.prefixes,
            [prefixToUpdate]: trimmedUri,
          },
    });
  };

  const handleAddPrefix = () => {
    const trimmedPrefix = newPrefix.trim();
    const trimmedUri = newUri.trim();
    if (!trimmedPrefix || !trimmedUri) {
      return;
    }

    updateContext({
      prefixes: {
        ...context.prefixes,
        [trimmedPrefix]: trimmedUri,
      },
    });
    setNewPrefix('');
    setNewUri('');
  };

  const handleCopyCommand = async () => {
    await navigator.clipboard.writeText(respecterCommand);
    setCopyStatus('Copied');
    window.setTimeout(() => setCopyStatus(''), 1600);
  };

  const handleSaveTurtle = async () => {
    try {
      const result = await saveTextFile(
        buildTurtleFilename(context.metadata.label),
        turtleCode,
        'text/turtle',
      );
      setSaveStatus(result === 'saved' ? 'Saved' : 'Downloaded');
      window.setTimeout(() => setSaveStatus(''), 1800);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }

      console.error('Could not save Turtle file:', err);
      setSaveStatus('Save failed');
      window.setTimeout(() => setSaveStatus(''), 2400);
    }
  };

  const handleOpenTurtle = async () => {
    try {
      const text = await openTextFile();
      if (text === null) {
        return;
      }

      await updateTurtleCode(text);
      setOpenStatus('Opened');
      window.setTimeout(() => setOpenStatus(''), 1800);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }

      console.error('Could not open Turtle file:', err);
      setOpenStatus('Open failed');
      window.setTimeout(() => setOpenStatus(''), 2400);
    }
  };

  const graphNameIsValid = slugifyGraphName(context.metadata.label).length > 0;
  const baseIriIsValid = Boolean(context.baseIRI.trim()) && isAbsoluteIri(context.baseIRI);
  const graphIriIsValid = Boolean(context.metadata.graphIRI.trim()) && isAbsoluteIri(context.metadata.graphIRI);
  const namespaceUriIsValid = (
    Boolean(context.documentation.preferredNamespaceUri.trim()) &&
    isAbsoluteIri(context.documentation.preferredNamespaceUri)
  );
  const downloadUrlIsValid = isAbsoluteIri(context.documentation.downloadUrl);
  const selectedLicenseUrl = context.documentation.licenseIri || DEFAULT_LICENSE_URL;
  const preferredNamespacePrefixCount = Object.values(context.prefixes)
    .filter((uri) => uri === context.documentation.preferredNamespaceUri)
    .length;

  useEffect(() => {
    if (context.documentation.preferredNamespaceUri && preferredNamespacePrefixCount > 1) {
      updateContext({});
    }
  }, [context.documentation.preferredNamespaceUri, preferredNamespacePrefixCount, updateContext]);

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div>
          <h2 style={titleStyle}>Graph Context</h2>
          <p style={introStyle}>
            Graph identity, documentation metadata, and Respecter export settings.
          </p>
        </div>
        <div style={actionRowStyle}>
          <button
            onClick={handleOpenTurtle}
            style={secondaryButtonStyle}
          >
            <FolderOpen size={15} />
            Open Turtle
          </button>
          {openStatus && <span style={saveStatusStyle}>{openStatus}</span>}
          <button
            onClick={handleSaveTurtle}
            style={secondaryButtonStyle}
          >
            <Save size={15} />
            Save Turtle
          </button>
          {saveStatus && <span style={saveStatusStyle}>{saveStatus}</span>}
          <button
            onClick={() => downloadTextFile('respecter.config.yaml', respecterConfigYaml, 'text/yaml')}
            style={secondaryButtonStyle}
          >
            <Download size={15} />
            Config
          </button>
        </div>
      </header>

      <section style={sectionStyle}>
        <h3 style={sectionTitleStyle}>Graph Identity</h3>
        <div style={formGridStyle}>
          <label style={labelStyle}>Graph Name</label>
          <div>
            <input
              type="text"
              style={graphNameIsValid ? inputStyle : invalidInputStyle}
              value={context.metadata.label}
              onChange={(event) => handleGraphNameChange(event.target.value)}
              placeholder="core-taxonomy"
            />
            {!graphNameIsValid && <p style={errorTextStyle}>Enter a graph name.</p>}
          </div>

          <label style={labelStyle}>Base IRI</label>
          <div>
            <input
              type="text"
              value={context.baseIRI}
              onChange={(event) => handleBaseIriChange(event.target.value)}
              style={baseIriIsValid ? inputStyle : invalidInputStyle}
              placeholder="https://example.org/ns/instance/"
            />
            {!baseIriIsValid && <p style={errorTextStyle}>Use an absolute http(s) IRI.</p>}
          </div>

          <label style={labelStyle}>Graph IRI</label>
          <div>
            <input
              type="text"
              style={graphIriIsValid ? readOnlyInputStyle : invalidReadOnlyInputStyle}
              value={context.metadata.graphIRI}
              readOnly
              placeholder="Derived from graph name and base IRI"
            />
            {!graphIriIsValid && <p style={errorTextStyle}>Complete graph name and base IRI first.</p>}
          </div>

          <label style={labelStyle}>Namespace URI</label>
          <div>
            <input
              type="text"
              style={namespaceUriIsValid ? inputStyle : invalidInputStyle}
              value={context.documentation.preferredNamespaceUri}
              onChange={(event) => handleDocumentationChange('preferredNamespaceUri', event.target.value)}
              placeholder="https://example.org/ns/vocab#"
            />
            {!namespaceUriIsValid && <p style={errorTextStyle}>Use an absolute http(s) IRI.</p>}
          </div>

          <label style={labelStyle}>Ontology URI Base</label>
          <input
            type="text"
            style={readOnlyInputStyle}
            value={context.respecter.ontologyUriBase}
            readOnly
            placeholder="Derived from graph name and base IRI"
          />

          <label style={labelStyle}>Version</label>
          <input
            type="text"
            style={inputStyle}
            value={context.metadata.version}
            onChange={(event) => handleMetadataChange('version', event.target.value)}
          />

          <label style={labelStyle}>Status</label>
          <select
            style={inputStyle}
            value={context.metadata.status}
            onChange={(event) => handleMetadataChange('status', event.target.value)}
          >
            <option value="Draft">Draft</option>
            <option value="Review">Review</option>
            <option value="Released">Released</option>
            <option value="Deprecated">Deprecated</option>
          </select>

          <label style={labelStyle}>IRI Strategy</label>
          <div>
            <select
              style={inputStyle}
              value={context.iriStrategy}
              onChange={(event) => updateContext({
                iriStrategy: event.target.value === 'guid' ? 'guid' : 'name',
              })}
            >
              <option value="name">Name-based</option>
              <option value="guid">GUID-based</option>
            </select>
            <p style={hintTextStyle}>
              {context.iriStrategy === 'guid'
                ? 'New elements get stable opaque IRIs, with labels carrying the human name.'
                : 'New elements get readable IRIs such as Class1 and Class2.'}
            </p>
          </div>
        </div>
      </section>

      <section style={sectionStyle}>
        <h3 style={sectionTitleStyle}>Ontology Documentation</h3>
        <div style={formGridStyle}>
          <label style={labelStyle}>Title</label>
          <input
            type="text"
            style={inputStyle}
            value={context.documentation.title}
            onChange={(event) => handleDocumentationChange('title', event.target.value)}
            placeholder="The Model is the Application Ontology"
          />

          <label style={labelStyle}>Description</label>
          <textarea
            style={textareaStyle}
            value={context.documentation.description}
            onChange={(event) => handleDocumentationChange('description', event.target.value)}
            rows={4}
            placeholder="Short introduction used by Respecter as the introduction section."
          />

          <label style={labelStyle}>Abstract</label>
          <textarea
            style={textareaStyle}
            value={context.documentation.abstract}
            onChange={(event) => handleDocumentationChange('abstract', event.target.value)}
            rows={4}
            placeholder="Summary shown in the generated HTML."
          />

          <label style={labelStyle}>Modified</label>
          <input
            type="date"
            style={inputStyle}
            value={context.documentation.modified}
            onChange={(event) => handleDocumentationChange('modified', event.target.value)}
          />

          <label style={labelStyle}>Creators</label>
          <textarea
            style={textareaStyle}
            value={context.documentation.creators}
            onChange={(event) => handleDocumentationChange('creators', event.target.value)}
            rows={3}
            placeholder="One creator per line"
          />

          <label style={labelStyle}>Contributors</label>
          <textarea
            style={textareaStyle}
            value={context.documentation.contributors}
            onChange={(event) => handleDocumentationChange('contributors', event.target.value)}
            rows={3}
            placeholder="One contributor per line"
          />

          <label style={labelStyle}>License</label>
          <div>
            <select
              style={inputStyle}
              value={selectedLicenseUrl}
              onChange={(event) => handleDocumentationChange('licenseIri', event.target.value)}
            >
              {LICENSE_OPTIONS.map((license) => (
                <option key={license.url} value={license.url}>
                  {license.name}
                </option>
              ))}
            </select>
            <p style={hintTextStyle}>{selectedLicenseUrl}</p>
          </div>

          <label style={labelStyle}>Download URL</label>
          <div>
            <input
              type="text"
              style={downloadUrlIsValid ? inputStyle : invalidInputStyle}
              value={context.documentation.downloadUrl}
              onChange={(event) => handleDocumentationChange('downloadUrl', event.target.value)}
              placeholder="https://example.org/ontology.ttl"
            />
            {!downloadUrlIsValid && <p style={errorTextStyle}>Use an absolute http(s) URL.</p>}
          </div>

          <label style={labelStyle}>Preferred Prefix</label>
          <input
            type="text"
            style={inputStyle}
            value={context.documentation.preferredNamespacePrefix}
            onChange={(event) => handleDocumentationChange('preferredNamespacePrefix', event.target.value)}
            placeholder="tax"
          />
        </div>
      </section>

      <section style={sectionStyle}>
        <h3 style={sectionTitleStyle}>Respecter Query Settings</h3>
        <div style={formGridStyle}>
          <label style={labelStyle}>Ontology URI Base</label>
          <input
            type="text"
            style={readOnlyInputStyle}
            value={context.respecter.ontologyUriBase}
            readOnly
          />

          <label style={labelStyle}>Separator</label>
          <input
            type="text"
            style={shortInputStyle}
            value={context.respecter.ontologySeparator}
            onChange={(event) => handleRespecterConfigChange('ontologySeparator', event.target.value)}
          />

          <label style={labelStyle}>Class Type</label>
          <input
            type="text"
            style={inputStyle}
            value={context.respecter.classTypeIri}
            onChange={(event) => handleRespecterConfigChange('classTypeIri', event.target.value)}
          />

          <label style={labelStyle}>Property Type</label>
          <input
            type="text"
            style={inputStyle}
            value={context.respecter.propertyTypeIri}
            onChange={(event) => handleRespecterConfigChange('propertyTypeIri', event.target.value)}
          />

          <label style={labelStyle}>Enumeration Type</label>
          <input
            type="text"
            style={inputStyle}
            value={context.respecter.enumerationTypeIri}
            onChange={(event) => handleRespecterConfigChange('enumerationTypeIri', event.target.value)}
          />

          <label style={labelStyle}>Label Predicate</label>
          <input
            type="text"
            style={inputStyle}
            value={context.respecter.labelPredicateIri}
            onChange={(event) => handleRespecterConfigChange('labelPredicateIri', event.target.value)}
          />

          <label style={labelStyle}>Definition Predicate</label>
          <input
            type="text"
            style={inputStyle}
            value={context.respecter.definitionPredicateIri}
            onChange={(event) => handleRespecterConfigChange('definitionPredicateIri', event.target.value)}
          />

          <label style={labelStyle}>Example Predicate</label>
          <input
            type="text"
            style={inputStyle}
            value={context.respecter.examplePredicateIri}
            onChange={(event) => handleRespecterConfigChange('examplePredicateIri', event.target.value)}
          />
        </div>

        <div style={commandBoxStyle}>
          <code>{respecterCommand}</code>
          <button onClick={handleCopyCommand} style={iconButtonStyle} title="Copy command">
            <Clipboard size={15} />
          </button>
          {copyStatus && <span style={copyStatusStyle}>{copyStatus}</span>}
        </div>
      </section>

      <section style={sectionStyle}>
        <h3 style={sectionTitleStyle}>Prefixes</h3>
        <table style={tableStyle}>
          <thead>
            <tr style={tableHeadRowStyle}>
              <th style={tableHeaderStyle}>Prefix</th>
              <th style={tableHeaderStyle}>URI</th>
              <th style={tableActionHeaderStyle}></th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(context.prefixes).map(([prefix, uri]) => (
              <tr key={`${prefix}:${uri}`} style={tableRowStyle}>
                <td style={prefixCellStyle}>
                  <input
                    type="text"
                    defaultValue={prefix}
                    style={prefixTableInputStyle}
                    onBlur={(event) => handleRenamePrefix(prefix, event.target.value)}
                  />
                </td>
                <td style={uriCellStyle}>
                  <input
                    type="text"
                    defaultValue={uri}
                    style={prefixUriInputStyle}
                    onBlur={(event) => handleUpdatePrefixUri(prefix, event.target.value)}
                  />
                </td>
                <td style={tableActionCellStyle}>
                  <button onClick={() => handleRemovePrefix(prefix)} style={iconButtonStyle} title="Remove prefix">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={addPrefixStyle}>
          <input
            type="text"
            placeholder="prefix"
            value={newPrefix}
            onChange={(event) => setNewPrefix(event.target.value)}
            style={prefixInputStyle}
          />
          <span>:</span>
          <input
            type="text"
            placeholder="https://example.org/ns/"
            value={newUri}
            onChange={(event) => setNewUri(event.target.value)}
            style={inputStyle}
          />
          <button onClick={handleAddPrefix} style={primaryButtonStyle}>
            <Plus size={16} />
            Add
          </button>
        </div>
      </section>
    </div>
  );
}

const containerStyle: CSSProperties = {
  padding: '16px',
  maxWidth: '980px',
  margin: '0 auto',
  color: 'var(--text-primary)',
};

const headerStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  alignItems: 'flex-start',
  borderBottom: '1px solid var(--border)',
  paddingBottom: '14px',
  marginBottom: '16px',
};

const titleStyle: CSSProperties = {
  fontSize: '18px',
  margin: '0 0 6px',
};

const introStyle: CSSProperties = {
  margin: 0,
  color: 'var(--text-secondary)',
  fontSize: '13px',
};

const sectionStyle: CSSProperties = {
  borderBottom: '1px solid var(--border)',
  padding: '16px 0',
};

const sectionTitleStyle: CSSProperties = {
  fontSize: '14px',
  margin: '0 0 12px',
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
};

const formGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '170px minmax(0, 1fr)',
  gap: '10px',
  alignItems: 'start',
};

const labelStyle: CSSProperties = {
  fontSize: '13px',
  color: 'var(--text-secondary)',
  textAlign: 'right',
  paddingTop: '7px',
};

const inputStyle: CSSProperties = {
  backgroundColor: 'var(--bg-tertiary)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
  padding: '7px 10px',
  borderRadius: '3px',
  fontSize: '13px',
  width: '100%',
  outline: 'none',
};

const invalidInputStyle: CSSProperties = {
  ...inputStyle,
  borderColor: '#d16969',
};

const readOnlyInputStyle: CSSProperties = {
  ...inputStyle,
  color: 'var(--text-secondary)',
  backgroundColor: 'var(--bg-secondary)',
};

const invalidReadOnlyInputStyle: CSSProperties = {
  ...readOnlyInputStyle,
  borderColor: '#d16969',
};

const shortInputStyle: CSSProperties = {
  ...inputStyle,
  width: '72px',
};

const textareaStyle: CSSProperties = {
  ...inputStyle,
  minHeight: '78px',
  resize: 'vertical',
  fontFamily: 'var(--font-family)',
};

const errorTextStyle: CSSProperties = {
  margin: '5px 0 0',
  color: '#d16969',
  fontSize: '12px',
};

const hintTextStyle: CSSProperties = {
  margin: '5px 0 0',
  color: 'var(--text-secondary)',
  fontSize: '12px',
  fontFamily: 'monospace',
  overflowWrap: 'anywhere',
};

const actionRowStyle: CSSProperties = {
  display: 'flex',
  gap: '8px',
  flexWrap: 'wrap',
};

const primaryButtonStyle: CSSProperties = {
  backgroundColor: 'var(--accent)',
  border: 'none',
  color: '#fff',
  padding: '7px 12px',
  borderRadius: '3px',
  fontSize: '13px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
};

const secondaryButtonStyle: CSSProperties = {
  ...primaryButtonStyle,
  backgroundColor: 'var(--bg-tertiary)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
};

const iconButtonStyle: CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: '4px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '3px',
};

const commandBoxStyle: CSSProperties = {
  marginTop: '14px',
  padding: '10px 12px',
  backgroundColor: 'var(--bg-tertiary)',
  border: '1px solid var(--border)',
  borderRadius: '3px',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  fontSize: '13px',
};

const copyStatusStyle: CSSProperties = {
  color: 'var(--text-secondary)',
  fontSize: '12px',
};

const saveStatusStyle: CSSProperties = {
  ...copyStatusStyle,
  alignSelf: 'center',
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  marginBottom: '10px',
  fontSize: '13px',
};

const tableHeadRowStyle: CSSProperties = {
  borderBottom: '1px solid var(--border)',
  textAlign: 'left',
  color: 'var(--text-secondary)',
};

const tableHeaderStyle: CSSProperties = {
  padding: '8px 4px',
};

const tableActionHeaderStyle: CSSProperties = {
  ...tableHeaderStyle,
  width: '40px',
};

const tableRowStyle: CSSProperties = {
  borderBottom: '1px solid var(--border)',
};

const prefixCellStyle: CSSProperties = {
  padding: '8px 4px',
  width: '150px',
};

const uriCellStyle: CSSProperties = {
  padding: '8px 4px',
};

const tableActionCellStyle: CSSProperties = {
  padding: '8px 4px',
  textAlign: 'center',
};

const addPrefixStyle: CSSProperties = {
  display: 'flex',
  gap: '10px',
  alignItems: 'center',
};

const prefixInputStyle: CSSProperties = {
  ...inputStyle,
  width: '120px',
};

const prefixTableInputStyle: CSSProperties = {
  ...inputStyle,
  fontFamily: 'monospace',
  fontWeight: 'bold',
  padding: '5px 8px',
};

const prefixUriInputStyle: CSSProperties = {
  ...inputStyle,
  fontFamily: 'monospace',
  padding: '5px 8px',
};
