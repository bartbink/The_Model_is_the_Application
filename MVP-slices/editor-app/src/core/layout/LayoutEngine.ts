export interface NodePosition {
  x: number;
  y: number;
}

export class LayoutEngine {
  private positions: Map<string, NodePosition>;

  constructor() {
    this.positions = new Map();
  }

  public getPosition(iri: string): NodePosition | undefined {
    return this.positions.get(iri);
  }

  public setPosition(iri: string, position: NodePosition): void {
    this.positions.set(iri, position);
  }

  public renamePosition(oldIri: string, newIri: string): void {
    const position = this.positions.get(oldIri);
    if (!position) {
      return;
    }

    this.positions.delete(oldIri);
    this.positions.set(newIri, position);
  }

  public renamePositions(renamedIris: Map<string, string>): void {
    renamedIris.forEach((newIri, oldIri) => {
      this.renamePosition(oldIri, newIri);
    });
  }

  public hasPosition(iri: string): boolean {
    return this.positions.has(iri);
  }

  public clear(): void {
    this.positions.clear();
  }

  public export(): Record<string, NodePosition> {
    return Object.fromEntries(this.positions.entries());
  }

  public import(data: Record<string, NodePosition>): void {
    this.positions = new Map(Object.entries(data));
  }
}
