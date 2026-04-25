import { useState, useEffect } from 'react';
import type { ModuleData } from '../../../stores/editor-store';
import { api } from '../../../api/client';

interface Props {
  moduleData: ModuleData;
}

interface TestCase {
  id: string;
  name: string;
  description?: string;
  input: Record<string, any>;
  expectedOutput: Record<string, any>;
  latestStatus?: string;
}

export function TestsTab({ moduleData }: Props) {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newInput, setNewInput] = useState('{}');
  const [newOutput, setNewOutput] = useState('{}');
  const [runResults, setRunResults] = useState<Record<string, string>>({});

  useEffect(() => {
    loadTestCases();
  }, [moduleData.id]);

  const loadTestCases = async () => {
    setLoading(true);
    try {
      const cases = await api.listTestCases(moduleData.id);
      setTestCases(cases || []);
    } catch {
      setTestCases([]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    try {
      const input = JSON.parse(newInput);
      const output = JSON.parse(newOutput);
      await api.createTestCase(moduleData.id, {
        name: newName,
        input,
        expectedOutput: output,
      });
      setNewName('');
      setNewInput('{}');
      setNewOutput('{}');
      setShowAdd(false);
      loadTestCases();
    } catch (e: any) {
      alert('Invalid JSON: ' + e.message);
    }
  };

  const handleRunAll = async () => {
    setRunning(true);
    try {
      await api.runTests(moduleData.id);
      loadTestCases();
    } catch (e: any) {
      alert('Run tests failed: ' + e.message);
    }
    setRunning(false);
  };

  const handleDelete = async (id: string) => {
    await api.deleteTestCase(id);
    loadTestCases();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8' }}>TEST CASES ({testCases.length})</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => setShowAdd(!showAdd)} style={btnStyle}>+ Add</button>
          <button onClick={handleRunAll} disabled={running} style={{ ...btnStyle, background: running ? '#334155' : '#3B82F6' }}>
            {running ? 'Running...' : 'Run All'}
          </button>
        </div>
      </div>

      {showAdd && (
        <div style={{ marginBottom: 12, padding: 8, background: '#0F172A', borderRadius: 4 }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Test name"
            style={inputStyle}
          />
          <label style={{ fontSize: 10, color: '#64748B', marginTop: 4, display: 'block' }}>Input JSON</label>
          <textarea value={newInput} onChange={(e) => setNewInput(e.target.value)} rows={2} style={textareaStyle} />
          <label style={{ fontSize: 10, color: '#64748B', marginTop: 4, display: 'block' }}>Expected Output JSON</label>
          <textarea value={newOutput} onChange={(e) => setNewOutput(e.target.value)} rows={2} style={textareaStyle} />
          <button onClick={handleAdd} style={{ ...btnStyle, marginTop: 4 }}>Create</button>
        </div>
      )}

      {loading ? (
        <p style={{ color: '#64748B', fontSize: 12 }}>Loading...</p>
      ) : testCases.length === 0 ? (
        <p style={{ color: '#64748B', fontSize: 12 }}>No test cases yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {testCases.map((tc) => (
            <div key={tc.id} style={{
              padding: '6px 8px',
              background: '#0F172A',
              borderRadius: 4,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <span style={{ fontSize: 12, color: '#E2E8F0' }}>{tc.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{
                  fontSize: 10,
                  padding: '1px 6px',
                  borderRadius: 3,
                  background: '#334155',
                  color: runResults[tc.id] === 'pass' ? '#10B981' : runResults[tc.id] === 'fail' ? '#EF4444' : '#64748B',
                }}>
                  {runResults[tc.id] || 'untested'}
                </span>
                <button onClick={() => handleDelete(tc.id)} style={{ ...btnStyle, padding: '1px 6px', fontSize: 10 }}>del</button>
              </div>
            </div>
          ))}
        </div>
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
  padding: '3px 10px',
  fontSize: 11,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '4px 6px',
  background: '#1E293B',
  border: '1px solid #334155',
  borderRadius: 4,
  color: '#E2E8F0',
  fontSize: 11,
  boxSizing: 'border-box',
  marginBottom: 4,
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: '4px 6px',
  background: '#1E293B',
  border: '1px solid #334155',
  borderRadius: 4,
  color: '#E2E8F0',
  fontSize: 10,
  fontFamily: 'monospace',
  boxSizing: 'border-box',
  resize: 'vertical',
};
