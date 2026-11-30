import { Handle, Position } from '@xyflow/react';

export interface PropertyData {
  iri: string;
  label: string;
  handleId?: string;
}

export interface ClassNodeData {
  label: string;
  properties?: PropertyData[];
  subclassSourceCount?: number;
  subclassTargetCount?: number;
}

export function ClassNode({ data }: { data: ClassNodeData }) {
  const properties = data.properties || [];
  const subclassSourceCount = data.subclassSourceCount || 0;
  const subclassTargetCount = data.subclassTargetCount || 0;
  
  // Base height of 58 as per Express-G spec
  const minHeight = 58;
  const propertySpacing = 74; // 58px (box height) + 16px (gap)
  const height = properties.length > 1 
    ? 29 + (properties.length - 1) * propertySpacing + 29 
    : minHeight;
  const subclassSlotCount = subclassTargetCount + subclassSourceCount;
  const getSubclassSlotTopOffset = (slotIndex: number) => {
    if (subclassSlotCount <= 1) {
      return height / 2;
    }

    return 14 + slotIndex * ((height - 28) / (subclassSlotCount - 1));
  };

  return (
    <div
      style={{
        backgroundColor: '#FFEB9C',
        border: '2px solid #9C5700',
        minWidth: '170px',
        height: `${height}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: properties.length === 0 ? 'center' : 'flex-start',
        alignItems: 'center',
        padding: '10px 0',
        boxSizing: 'border-box',
        position: 'relative'
      }}
    >
      {Array.from({ length: subclassTargetCount }).map((_, index) => (
        <Handle
          key={`subclass-target-${index}`}
          type="target"
          position={Position.Left}
          id={`subclass-target-${index}`}
          style={{
            top: `${getSubclassSlotTopOffset(index)}px`,
            background: 'transparent',
            border: 'none',
            left: '-1px',
          }}
        />
      ))}
      {Array.from({ length: subclassSourceCount }).map((_, index) => {
        const sourceSlotIndex = subclassSlotCount - 1 - index;
        const topOffset = subclassSourceCount === 1 && subclassTargetCount === 0
          ? height - 14
          : getSubclassSlotTopOffset(sourceSlotIndex);

        return (
          <Handle
            key={`subclass-source-${index}`}
            type="source"
            position={Position.Left}
            id={`subclass-source-${index}`}
            style={{
              top: `${topOffset}px`,
              background: 'transparent',
              border: 'none',
              left: '-1px',
            }}
          />
        );
      })}
      
      <div style={{ 
        fontFamily: 'Inter, Arial, sans-serif', 
        fontSize: '14px', 
        color: '#000',
        fontWeight: 'bold',
        textAlign: 'center',
        width: '100%'
      }}>
        {data.label}
      </div>

      {properties.map((prop, index) => {
        // topOffset is 27 instead of 29 because the absolute positioning is relative 
        // to the padding box, and we have a 2px top border. (27 + 2 = 29px absolute).
        const topOffset = 27 + index * propertySpacing;
        return (
          <Handle
            key={prop.handleId || prop.iri}
            type="source"
            position={Position.Right}
            id={prop.handleId || prop.iri}
            style={{
              top: `${topOffset}px`,
              background: 'transparent',
              border: 'none',
              right: '-1px' // Align with the border
            }}
          />
        );
      })}
    </div>
  );
}
