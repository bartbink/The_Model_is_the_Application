import { Handle, Position } from '@xyflow/react';

export interface DatatypeNodeData {
  label: string;
  isReference?: boolean;
  inherited?: boolean;
}

export function DatatypeNode({ data }: { data: DatatypeNodeData }) {
  const isReference = data.isReference ?? false;
  const inherited = data.inherited ?? false;
  const fill = inherited ? '#E5E5E5' : '#C6EFCE';
  const stroke = inherited ? '#9A9A9A' : '#006100';
  const textColor = inherited ? '#6F6F6F' : '#000';

  return (
    <div
      style={{
        backgroundColor: fill,
        border: `2px ${isReference ? 'dashed' : 'solid'} ${stroke}`,
        minWidth: '170px',
        height: '58px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        boxSizing: 'border-box',
        position: 'relative'
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: 'transparent', border: 'none' }} />
      
      {/* Vertical divider if not a reference (Shape A) */}
      {!isReference && (
        <div style={{
          position: 'absolute',
          right: '20px',
          top: 0,
          bottom: 0,
          width: '2px',
          backgroundColor: stroke
        }} />
      )}

      <div style={{ 
        fontFamily: 'Inter, Arial, sans-serif', 
        fontSize: '14px', 
        color: textColor,
        textAlign: 'center'
      }}>
        {data.label}
      </div>
    </div>
  );
}
