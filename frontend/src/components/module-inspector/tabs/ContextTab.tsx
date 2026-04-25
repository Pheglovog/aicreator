import type { ModuleData } from '../../../stores/editor-store';

interface Props {
  moduleData: ModuleData;
}

export function ContextTab({ moduleData }: Props) {
  const ctx = moduleData.generationContext as any;

  if (!ctx) {
    return (
      <div>
        <p style={{ color: '#64748B', fontSize: 12 }}>
          No generation context available. This module has not been AI-generated yet.
        </p>
      </div>
    );
  }

  // Handle both single and array context
  const contexts = Array.isArray(ctx) ? ctx : [ctx];
  const latest = contexts[contexts.length - 1];

  return (
    <div>
      <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
        GENERATION HISTORY ({contexts.length})
      </h4>

      {contexts.map((c: any, i: number) => (
        <div key={i} style={{
          padding: 8,
          background: '#0F172A',
          borderRadius: 4,
          marginBottom: 8,
          borderLeft: '3px solid #3B82F6',
        }}>
          <div style={{ fontSize: 10, color: '#64748B', marginBottom: 4 }}>
            {c.timestamp || 'Unknown date'}
          </div>

          {c.prompt && (
            <div style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8' }}>Prompt:</span>
              <p style={{ fontSize: 11, color: '#E2E8F0', margin: '2px 0 0' }}>{c.prompt}</p>
            </div>
          )}

          {c.designDecisions && (
            <div style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 600, color: '#94A3B8' }}>Design Decisions:</span>
              <p style={{ fontSize: 11, color: '#E2E8F0', margin: '2px 0 0' }}>{c.designDecisions}</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, fontSize: 10, color: '#64748B' }}>
            {c.aiModel && <span>Model: {c.aiModel}</span>}
            {c.constitutionVersion != null && <span>Constitution v{c.constitutionVersion}</span>}
            {c.referencedModuleIds?.length > 0 && <span>Refs: {c.referencedModuleIds.length}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
