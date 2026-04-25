import { memo, useState, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ModuleData, LayerName } from '../../../stores/editor-store';
import { theme } from '../../../theme';

const GENERIC_HANDLE_SIZE = 10;

const statusColors: Record<string, string> = {
  untested: '#666666',
  passing: '#10B981',
  failing: '#EF4444',
  error: '#F59E0B',
};

function ModuleNodeComponent({ data: rawData, selected }: NodeProps) {
  const data = rawData as ModuleData & {
    _incomingLayers?: string[];
    _outgoingLayers?: string[];
    onOutputHandleClick?: (moduleId: string) => void;
  };
  const [hovered, setHovered] = useState(false);
  const inputFields = Object.entries(data.inputSchema || {});
  const outputFields = Object.entries(data.outputSchema || {});
  const langColor = theme.language[data.language] || '#666';
  const statusColor = statusColors[data.testStatus] || '#666';
  const layer = (data.layer || 'domain') as LayerName;
  const layerConfig = theme.layer[layer];
  const accentColor = layerConfig?.accent || theme.accent;

  const incomingLayers = data._incomingLayers || [];
  const outgoingLayers = data._outgoingLayers || [];

  const CARD_WIDTH = 120;
  const CONTENT_HEIGHT = 50;
  const LABEL_HEIGHT = 24;

  const handleOutputClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    data.onOutputHandleClick?.(data.id);
  }, [data.id, data.onOutputHandleClick]);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: theme.bgCard,
        border: selected
          ? `2px solid ${accentColor}`
          : hovered ? `1px solid ${layerConfig?.border || theme.border}` : `1px solid ${theme.border}`,
        borderRadius: 'var(--radius-md)',
        width: CARD_WIDTH,
        fontSize: 12,
        color: theme.textPrimary,
        overflow: 'visible',
        boxShadow: selected ? `0 0 10px ${accentColor}40` : hovered ? `0 2px 8px rgba(0,0,0,0.3)` : 'none',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
      }}
    >
      {/* Generic Input Handle — left side, always visible */}
      <Handle
        type="target"
        position={Position.Left}
        id="__input"
        style={{
          background: accentColor,
          width: GENERIC_HANDLE_SIZE,
          height: GENERIC_HANDLE_SIZE,
          top: CONTENT_HEIGHT / 2 - GENERIC_HANDLE_SIZE / 2,
          border: `1.5px solid ${theme.bgCard}`,
          cursor: 'pointer',
          zIndex: 10,
        }}
      />

      {/* Input Handles — left side (schema fields) */}
      {inputFields.map(([key], i) => {
        const total = inputFields.length;
        const y = CONTENT_HEIGHT / 2 + (i - (total - 1) / 2) * 16;
        return (
          <Handle
            key={`in-${key}`}
            type="target"
            position={Position.Left}
            id={key}
            style={{
              background: accentColor,
              width: 8,
              height: 8,
              top: y,
              border: `1.5px solid ${theme.bgCard}`,
            }}
          />
        );
      })}

      {/* === Upper Content Area === */}
      <div style={{
        height: CONTENT_HEIGHT,
        background: 'rgba(255, 255, 255, 0.04)',
        borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: '6px 8px',
        position: 'relative',
      }}>
        {/* Language color bar */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: langColor,
          borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
        }} />

        {/* Test status dot */}
        <span style={{
          position: 'absolute',
          top: 6,
          right: 6,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: statusColor,
          flexShrink: 0,
        }} />

        {/* Module name */}
        <span style={{
          fontSize: 10,
          fontWeight: 500,
          color: theme.textPrimary,
          textAlign: 'center',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '100%',
        }}>
          {data.name}
        </span>
      </div>

      {/* === Lower Label Area === */}
      <div style={{
        height: LABEL_HEIGHT,
        margin: '0 6px 6px',
        background: accentColor,
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 10,
        fontWeight: 600,
        color: '#000',
        padding: '0 8px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {data.description || data.name || layer}
      </div>

      {/* Connection indicators */}
      {(incomingLayers.length > 0 || outgoingLayers.length > 0) && (
        <div style={{
          display: 'flex',
          gap: 3,
          padding: '0 6px 4px',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}>
          {incomingLayers.map(l => {
            const c = theme.layer[l as LayerName];
            return (
              <span key={`in-${l}`} style={{
                fontSize: 8,
                padding: '0 3px',
                borderRadius: 2,
                background: (c?.border || theme.border),
                color: c?.accent || theme.textMuted,
                lineHeight: '14px',
              }}>
                ← {l.slice(0, 3)}
              </span>
            );
          })}
          {outgoingLayers.map(l => {
            const c = theme.layer[l as LayerName];
            return (
              <span key={`out-${l}`} style={{
                fontSize: 8,
                padding: '0 3px',
                borderRadius: 2,
                background: (c?.border || theme.border),
                color: c?.accent || theme.textMuted,
                lineHeight: '14px',
              }}>
                → {l.slice(0, 3)}
              </span>
            );
          })}
        </div>
      )}

      {/* Hidden Handle for __output (ReactFlow drag-to-connect) */}
      <Handle
        type="source"
        position={Position.Right}
        id="__output"
        style={{
          background: 'transparent',
          width: GENERIC_HANDLE_SIZE,
          height: GENERIC_HANDLE_SIZE,
          top: CONTENT_HEIGHT / 2 - GENERIC_HANDLE_SIZE / 2,
          border: 'none',
          opacity: 0,
          zIndex: 9,
        }}
      />

      {/* Generic Output Handle — right side, always visible, clickable */}
      <div
        onClick={handleOutputClick}
        style={{
          position: 'absolute',
          right: -GENERIC_HANDLE_SIZE / 2,
          top: CONTENT_HEIGHT / 2 - GENERIC_HANDLE_SIZE / 2,
          width: GENERIC_HANDLE_SIZE,
          height: GENERIC_HANDLE_SIZE,
          borderRadius: '50%',
          background: accentColor,
          border: `1.5px solid ${theme.bgCard}`,
          cursor: 'pointer',
          zIndex: 10,
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.3)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 8px ${accentColor}`;
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        }}
      />

      {/* Output Handles — right side (schema fields) */}
      {outputFields.map(([key], i) => {
        const total = outputFields.length;
        const y = CONTENT_HEIGHT / 2 + (i - (total - 1) / 2) * 16;
        return (
          <Handle
            key={`out-${key}`}
            type="source"
            position={Position.Right}
            id={key}
            style={{
              background: accentColor,
              width: 8,
              height: 8,
              top: y,
              border: `1.5px solid ${theme.bgCard}`,
            }}
          />
        );
      })}
    </div>
  );
}

export const ModuleNode = memo(ModuleNodeComponent);
