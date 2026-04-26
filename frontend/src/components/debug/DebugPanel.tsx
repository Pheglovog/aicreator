import { useState, useCallback } from 'react';
import { useDebugStore } from '../../stores/debug-store';
import { BreakpointPanel } from './BreakpointPanel';
import { VariablesPanel } from './VariablesPanel';
import { CallStackPanel } from './CallStackPanel';
import { WatchPanel } from './WatchPanel';
import { theme } from '../../theme';

const DEBUG_TABS = [
  { key: 'variables' as const, label: 'Variables' },
  { key: 'callstack' as const, label: 'Call Stack' },
  { key: 'breakpoints' as const, label: 'Breakpoints' },
  { key: 'watch' as const, label: 'Watch' },
];

export function DebugPanel({ moduleId }: { moduleId: string }) {
  const [activeTab, setActiveTab] = useState<'variables' | 'callstack' | 'breakpoints' | 'watch'>('variables');
  const executionState = useDebugStore(s => s.executionState);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: theme.bgPanel,
      borderTop: `2px solid ${theme.accent}44`,
    }}>
      {/* Debug toolbar */}
      <DebugToolbar moduleId={moduleId} />

      {/* Status indicator */}
      <div style={{
        padding: '4px 12px',
        fontSize: 10,
        color: executionState === 'paused' ? '#F59E0B' : executionState === 'running' ? '#22C55E' : theme.textMuted,
        background: theme.bgCard,
        borderBottom: `1px solid ${theme.border}`,
      }}>
        {executionState === 'idle' && 'No active debug session'}
        {executionState === 'running' && 'Running...'}
        {executionState === 'paused' && 'Paused at breakpoint'}
        {executionState === 'stopped' && 'Debug session ended'}
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${theme.border}`, flexShrink: 0 }}>
        {DEBUG_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              padding: '6px 2px',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.key ? `2px solid ${theme.accent}` : '2px solid transparent',
              color: activeTab === tab.key ? theme.accent : theme.textSecondary,
              cursor: 'pointer',
              fontSize: 10,
              fontWeight: activeTab === tab.key ? 600 : 400,
              whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
        {activeTab === 'variables' && <VariablesPanel />}
        {activeTab === 'callstack' && <CallStackPanel />}
        {activeTab === 'breakpoints' && <BreakpointPanel moduleId={moduleId} />}
        {activeTab === 'watch' && <WatchPanel />}
      </div>
    </div>
  );
}

function DebugToolbar({ moduleId }: { moduleId: string }) {
  const executionState = useDebugStore(s => s.executionState);
  const sessionId = useDebugStore(s => s.sessionId);

  const handleStart = useCallback(async () => {
    // Create debug session via API
    try {
      const res = await fetch('/api/v1/dap/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId, language: 'go' }), // TODO: detect language
      });
      const data = await res.json();
      if (data.sessionId) {
        useDebugStore.getState().setSessionId(data.sessionId);
        useDebugStore.getState().setExecutionState('running');
      }
    } catch (err) {
      console.error('Failed to start debug session:', err);
    }
  }, [moduleId]);

  const handleContinue = useCallback(() => {
    // TODO: Send continue DAP request via WebSocket
    useDebugStore.getState().setExecutionState('running');
  }, []);

  const handleStepOver = useCallback(() => {
    // TODO: Send stepOver DAP request
  }, []);

  const handleStepInto = useCallback(() => {
    // TODO: Send stepInto DAP request
  }, []);

  const handleStepOut = useCallback(() => {
    // TODO: Send stepOut DAP request
  }, []);

  const handleStop = useCallback(async () => {
    if (sessionId) {
      try {
        await fetch(`/api/v1/dap/session/${sessionId}`, { method: 'DELETE' });
      } catch {}
    }
    useDebugStore.getState().reset();
  }, [sessionId]);

  const btnBase: React.CSSProperties = {
    background: 'none',
    border: `1px solid ${theme.border}`,
    color: theme.textSecondary,
    borderRadius: 3,
    fontSize: 11,
    cursor: 'pointer',
    padding: '2px 8px',
    lineHeight: '18px',
  };

  return (
    <div style={{
      height: 32,
      display: 'flex',
      alignItems: 'center',
      padding: '0 8px',
      gap: 4,
      borderBottom: `1px solid ${theme.border}`,
      background: theme.bgCard,
    }}>
      <span style={{ fontSize: 10, fontWeight: 600, color: theme.textMuted, marginRight: 4 }}>DEBUG</span>
      {executionState === 'idle' || executionState === 'stopped' ? (
        <button onClick={handleStart} style={{ ...btnBase, borderColor: '#22C55E44', color: '#22C55E' }}>
          ▶ Start
        </button>
      ) : (
        <>
          <button onClick={handleContinue} disabled={executionState !== 'paused'} style={btnBase} title="Continue (F5)">
            ▶
          </button>
          <button onClick={handleStepOver} disabled={executionState !== 'paused'} style={btnBase} title="Step Over (F10)">
            ⤵
          </button>
          <button onClick={handleStepInto} disabled={executionState !== 'paused'} style={btnBase} title="Step Into (F11)">
            ⤓
          </button>
          <button onClick={handleStepOut} disabled={executionState !== 'paused'} style={btnBase} title="Step Out (Shift+F11)">
            ⤴
          </button>
          <button onClick={handleStop} style={{ ...btnBase, borderColor: '#EF444444', color: '#EF4444' }} title="Stop">
            ■ Stop
          </button>
        </>
      )}
    </div>
  );
}
