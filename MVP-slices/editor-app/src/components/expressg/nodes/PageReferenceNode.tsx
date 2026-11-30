import { Handle, Position } from '@xyflow/react';

export interface PageReferenceNodeData {
  label: string;
  inherited?: boolean;
}

export function PageReferenceNode({ data }: { data: PageReferenceNodeData }) {
  const inherited = data.inherited ?? false;

  return (
    <div
      style={{
        backgroundColor: inherited ? '#E5E5E5' : '#D8D8D8',
        border: `1.5px solid ${inherited ? '#9A9A9A' : '#7F7F7F'}`,
        borderRadius: '14px',
        minWidth: '100px',
        height: '32px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        boxSizing: 'border-box',
        padding: '0 14px',
        position: 'relative',
        color: inherited ? '#6F6F6F' : '#000',
        fontFamily: 'Inter, Arial, sans-serif',
        fontSize: '12px',
        whiteSpace: 'nowrap',
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: 'transparent', border: 'none' }} />
      {data.label}
    </div>
  );
}
