import { BaseEdge, EdgeLabelRenderer, type EdgeProps, getSmoothStepPath, getStraightPath, Position } from '@xyflow/react';

interface PropertyEdgeData {
  inherited?: boolean;
}

export function PropertyEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  label,
  markerEnd,
  data,
}: EdgeProps) {
  const inherited = (data as PropertyEdgeData | undefined)?.inherited ?? false;
  const stroke = inherited ? '#9A9A9A' : '#000';
  const textColor = inherited ? '#6F6F6F' : '#000';

  // Offset so the lollipop touches the left edge of the target box without overlapping it.
  const radius = 6;
  const offset = radius + 1; // 1px for half stroke width to perfectly touch the border
  const cX = targetX - offset;
  const pathTargetX = cX - radius;

  // Use straight line if perfectly or nearly aligned, otherwise step routing
  const isStraight = Math.abs(sourceY - targetY) < 5;
  
  const [edgePath, labelX, labelY] = isStraight
    ? getStraightPath({
        sourceX,
        sourceY,
        targetX: pathTargetX,
        targetY,
      })
    : getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition: Position.Right,
        targetX: pathTargetX,
        targetY,
        targetPosition: Position.Left,
        borderRadius: 5,
      });

  return (
    <>
      {/* Halo for crossing lines: creates a "gap" effect when crossing other lines */}
      <BaseEdge 
        path={edgePath} 
        style={{
          stroke: '#F8F9FA', // Matches canvas background
          strokeWidth: 8,
        }} 
      />
      
      {/* The main straight line */}
      <BaseEdge 
        path={edgePath} 
        markerEnd={markerEnd} 
        style={{
          stroke,
          strokeWidth: 2,
        }} 
      />
      
      {/* The lollipop end (circle on the target side) */}
      <circle 
        cx={cX} 
        cy={targetY} 
        r={radius} 
        fill="#FFFFFF" 
        stroke={stroke}
        strokeWidth={2} 
      />

      {/* The label above the line */}
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -100%) translate(${labelX}px,${labelY - 5}px)`,
              background: 'transparent',
              padding: 0,
              fontFamily: 'Inter, Arial, sans-serif',
              fontSize: '14px',
              color: textColor,
              pointerEvents: 'none',
              fontWeight: 500,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
