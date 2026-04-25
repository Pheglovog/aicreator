import { useState } from 'react';
import type { ModuleData } from '../../../stores/editor-store';
import { useInspectorStore } from '../../../stores/inspector-store';
import { api } from '../../../api/client';

interface Props {
  moduleData: ModuleData;
}

export function CodeTab({ moduleData }: Props) {
  const { isGenerating, generationStream, startGeneration, appendStream, endGeneration } = useInspectorStore();
  const [prompt, setPrompt] = useState('');

  const handleGenerate = () => {
    if (!prompt.trim() || isGenerating) return;
    startGeneration();

    api.generateCode(
      {
        moduleId: moduleData.id,
        prompt,
        language: moduleData.language,
        referenceModuleIds: [],
      },
      (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'code_chunk') {
            appendStream(data.data || '');
          } else if (data.type === 'complete') {
            endGeneration();
          } else if (data.type === 'error') {
            endGeneration();
          }
        } catch {
          endGeneration();
        }
      },
    );
  };

  return (
    <div>
      {/* AI Generate Section */}
      <div style={{ marginBottom: 12 }}>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what you want the module to do..."
          rows={3}
          style={{
            width: '100%',
            padding: 8,
            background: '#0F172A',
            border: '1px solid #334155',
            borderRadius: 4,
            color: '#E2E8F0',
            fontSize: 12,
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          style={{
            marginTop: 4,
            width: '100%',
            padding: '6px 12px',
            background: isGenerating ? '#334155' : '#3B82F6',
            border: 'none',
            borderRadius: 4,
            color: '#E2E8F0',
            fontSize: 12,
            cursor: isGenerating ? 'not-allowed' : 'pointer',
          }}
        >
          {isGenerating ? 'Generating...' : 'AI Generate'}
        </button>
      </div>

      {/* Generated/Streaming Code */}
      {(generationStream || isGenerating) && (
        <div style={{ marginBottom: 12 }}>
          <h4 style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', marginBottom: 4 }}>GENERATED CODE</h4>
          <pre style={{
            background: '#0F172A',
            padding: 8,
            borderRadius: 4,
            fontSize: 11,
            color: '#94A3B8',
            overflow: 'auto',
            maxHeight: 300,
            whiteSpace: 'pre-wrap',
          }}>
            {generationStream || 'Waiting for response...'}
          </pre>
        </div>
      )}

      {/* Current Code */}
      {moduleData.implementationCode && (
        <div>
          <h4 style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', marginBottom: 4 }}>CURRENT CODE</h4>
          <pre style={{
            background: '#0F172A',
            padding: 8,
            borderRadius: 4,
            fontSize: 11,
            color: '#94A3B8',
            overflow: 'auto',
            maxHeight: 300,
            whiteSpace: 'pre-wrap',
          }}>
            {moduleData.implementationCode as string}
          </pre>
        </div>
      )}

      {!moduleData.implementationCode && !generationStream && (
        <p style={{ color: '#64748B', fontSize: 12 }}>
          No code yet. Use AI Generate or write code manually.
        </p>
      )}
    </div>
  );
}
