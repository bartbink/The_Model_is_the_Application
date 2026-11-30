import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronRight, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  getLiteralFieldValues,
  getNamedNodeFieldValues,
  projectResourceForm,
  type ResourceField,
  type ResourceFieldSource,
  type ResourceFormDiagnostic,
  type ResourceFormResourceType,
} from '../../core/form/ResourceFormEngine';
import type { ResourceFieldVisibilityState } from '../../core/form/FormPresentationGraph';
import { getSubPropertyClosure, getSuperclassClosure } from '../../core/rdf/semanticQueries';
import { useEditorStore } from '../../core/state/useEditorStore';
import { getLanguageFlag } from './languageTags';

export interface ReferenceOption {
  iri: string;
  label: string;
}

export interface LiteralFieldConfig {
  predicateIri: string;
  label: string;
  placeholder: string;
  fallbackLanguage?: string;
}

export interface ReferenceFieldConfig {
  predicateIri: string;
  label: string;
  options: ReferenceOption[];
  emptyOptionLabel?: string;
  fallbackValue: string;
  disabled?: boolean;
  removeDisabled?: (rows: string[], value: string) => boolean;
  persistValues?: (values: string[]) => string[];
}

interface ResourceFormProps {
  iri: string;
  resourceType: Exclude<ResourceFormResourceType, 'generic'>;
  title: string;
  sectionTitle: string;
  isProtected: boolean;
  protectedMessage: string;
  showLocalNameInput: boolean;
  literalFields: LiteralFieldConfig[];
  referenceFields: ReferenceFieldConfig[];
}

interface LiteralRow {
  id: string;
  value: string;
  language: string;
}

interface VisibilityControl {
  state: ResourceFieldVisibilityState;
  setState: (state: ResourceFieldVisibilityState) => void;
}

interface FieldOrderControls {
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

interface HiddenFieldEntry {
  id: string;
  label: string;
  predicateIri: string;
  source: ResourceFieldSource;
  diagnostics: ResourceFormDiagnostic[];
}

function getHighestSeverity(diagnostics: ResourceFormDiagnostic[]): ResourceFormDiagnostic['severity'] | null {
  if (diagnostics.some((diagnostic) => diagnostic.severity === 'error')) {
    return 'error';
  }

  if (diagnostics.some((diagnostic) => diagnostic.severity === 'warning')) {
    return 'warning';
  }

  if (diagnostics.some((diagnostic) => diagnostic.severity === 'info')) {
    return 'info';
  }

  return null;
}

function formatTaggedValue(value: string, language: string): string {
  return language ? `${value} @${language}` : value;
}

function parseTaggedValue(value: string): { value: string; language: string } {
  const match = value.match(/\s@([a-z]{2,3}(?:-[a-z0-9]+)?)$/i);
  if (!match) {
    return { value, language: '' };
  }

  return {
    value: value.slice(0, match.index).trimEnd(),
    language: match[1].toLowerCase(),
  };
}

function makeLiteralRow(predicateIri: string, value: string, language: string, index: number): LiteralRow {
  return {
    id: `${predicateIri}:${index}:${language}:${value}`,
    value,
    language,
  };
}

function makeLiteralRows(predicateIri: string, field: ResourceField | undefined): LiteralRow[] {
  const literals = field ? getLiteralFieldValues(field) : [];

  return literals.length > 0
    ? literals.map((literal, index) => makeLiteralRow(predicateIri, literal.value, literal.language, index))
    : [makeLiteralRow(predicateIri, '', '', 0)];
}

function makeReferenceRows(field: ResourceField | undefined, fallbackValue: string): string[] {
  const values = field ? getNamedNodeFieldValues(field) : [];
  return values.length > 0 ? values : [fallbackValue];
}

function CollapsibleFieldGroup({
  title,
  count,
  collapsed,
  onToggle,
  children,
}: {
  title: string;
  count: number;
  collapsed: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div style={fieldGroupStyle}>
      <button style={fieldGroupHeaderStyle} onClick={onToggle}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        <span>{title}</span>
        <span style={fieldGroupCountStyle}>{count}</span>
      </button>
      {!collapsed && (
        <div style={fieldGroupBodyStyle}>
          {children}
        </div>
      )}
    </div>
  );
}

function LiteralField({
  subjectIri,
  field,
  config,
  visibilityControl,
  orderControls,
}: {
  subjectIri: string;
  field: ResourceField | undefined;
  config: LiteralFieldConfig;
  visibilityControl: VisibilityControl;
  orderControls?: FieldOrderControls;
}) {
  const updateResourceLiteralValues = useEditorStore((state) => state.updateResourceLiteralValues);
  const [rows, setRows] = useState<LiteralRow[]>([]);

  useEffect(() => {
    setRows(makeLiteralRows(config.predicateIri, field));
  }, [config.predicateIri, field]);

  const persistRows = (nextRows: LiteralRow[]) => {
    updateResourceLiteralValues(
      subjectIri,
      config.predicateIri,
      nextRows
        .map(({ value, language }) => ({ value, language }))
        .filter((literal) => literal.value.trim()),
    );
  };

  const handleValueChange = (rowId: string, rawValue: string) => {
    const parsedValue = parseTaggedValue(rawValue);
    setRows((currentRows) => currentRows.map((row) => (
      row.id === rowId
        ? { ...row, value: parsedValue.value, language: parsedValue.language }
        : row
    )));
  };

  const handleAddRow = () => {
    setRows((currentRows) => [
      ...currentRows,
      makeLiteralRow(
        config.predicateIri,
        '',
        currentRows.find((row) => row.language)?.language || config.fallbackLanguage || '',
        Date.now(),
      ),
    ]);
  };

  const handleRemoveRow = (rowId: string) => {
    setRows((currentRows) => {
      const nextRows = currentRows.filter((row) => row.id !== rowId);
      const rowsToPersist = nextRows.length > 0
        ? nextRows
        : [makeLiteralRow(config.predicateIri, '', '', Date.now())];
      persistRows(rowsToPersist);
      return rowsToPersist;
    });
  };

  const fieldElement = (
    <div style={attributeFieldStyle}>
      <div style={attributeHeaderStyle}>{config.label}</div>
      <div style={attributeRowsStyle}>
        {rows.map((row, index) => (
          <div key={row.id} style={attributeRowStyle}>
            <span style={flagStyle} title={row.language ? `Language: ${row.language}` : 'No language tag'}>
              {row.language ? getLanguageFlag(row.language) : '🏳️'}
            </span>
            <input
              type="text"
              style={attributeValueInputStyle}
              value={formatTaggedValue(row.value, row.language)}
              onChange={(event) => handleValueChange(row.id, event.target.value)}
              onBlur={() => persistRows(rows)}
              placeholder={config.placeholder}
            />
            <button
              style={iconButtonStyle}
              title={`Remove ${config.label}`}
              disabled={rows.length === 1 && !row.value.trim()}
              onClick={() => handleRemoveRow(row.id)}
            >
              <Trash2 size={16} />
            </button>
            {index === rows.length - 1 && (
              <button
                style={iconButtonStyle}
                title={`Add ${config.label}`}
                onClick={handleAddRow}
              >
                <Plus size={16} />
              </button>
            )}
            {index === rows.length - 1 && (
              <button
                style={iconButtonStyle}
                title={`Hide ${config.label}`}
                onClick={() => visibilityControl.setState('hidden')}
              >
                <EyeOff size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  if (!orderControls) {
    return fieldElement;
  }

  return (
    <div style={orderedFieldStyle}>
      <div style={orderControlsStyle}>
        <button
          style={iconButtonStyle}
          title={`Move ${config.label} up`}
          disabled={!orderControls.canMoveUp}
          onClick={orderControls.onMoveUp}
        >
          <ArrowUp size={15} />
        </button>
        <button
          style={iconButtonStyle}
          title={`Move ${config.label} down`}
          disabled={!orderControls.canMoveDown}
          onClick={orderControls.onMoveDown}
        >
          <ArrowDown size={15} />
        </button>
      </div>
      {fieldElement}
    </div>
  );
}

function ApplicableLiteralField({
  field,
  visibilityControl,
  orderControls,
}: {
  field: ResourceField;
  visibilityControl: VisibilityControl;
  orderControls?: FieldOrderControls;
}) {
  return (
    <LiteralField
      subjectIri={field.subjectIri}
      field={field}
      visibilityControl={visibilityControl}
      orderControls={orderControls}
      config={{
        predicateIri: field.predicateIri,
        label: field.predicateLabel,
        placeholder: `${field.predicateLabel} @en`,
        fallbackLanguage: 'en',
      }}
    />
  );
}

function ReferenceField({
  subjectIri,
  field,
  config,
  visibilityControl,
}: {
  subjectIri: string;
  field: ResourceField | undefined;
  config: ReferenceFieldConfig;
  visibilityControl: VisibilityControl;
}) {
  const updateResourceNamedNodeValues = useEditorStore((state) => state.updateResourceNamedNodeValues);
  const [rows, setRows] = useState<string[]>([]);

  useEffect(() => {
    setRows(makeReferenceRows(field, config.fallbackValue));
  }, [config.fallbackValue, field]);

  const persistRows = (nextRows: string[]) => {
    const valuesToPersist = config.persistValues
      ? config.persistValues(nextRows)
      : nextRows.filter(Boolean);
    updateResourceNamedNodeValues(subjectIri, config.predicateIri, valuesToPersist);
  };

  const handleReferenceChange = (index: number, value: string) => {
    setRows((currentRows) => {
      const nextRows = currentRows.map((row, rowIndex) => (
        rowIndex === index ? value : row
      ));
      persistRows(nextRows);
      return nextRows;
    });
  };

  const handleAddReference = () => {
    setRows((currentRows) => [...currentRows, config.fallbackValue]);
  };

  const handleRemoveReference = (index: number) => {
    setRows((currentRows) => {
      const nextRows = currentRows.filter((_, rowIndex) => rowIndex !== index);
      const rowsToPersist = nextRows.length > 0 ? nextRows : [config.fallbackValue];
      persistRows(rowsToPersist);
      return rowsToPersist;
    });
  };

  return (
    <div style={attributeFieldStyle}>
      <div style={attributeHeaderStyle}>{config.label}</div>
      <div style={attributeRowsStyle}>
        {rows.map((value, index) => (
          <div key={`${index}:${value}`} style={referenceRowStyle}>
            <select
              style={inputStyle}
              value={value}
              disabled={config.disabled}
              onChange={(event) => handleReferenceChange(index, event.target.value)}
            >
              {config.emptyOptionLabel && <option value="">{config.emptyOptionLabel}</option>}
              {config.options.map((option) => (
                <option key={option.iri} value={option.iri}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              style={iconButtonStyle}
              title={`Remove ${config.label}`}
              disabled={
                config.disabled ||
                (config.removeDisabled
                  ? config.removeDisabled(rows, value)
                  : rows.length === 1)
              }
              onClick={() => handleRemoveReference(index)}
            >
              <Trash2 size={16} />
            </button>
            {index === rows.length - 1 && (
              <button
                style={iconButtonStyle}
                title={`Add ${config.label}`}
                disabled={config.disabled}
                onClick={handleAddReference}
              >
                <Plus size={16} />
              </button>
            )}
            {index === rows.length - 1 && (
              <button
                style={iconButtonStyle}
                title={`Hide ${config.label}`}
                disabled={config.disabled}
                onClick={() => visibilityControl.setState('hidden')}
              >
                <EyeOff size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResourceForm({
  iri,
  resourceType,
  title,
  sectionTitle,
  isProtected,
  protectedMessage,
  showLocalNameInput,
  literalFields,
  referenceFields,
}: ResourceFormProps) {
  const graphEngine = useEditorStore((state) => state.graphEngine);
  const graphVersion = useEditorStore((state) => state.graphVersion);
  const context = useEditorStore((state) => state.context);
  const formPresentationGraph = useEditorStore((state) => state.formPresentationGraph);
  const formPresentationVersion = useEditorStore((state) => state.formPresentationVersion);
  const renameResourceIri = useEditorStore((state) => state.renameResourceIri);
  const setResourceFieldVisibility = useEditorStore((state) => state.setResourceFieldVisibility);
  const setResourceFormGroupCollapsed = useEditorStore((state) => state.setResourceFormGroupCollapsed);
  const updateResourceFieldOrder = useEditorStore((state) => state.updateResourceFieldOrder);

  const formModel = useMemo(() => {
    void graphVersion;
    return projectResourceForm({
      iri,
      resourceType,
      graphEngine,
      prefixes: context.prefixes,
    });
  }, [context.prefixes, graphEngine, graphVersion, iri, resourceType]);
  const directFields = formModel.directGroups.flatMap((group) => group.fields);
  const modelApplicableGroups = [...formModel.applicableGroups, ...formModel.inheritedGroups];
  const ontologyGraphIri = context.metadata.graphIRI || context.baseIRI || 'local:default';
  const ancestorIris = useMemo(() => {
    void graphVersion;
    return resourceType === 'class'
      ? getSuperclassClosure(graphEngine.getStore(), iri)
      : getSubPropertyClosure(graphEngine.getStore(), iri);
  }, [graphEngine, graphVersion, iri, resourceType]);

  const prefixOptions = useMemo(
    () => Object.keys(context.prefixes).sort((left, right) => left.localeCompare(right)),
    [context.prefixes],
  );

  const [prefix, setPrefix] = useState(formModel.identity.prefix);
  const [localName, setLocalName] = useState(formModel.identity.localName);
  const [renameMessage, setRenameMessage] = useState('');
  const [isReorderMode, setIsReorderMode] = useState(false);

  useEffect(() => {
    setPrefix(formModel.identity.prefix);
    setLocalName(formModel.identity.localName);
    setRenameMessage('');
  }, [formModel.identity.localName, formModel.identity.prefix]);

  const namespace = context.prefixes[prefix] || '';
  const proposedIri = `${namespace}${localName.trim()}`;
  const iriChanged = proposedIri !== iri;
  const duplicateIri = Boolean(localName.trim()) && iriChanged && graphEngine.resourceExists(proposedIri);
  const iriIsValid = Boolean(namespace && localName.trim() && !duplicateIri);

  const getField = (predicateIri: string) => directFields.find((field) => field.predicateIri === predicateIri);
  const getGroupCollapsed = (groupId: string, defaultCollapsed = false): boolean => {
    void formPresentationVersion;
    return formPresentationGraph.getGroupCollapsed({
      ontologyGraphIri,
      resourceType,
      resourceIri: iri,
      groupId,
    }, defaultCollapsed);
  };
  const setGroupCollapsed = (groupId: string, collapsed: boolean) => {
    setResourceFormGroupCollapsed({
      ontologyGraphIri,
      resourceType,
      resourceIri: iri,
      groupId,
    }, collapsed);
  };
  const getVisibilityState = (predicateIri: string, source: ResourceFieldSource): ResourceFieldVisibilityState => {
    void formPresentationVersion;
    return formPresentationGraph.getEffectiveFieldVisibility({
      ontologyGraphIri,
      resourceType,
      resourceIri: iri,
      predicateIri,
      source,
      ancestorIris,
    });
  };
  const setVisibilityState = (
    predicateIri: string,
    source: ResourceFieldSource,
    state: ResourceFieldVisibilityState,
  ) => {
    setResourceFieldVisibility({
      ontologyGraphIri,
      resourceType,
      resourceIri: iri,
      predicateIri,
      source,
    }, state);
  };
  const getFieldDiagnostics = (predicateIri: string) => (
    formModel.diagnostics.filter((diagnostic) => diagnostic.fieldPredicateIri === predicateIri)
  );

  const literalFieldEntries = literalFields.map((config) => ({
    config,
    source: 'direct' as const,
    visibilityState: getVisibilityState(config.predicateIri, 'direct'),
  }));
  const referenceFieldEntries = referenceFields.map((config) => ({
    config,
    source: 'direct' as const,
    visibilityState: getVisibilityState(config.predicateIri, 'direct'),
  }));
  const applicableGroupEntries = modelApplicableGroups.map((group) => ({
    group,
    entries: group.fields.map((field) => ({
      field,
      source: field.source,
      visibilityState: getVisibilityState(field.predicateIri, field.source),
    })),
  }));
  const applicableFieldEntries = applicableGroupEntries.flatMap((group) => group.entries);
  const hiddenFields: HiddenFieldEntry[] = [
    ...literalFieldEntries
      .filter((entry) => entry.visibilityState === 'hidden')
      .map((entry) => ({
        id: `${entry.source}:${entry.config.predicateIri}`,
        label: entry.config.label,
        predicateIri: entry.config.predicateIri,
        source: entry.source,
        diagnostics: getFieldDiagnostics(entry.config.predicateIri),
      })),
    ...referenceFieldEntries
      .filter((entry) => entry.visibilityState === 'hidden')
      .map((entry) => ({
        id: `${entry.source}:${entry.config.predicateIri}`,
        label: entry.config.label,
        predicateIri: entry.config.predicateIri,
        source: entry.source,
        diagnostics: getFieldDiagnostics(entry.config.predicateIri),
      })),
    ...applicableFieldEntries
      .filter((entry) => entry.visibilityState === 'hidden')
      .map((entry) => ({
        id: `${entry.source}:${entry.field.predicateIri}`,
        label: entry.field.predicateLabel,
        predicateIri: entry.field.predicateIri,
        source: entry.source,
        diagnostics: getFieldDiagnostics(entry.field.predicateIri),
      })),
  ];
  const hiddenDiagnostics = hiddenFields.flatMap((field) => field.diagnostics);
  const hiddenErrorCount = hiddenDiagnostics.filter((diagnostic) => diagnostic.severity === 'error').length;
  const hiddenWarningCount = hiddenDiagnostics.filter((diagnostic) => diagnostic.severity === 'warning').length;
  const visibleFieldCount = literalFieldEntries.filter((entry) => entry.visibilityState === 'visible').length
    + referenceFieldEntries.filter((entry) => entry.visibilityState === 'visible').length
    + applicableFieldEntries.filter((entry) => entry.visibilityState === 'visible').length;
  const directFieldCount = literalFieldEntries.length + referenceFieldEntries.length;
  const directVisibleFieldCount = literalFieldEntries.filter((entry) => entry.visibilityState === 'visible').length
    + referenceFieldEntries.filter((entry) => entry.visibilityState === 'visible').length;
  const getVisibleApplicableFieldCount = (entries: typeof applicableFieldEntries) => (
    entries.filter((entry) => entry.visibilityState === 'visible').length
  );
  const directCollapsed = getGroupCollapsed('direct-properties');
  const hiddenPaneCollapsed = getGroupCollapsed('hidden-properties', true);
  const hasMovableShapeFields = applicableGroupEntries.some(({ entries }) => (
    entries.some((entry) => entry.visibilityState === 'visible' && Boolean(entry.field.propertyShapeId))
  ));

  const handleApplyIri = () => {
    if (!iriChanged || !iriIsValid || isProtected) {
      return;
    }

    const renamed = renameResourceIri(iri, proposedIri);
    setRenameMessage(renamed ? 'IRI updated' : 'This IRI already exists.');
  };

  const moveShapeField = (
    entries: typeof applicableFieldEntries,
    predicateIri: string,
    direction: 'up' | 'down',
  ) => {
    const movableEntries = entries.filter((entry) => (
      entry.visibilityState === 'visible' && Boolean(entry.field.propertyShapeId)
    ));
    const currentIndex = movableEntries.findIndex((entry) => entry.field.predicateIri === predicateIri);
    const nextIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= movableEntries.length) {
      return;
    }

    const nextEntries = [...movableEntries];
    [nextEntries[currentIndex], nextEntries[nextIndex]] = [nextEntries[nextIndex], nextEntries[currentIndex]];
    updateResourceFieldOrder(nextEntries.map((entry, index) => ({
      propertyShapeId: entry.field.propertyShapeId!,
      order: index + 1,
    })));
  };

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div>
          <h2 style={titleStyle}>{title}</h2>
          <p style={introStyle}>{formModel.identity.displayLabel}</p>
        </div>
      </header>

      <section style={sectionStyle}>
        <h3 style={sectionTitleStyle}>Identity</h3>
        <div style={formGridStyle}>
          <label style={labelStyle}>Prefix</label>
          <select
            style={isProtected ? readOnlyInputStyle : inputStyle}
            value={prefix}
            disabled={isProtected}
            onChange={(event) => setPrefix(event.target.value)}
          >
            {prefixOptions.map((prefixOption) => (
              <option key={prefixOption} value={prefixOption}>
                {prefixOption}:
              </option>
            ))}
          </select>

          {showLocalNameInput && (
            <>
              <label style={labelStyle}>Local name</label>
              <input
                type="text"
                style={isProtected ? readOnlyInputStyle : inputStyle}
                value={localName}
                disabled={isProtected}
                onChange={(event) => setLocalName(event.target.value)}
              />
            </>
          )}

          <label style={labelStyle}>IRI</label>
          <div>
            <div style={wideFieldScrollStyle}>
              <input type="text" style={wideReadOnlyInputStyle} value={proposedIri} readOnly />
            </div>
            {duplicateIri && <p style={errorTextStyle}>This IRI already exists.</p>}
            {isProtected && <p style={hintTextStyle}>{protectedMessage}</p>}
          </div>

          <span />
          <div style={buttonRowStyle}>
            <button
              style={primaryButtonStyle}
              disabled={!iriChanged || !iriIsValid || isProtected}
              onClick={handleApplyIri}
            >
              Apply IRI change
            </button>
            {renameMessage && <span style={hintTextStyle}>{renameMessage}</span>}
          </div>
        </div>
      </section>

      <section style={sectionStyle}>
        <div style={sectionHeaderRowStyle}>
          <h3 style={sectionHeaderTitleStyle}>{sectionTitle}</h3>
          {hasMovableShapeFields && (
            <button
              style={secondaryButtonStyle}
              onClick={() => setIsReorderMode((currentValue) => !currentValue)}
            >
              <ArrowUpDown size={14} />
              <span>{isReorderMode ? 'Done' : 'Reorder'}</span>
            </button>
          )}
        </div>
        <div style={attributeBlocksStyle}>
          <CollapsibleFieldGroup
            title="Direct properties"
            count={directVisibleFieldCount}
            collapsed={directCollapsed}
            onToggle={() => setGroupCollapsed('direct-properties', !directCollapsed)}
          >
            {literalFieldEntries
              .filter((entry) => entry.visibilityState === 'visible')
              .map(({ config }) => (
                <LiteralField
                  key={config.predicateIri}
                  subjectIri={iri}
                  field={getField(config.predicateIri)}
                  config={config}
                  visibilityControl={{
                    state: getVisibilityState(config.predicateIri, 'direct'),
                    setState: (state) => setVisibilityState(config.predicateIri, 'direct', state),
                  }}
                />
              ))}

            {referenceFieldEntries
              .filter((entry) => entry.visibilityState === 'visible')
              .map(({ config }) => (
                <ReferenceField
                  key={config.predicateIri}
                  subjectIri={iri}
                  field={getField(config.predicateIri)}
                  config={config}
                  visibilityControl={{
                    state: getVisibilityState(config.predicateIri, 'direct'),
                    setState: (state) => setVisibilityState(config.predicateIri, 'direct', state),
                  }}
                />
              ))}

            {directFieldCount > 0 && directVisibleFieldCount === 0 && (
              <p style={hintTextStyle}>No visible direct properties.</p>
            )}
          </CollapsibleFieldGroup>

          {applicableGroupEntries.map(({ group, entries }) => {
            const groupId = `field-group:${group.id}`;
            const groupCollapsed = getGroupCollapsed(groupId);
            const visibleGroupFieldCount = getVisibleApplicableFieldCount(entries);

            return (
              <CollapsibleFieldGroup
                key={group.id}
                title={group.label}
                count={visibleGroupFieldCount}
                collapsed={groupCollapsed}
                onToggle={() => setGroupCollapsed(groupId, !groupCollapsed)}
              >
                {entries
                  .filter((entry) => entry.visibilityState === 'visible')
                  .map(({ field }) => {
                    const movableEntries = entries.filter((entry) => (
                      entry.visibilityState === 'visible' && Boolean(entry.field.propertyShapeId)
                    ));
                    const movableIndex = movableEntries.findIndex((entry) => entry.field.predicateIri === field.predicateIri);
                    const orderControls = isReorderMode && field.propertyShapeId
                      ? {
                        canMoveUp: movableIndex > 0,
                        canMoveDown: movableIndex >= 0 && movableIndex < movableEntries.length - 1,
                        onMoveUp: () => moveShapeField(entries, field.predicateIri, 'up'),
                        onMoveDown: () => moveShapeField(entries, field.predicateIri, 'down'),
                      }
                      : undefined;

                    return (
                    <ApplicableLiteralField
                      key={field.predicateIri}
                      field={field}
                      orderControls={orderControls}
                      visibilityControl={{
                        state: getVisibilityState(field.predicateIri, field.source),
                        setState: (state) => setVisibilityState(field.predicateIri, field.source, state),
                      }}
                    />
                    );
                  })}

                {visibleGroupFieldCount === 0 && (
                  <p style={hintTextStyle}>No visible properties in this group.</p>
                )}
              </CollapsibleFieldGroup>
            );
          })}

          {visibleFieldCount === 0 && (
            <p style={hintTextStyle}>All properties are hidden for this resource.</p>
          )}
        </div>
      </section>

      {hiddenFields.length > 0 && (
        <section style={sectionStyle}>
          <button
            style={hiddenPaneButtonStyle}
            onClick={() => setGroupCollapsed('hidden-properties', !hiddenPaneCollapsed)}
          >
            {hiddenPaneCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
            <span>Hidden properties ({hiddenFields.length})</span>
            {hiddenErrorCount > 0 && (
              <span style={errorBadgeStyle}>{hiddenErrorCount}</span>
            )}
            {hiddenWarningCount > 0 && (
              <span style={warningBadgeStyle}>{hiddenWarningCount}</span>
            )}
          </button>
          {!hiddenPaneCollapsed && (
            <div style={hiddenFieldListStyle}>
              {hiddenFields.map((field) => (
                <div key={field.id} style={hiddenFieldRowStyle}>
                  <div style={hiddenFieldTextStyle}>
                    <span style={hiddenFieldLabelStyle}>{field.label}</span>
                    {field.diagnostics.length > 0 && (
                      <span style={hiddenFieldDiagnosticStyle}>
                        {getHighestSeverity(field.diagnostics)}: {field.diagnostics[0].message}
                      </span>
                    )}
                  </div>
                  <button
                    style={iconButtonStyle}
                    title={`Show ${field.label} on this resource`}
                    onClick={() => setVisibilityState(field.predicateIri, field.source, 'visible')}
                  >
                    <Eye size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

const containerStyle: CSSProperties = {
  padding: '16px',
  maxWidth: 'none',
  margin: '0 auto',
  color: 'var(--text-primary)',
};

const headerStyle: CSSProperties = {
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
  overflowWrap: 'anywhere',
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

const sectionHeaderTitleStyle: CSSProperties = {
  ...sectionTitleStyle,
  margin: 0,
};

const sectionHeaderRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '10px',
  marginBottom: '12px',
};

const formGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '150px minmax(0, 1fr)',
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

const readOnlyInputStyle: CSSProperties = {
  ...inputStyle,
  color: 'var(--text-secondary)',
  backgroundColor: 'var(--bg-secondary)',
};

const wideReadOnlyInputStyle: CSSProperties = {
  ...readOnlyInputStyle,
  width: '300%',
  minWidth: '960px',
};

const wideFieldScrollStyle: CSSProperties = {
  width: '100%',
  overflowX: 'auto',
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
};

const attributeBlocksStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '18px',
};

const fieldGroupStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const fieldGroupHeaderStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: 0,
  fontSize: '13px',
  fontWeight: 600,
  textAlign: 'left',
};

const fieldGroupCountStyle: CSSProperties = {
  color: 'var(--text-secondary)',
  fontSize: '12px',
  fontWeight: 400,
};

const fieldGroupBodyStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '18px',
};

const attributeHeaderStyle: CSSProperties = {
  color: 'var(--text-secondary)',
  fontSize: '13px',
  fontFamily: 'monospace',
  marginBottom: '6px',
};

const attributeFieldStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const orderedFieldStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '30px minmax(0, 1fr)',
  gap: '8px',
  alignItems: 'start',
};

const orderControlsStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '3px',
  paddingTop: '19px',
};

const attributeRowsStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

const attributeRowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '28px minmax(0, 1fr) 30px 30px 30px',
  gap: '6px',
  alignItems: 'center',
};

const referenceRowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 30px 30px 30px',
  gap: '6px',
  alignItems: 'center',
};

const flagStyle: CSSProperties = {
  fontSize: '18px',
  lineHeight: 1,
  textAlign: 'center',
};

const attributeValueInputStyle: CSSProperties = {
  ...inputStyle,
  padding: '5px 8px',
};

const iconButtonStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '4px',
  borderRadius: '3px',
};

const buttonRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
};

const primaryButtonStyle: CSSProperties = {
  backgroundColor: 'var(--accent)',
  border: 'none',
  color: '#fff',
  padding: '7px 12px',
  borderRadius: '3px',
  fontSize: '13px',
  cursor: 'pointer',
};

const secondaryButtonStyle: CSSProperties = {
  backgroundColor: 'var(--bg-tertiary)',
  border: '1px solid var(--border)',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '5px 8px',
  borderRadius: '3px',
  fontSize: '12px',
};

const hiddenPaneButtonStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '14px',
  fontWeight: 600,
  padding: 0,
};

const hiddenFieldListStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  marginTop: '12px',
};

const hiddenFieldRowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 30px',
  gap: '6px',
  alignItems: 'center',
};

const hiddenFieldLabelStyle: CSSProperties = {
  color: 'var(--text-secondary)',
  fontSize: '13px',
  fontFamily: 'monospace',
  overflowWrap: 'anywhere',
};

const hiddenFieldTextStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '3px',
};

const hiddenFieldDiagnosticStyle: CSSProperties = {
  color: '#d7ba7d',
  fontSize: '12px',
  overflowWrap: 'anywhere',
};

const badgeBaseStyle: CSSProperties = {
  borderRadius: '999px',
  color: '#fff',
  fontSize: '11px',
  lineHeight: 1,
  minWidth: '18px',
  padding: '3px 6px',
  textAlign: 'center',
};

const errorBadgeStyle: CSSProperties = {
  ...badgeBaseStyle,
  backgroundColor: '#d16969',
};

const warningBadgeStyle: CSSProperties = {
  ...badgeBaseStyle,
  backgroundColor: '#d7ba7d',
  color: '#1e1e1e',
};
