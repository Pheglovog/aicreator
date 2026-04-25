import { useState } from 'react';
import type { ModuleData } from '../../../stores/editor-store';
import { api } from '../../../api/client';

interface Props {
  moduleData: ModuleData;
}

export function IOTab({ moduleData }: Props) {
  const [inputJSON, setInputJSON] = useState('{}');
  const [output, setOutput] = useState<Record<string, any> | null>(null);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);
  const [execTime, setExecTime] = useState<number | null>(null);

  const inputFields = Object.entries(moduleData.inputSchema || {});

  const handleRun = async () => {
    setRunning(true);
    setError('');
    setOutput(null);
    try {
      const input = JSON.parse(inputJSON);
      const result = await api.runModule(moduleData.id, { input });
      if (result.error) {
        setError(result.error);
      } else {
        setOutput(result.output);
        setExecTime(result.executionTimeMs);
      }
    } catch (e: any) {
      setError(e.message || 'Execution failed');
    }
    setRunning(false);
  };

  return (
    <div>
      <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>INPUT</h4>

      {inputFields.length > 0 ? (
        <div style={{ marginBottom: 8 }}>
          {inputFields.map(([key, schema]: [string, any]) => (
            <div key={key} style={{ marginBottom: 4 }}>
              <label style={{ fontSize: 10, color: '#64748B', display: 'block' }}>{key} ({schema.type || 'any'})</label>
              <input
                style={inputStyle}
                placeholder={schema.description || key}
                onChange={(e) => {
                  try {
                    const input = JSON.parse(inputJSON);
                    input[key] = e.target.value;
                    setInputJSON(JSON.stringify(input, null, 2));
                  } catch {
                    // ignore parse errors during typing
                  }
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      <textarea
        value={inputJSON}
        onChange={(e) => setInputJSON(e.target.value)}
        rows={4}
        placeholder="JSON input"
        style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 10, resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
      />

      <button
        onClick={handleRun}
        disabled={running}
        style={{
          ...btnStyle,
          width: '100%',
          marginTop: 4,
          background: running ? '#334155' : '#3B82F6',
        }}
      >
        {running ? 'Running...' : 'Run Module'}
      </button>

      {execTime !== null && (
        <p style={{ fontSize: 10, color: '#64748B', marginTop: 4 }}>Execution time: {execTime}ms</p>
      )}

      <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginTop: 16, marginBottom: 8 }}>OUTPUT</h4>
      {output ? (
        <pre style={{
          background: '#0F172A',
          padding: 8,
          borderRadius: 4,
          fontSize: 10,
          color: '#94A3B8',
          overflow: 'auto',
          maxHeight: 200,
          whiteSpace: 'pre-wrap',
        }}>
          {JSON.stringify(output, null, 2)}
        </pre>
      ) : error ? (
        <div style={{
          background: '#7F1D1D',
          padding: 8,
          borderRadius: 4,
          fontSize: 10,
          color: '#FCA5A5',
        }}>
          {error}
        </div>
      ) : (
        <p style={{ color: '#64748B', fontSize: 12 }}>Run the module to see output.</p>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: '#334155',
  border: 'none',
  color: '#E2E8F0',
  cursor: 'pointer',
  borderRadius: 4,
  padding: '4px 10px',
  fontSize: 11,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '4px 6px',
  background: '#0F172A',
  border: '1px solid #334155',
  borderRadius: 4,
  color: '#E2E8F0',
  fontSize: 11,
  boxSizing: 'border-box',
};
