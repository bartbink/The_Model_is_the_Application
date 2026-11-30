import type { ResourceFieldSource, ResourceFormResourceType } from './ResourceFormEngine';

export type ResourceFieldVisibilityState = 'hidden' | 'visible';
export type ResourceFormHierarchyType = Exclude<ResourceFormResourceType, 'generic'>;
export type ResourceFormGroupState = 'collapsed' | 'expanded';

export interface ResourceFieldVisibilityKey {
  ontologyGraphIri: string;
  resourceType: ResourceFormHierarchyType;
  resourceIri: string;
  predicateIri: string;
  source: ResourceFieldSource;
}

export interface ResourceFieldVisibilityRecord extends ResourceFieldVisibilityKey {
  state: ResourceFieldVisibilityState;
}

export interface ResourceFormGroupKey {
  ontologyGraphIri: string;
  resourceType: ResourceFormHierarchyType;
  resourceIri: string;
  groupId: string;
}

export interface ResourceFormGroupRecord extends ResourceFormGroupKey {
  state: ResourceFormGroupState;
}

export interface EffectiveResourceFieldVisibilityInput extends ResourceFieldVisibilityKey {
  ancestorIris: string[];
}

export interface FormPresentationGraphSnapshot {
  visibilityRecords: ResourceFieldVisibilityRecord[];
  groupRecords: ResourceFormGroupRecord[];
}

function makeVisibilityKey(key: ResourceFieldVisibilityKey): string {
  return [
    key.ontologyGraphIri,
    key.resourceType,
    key.resourceIri,
    key.predicateIri,
    key.source,
  ].join('\u001f');
}

function makeGroupKey(key: ResourceFormGroupKey): string {
  return [
    key.ontologyGraphIri,
    key.resourceType,
    key.resourceIri,
    key.groupId,
  ].join('\u001f');
}

export class FormPresentationGraph {
  private visibilityRecords = new Map<string, ResourceFieldVisibilityRecord>();
  private groupRecords = new Map<string, ResourceFormGroupRecord>();

  public static fromSnapshot(snapshot: Partial<FormPresentationGraphSnapshot> | null | undefined): FormPresentationGraph {
    const graph = new FormPresentationGraph();

    snapshot?.visibilityRecords?.forEach((record) => {
      graph.setFieldVisibility(record, record.state);
    });

    snapshot?.groupRecords?.forEach((record) => {
      graph.setGroupCollapsed(record, record.state === 'collapsed');
    });

    return graph;
  }

  public clone(): FormPresentationGraph {
    return FormPresentationGraph.fromSnapshot(this.export());
  }

  public export(): FormPresentationGraphSnapshot {
    return {
      visibilityRecords: Array.from(this.visibilityRecords.values())
        .sort((left, right) => makeVisibilityKey(left).localeCompare(makeVisibilityKey(right))),
      groupRecords: Array.from(this.groupRecords.values())
        .sort((left, right) => makeGroupKey(left).localeCompare(makeGroupKey(right))),
    };
  }

  public setFieldVisibility(
    key: ResourceFieldVisibilityKey,
    state: ResourceFieldVisibilityState,
  ): void {
    this.visibilityRecords.set(makeVisibilityKey(key), { ...key, state });
  }

  public getExplicitFieldVisibility(
    key: ResourceFieldVisibilityKey,
  ): ResourceFieldVisibilityState | undefined {
    return this.visibilityRecords.get(makeVisibilityKey(key))?.state;
  }

  public getEffectiveFieldVisibility(
    input: EffectiveResourceFieldVisibilityInput,
  ): ResourceFieldVisibilityState {
    const explicitState = this.getExplicitFieldVisibility(input);

    if (explicitState) {
      return explicitState;
    }

    for (const ancestorIri of input.ancestorIris) {
      const ancestorState = this.getExplicitFieldVisibility({
        ...input,
        resourceIri: ancestorIri,
      });

      if (ancestorState) {
        return ancestorState;
      }
    }

    return 'visible';
  }

  public setGroupCollapsed(
    key: ResourceFormGroupKey,
    collapsed: boolean,
  ): void {
    this.groupRecords.set(makeGroupKey(key), {
      ...key,
      state: collapsed ? 'collapsed' : 'expanded',
    });
  }

  public getGroupCollapsed(
    key: ResourceFormGroupKey,
    defaultCollapsed = false,
  ): boolean {
    const state = this.groupRecords.get(makeGroupKey(key))?.state;

    if (!state) {
      return defaultCollapsed;
    }

    return state === 'collapsed';
  }

  public renameResource(oldIri: string, newIri: string): void {
    const renamedRecords = Array.from(this.visibilityRecords.values()).map((record) => ({
      ...record,
      resourceIri: record.resourceIri === oldIri ? newIri : record.resourceIri,
      predicateIri: record.predicateIri === oldIri ? newIri : record.predicateIri,
    }));

    this.visibilityRecords.clear();
    renamedRecords.forEach((record) => {
      this.visibilityRecords.set(makeVisibilityKey(record), record);
    });

    const renamedGroupRecords = Array.from(this.groupRecords.values()).map((record) => ({
      ...record,
      resourceIri: record.resourceIri === oldIri ? newIri : record.resourceIri,
    }));

    this.groupRecords.clear();
    renamedGroupRecords.forEach((record) => {
      this.groupRecords.set(makeGroupKey(record), record);
    });
  }
}
