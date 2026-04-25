import { useState } from 'react';
import type { ModuleData } from '../../../stores/editor-store';
import { api } from '../../../api/client';

interface Props {
  moduleData: ModuleData;
}

const fieldTypes = ['string', 'integer', 'number', 'boolean', 'array', 'object'];

export function SchemaTab({ moduleData }: Props) {
  const [inputSchema, setInputSchema] = useState<Record<string, any>>(moduleData.inputSchema || {});
  const [outputSchema, setOutputSchema] = useState<Record<string, any>>(moduleData.outputSchema || {});
  const [saving, setSaving] = useState(false);

  const addField = (schema: Record<string, any>, setSchema: (s: Record<string, any>) => void, name: string) => {
    if (!name.trim() || schema[name]) return;
    const updated = { ...schema, [name]: { type: 'string', description: '', required: false } };
    setSchema(updated);
  };

  const removeField = (schema: Record<string, any>, setSchema: (s: Record<string, any>) => void, name: string) => {
    const updated = { ...schema };
    delete updated[name];
    setSchema(updated);
  };

  const updateFieldType = (schema: Record<string, any>, setSchema: (s: Record<string, any>) => void, name: string, type: string) => {
    const updated = { ...schema, [name]: { ...schema[name], type } };
    setSchema(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateModule(moduleData.id, { inputSchema, outputSchema });
    } catch (e: any) {
      alert('Save failed: ' + e.message);
    }
    setSaving(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
        <button onClick={handleSave} disabled={saving} style={{
          ...btnStyle,
          background: saving ? '#334155' : '#3B82F6',
        }}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      <SchemaEditor
        title="INPUT SCHEMA"
        schema={inputSchema}
        onAdd={(name) => addField(inputSchema, setInputSchema, name)}
        onRemove={(name) => removeField(inputSchema, setInputSchema, name)}
        onUpdateType={(name, type) => updateFieldType(inputSchema, setInputSchema, name, type)}
      />

      <SchemaEditor
        title="OUTPUT SCHEMA"
        schema={outputSchema}
        onAdd={(name) => addField(outputSchema, setOutputSchema, name)}
        onRemove={(name) => removeField(outputSchema, setOutputSchema, name)}
        onUpdateType={(name, type) => updateFieldType(outputSchema, setOutputSchema, name, type)}
      />
    </div>
  );
}

function SchemaEditor({ title, schema, onAdd, onRemove, onUpdateType }: {
  title: string;
  schema: Record<string, any>;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
  onUpdateType: (name: string, type: string) => void;
}) {
  const [newField, setNewField] = useState('');
  const fields = Object.entries(schema);

  return (
    <div style={{ marginBottom: 16 }}>
      <h4 style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', marginBottom: 4 }}>{title}</h4>

      {fields.map(([name, def]: [string, any]) => (
        <div key={name} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 0',
          borderBottom: '1px solid #1E293B',
        }}>
          <span style={{ fontSize: 11, color: '#E2E8F0', flex: 1 }}>{name}</span>
          <select
            value={def.type || 'string'}
            onChange={(e) => onUpdateType(name, e.target.value)}
            style={{ fontSize: 10, padding: '1px 4px', background: '#0F172A', border: '1px solid #334155', borderRadius: 2, color: '#E2E8F0' }}
          >
            {fieldTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={() => onRemove(name)} style={{ ...btnStyle, padding: '1px 6px', fontSize: 10, color: '#EF4444' }}>x</button>
        </div>
      ))}

      <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
        <input
          value={newField}
          onChange={(e) => setNewField(e.target.value)}
          placeholder="Field name"
          onKeyDown={(e) => { if (e.key === 'Enter' && newField.trim()) { onAdd(newField); setNewField(''); } }}
          style={inputStyle}
        />
        <button onClick={() => { if (newField.trim()) { onAdd(newField); setNewField(''); } }} style={btnStyle}>+</button>
      </div>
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
  flex: 1,
  padding: '4px 6px',
  background: '#0F172A',
  border: '1px solid #334155',
  borderRadius: 4,
  color: '#E2E8F0',
  fontSize: 11,
};
