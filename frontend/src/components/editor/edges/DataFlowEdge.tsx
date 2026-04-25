import { memo, useState } from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from '@xyflow/react';
import { theme } from '../../../theme';

function DataFlowEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  sourceHandleId,
  targetHandleId,
  data,
  style,
}: EdgeProps) {
  const [hovered, setHovered] = useState(false);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const label = [sourceHandleId, targetHandleId].filter(Boolean).join(' → ');
  const isInvalid = (data as any)?._validationStatus === 'invalid';
  const errors: string[] = (data as any)?._validationErrors || [];
  const strokeColor = isInvalid ? theme.error : '#475569';
  const strokeWidth = isInvalid ? 2.5 : 2;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: strokeColor,
          strokeWidth,
          ...style,
        }}
      />

      {/* Warning icon at midpoint for invalid connections */}
      {isInvalid && (
        <EdgeLabelRenderer>
          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY - 16}px)`,
              background: theme.error,
              borderRadius: '50%',
              width: 16,
              height: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 10,
              color: '#fff',
              fontWeight: 700,
              pointerEvents: 'all',
              cursor: 'pointer',
              boxShadow: `0 0 6px ${theme.error}66`,
              zIndex: 10,
            }}
            className="nodrag nopan"
            title={errors.join('\n')}
          >
            !
          </div>
        </EdgeLabelRenderer>
      )}

      {/* Error tooltip on hover */}
      {isInvalid && hovered && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, 0) translate(${labelX}px, ${labelY + 8}px)`,
              background: theme.bgCard,
              border: `1px solid ${theme.error}`,
              borderRadius: 6,
              padding: '8px 10px',
              fontSize: 10,
              color: theme.textPrimary,
              pointerEvents: 'all',
              whiteSpace: 'nowrap',
              zIndex: 20,
              boxShadow: `0 4px 12px rgba(0,0,0,0.4)`,
              maxWidth: 300,
            }}
            className="nodrag nopan"
          >
            <div style={{ fontWeight: 600, color: theme.error, marginBottom: 4 }}>
              Schema Mismatch
            </div>
            {errors.map((err, i) => (
              <div key={i} style={{ color: theme.textSecondary, lineHeight: '16px' }}>
                {err}
              </div>
            ))}
            <div style={{
              marginTop: 6, borderTop: `1px solid ${theme.border}`,
              paddingTop: 6, color: theme.textMuted,
            }}>
              Suggestions: Edit source schema · Edit target schema · Add adapter
            </div>
          </div>
        </EdgeLabelRenderer>
      )}

      {/* Data flow label */}
      {label && !isInvalid && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: '#1E293B',
              border: '1px solid #334155',
              borderRadius: 4,
              padding: '1px 6px',
              fontSize: 10,
              color: '#94A3B8',
              pointerEvents: 'all',
              whiteSpace: 'nowrap',
            }}
            className="nodrag nopan"
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const DataFlowEdge = memo(DataFlowEdgeComponent);
