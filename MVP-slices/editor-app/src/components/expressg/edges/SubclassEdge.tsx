import { BaseEdge, type EdgeProps } from '@xyflow/react';

export function SubclassEdge({
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}: EdgeProps) {
  const radius = 7;
  const edgeData = data as { routeOffset?: number; routeCount?: number; showDistinctMark?: boolean } | undefined;
  const routeOffset = edgeData?.routeOffset ?? 0;
  const routeDepth = routeOffset;
  const routeX = Math.min(sourceX, targetX) - 120 - routeDepth * 42;
  const circleX = targetX - radius - 1;
  const pathTargetX = circleX - radius;
  const edgePath = `M ${sourceX} ${sourceY} H ${routeX} V ${targetY} H ${pathTargetX}`;
  const distinctMarkX = routeX + 10;
  const distinctMarkY = targetY + 18;

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={{
          stroke: '#000',
          strokeWidth: 5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }}
      />
      <circle
        cx={circleX}
        cy={targetY}
        r={radius}
        fill="#FFFFFF"
        stroke="#000"
        strokeWidth={3}
      />
      {edgeData?.showDistinctMark && (
        <text
          x={distinctMarkX}
          y={distinctMarkY}
          fill="#000"
          fontFamily="Inter, Arial, sans-serif"
          fontSize={13}
          fontWeight={700}
          pointerEvents="none"
        >
          1
        </text>
      )}
    </>
  );
}
