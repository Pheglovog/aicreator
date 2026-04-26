import type { ModuleData } from '../../../stores/editor-store';
import { useLSPDiagnostics } from '../../../stores/lsp-diagnostics-store';

interface Props {
  moduleData: ModuleData;
  moduleId: string;
}

export function ContextTab({ moduleData, moduleId }: Props) {
  const diagnostics = useLSPDiagnostics(s => s.diagnostics[moduleId] || []);
  const summary = useLSPDiagnostics(s => s.getSummary(moduleId));

  const ctx = moduleData.generationContext as any;

  return (
    <div>
      {/* LSP Diagnostics Summary */}
      <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
        DIAGNOSTICS
      </h4>
      {diagnostics.length === 0 ? (
        <p style={{ color: '#22C55E', fontSize: 12, marginBottom: 12 }}>
          No issues found
        </p>
      ) : (
        <div style={{
          padding: 8,
          background: '#0F172A',
          borderRadius: 4,
          marginBottom: 12,
          borderLeft: `3px solid ${summary.errors > 0 ? '#EF4444' : summary.warnings > 0 ? '#F59E0B' : '#3B82F6'}`,
        }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: diagnostics.length > 0 ? 8 : 0 }}>
            {summary.errors > 0 && (
              <span style={{ fontSize: 11, color: '#EF4444', fontWeight: 600 }}>
                {summary.errors} error{summary.errors > 1 ? 's' : ''}
              </span>
            )}
            {summary.warnings > 0 && (
              <span style={{ fontSize: 11, color: '#F59E0B', fontWeight: 600 }}>
                {summary.warnings} warning{summary.warnings > 1 ? 's' : ''}
              </span>
            )}
            {summary.infos > 0 && (
              <span style={{ fontSize: 11, color: '#3B82F6' }}>
                {summary.infos} info
              </span>
            )}
          </div>
          {/* Show first few diagnostics */}
          {diagnostics.slice(0, 10).map((d, i) => (
            <div key={i} style={{
              fontSize: 10,
              color: d.severity === 1 ? '#FCA5A5' : d.severity === 2 ? '#FCD34D' : '#93C5FD',
              marginBottom: 4,
              wordBreak: 'break-word',
            }}>
              <span style={{ fontWeight: 600 }}>
                L{d.range.startLine + 1}
              </span>
              {' '}
              {d.message}
            </div>
          ))}
          {diagnostics.length > 10 && (
            <span style={{ fontSize: 10, color: '#64748B' }}>
              ...and {diagnostics.length - 10} more
            </span>
          )}
        </div>
      )}

      {/* Generation History */}
      {!ctx ? (
        <div>
          <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
            GENERATION HISTORY
          </h4>
          <p style={{ color: '#64748B', fontSize: 12 }}>
            No generation context available. This module has not been AI-generated yet.
          </p>
        </div>
      ) : (
        <>
          <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>
            GENERATION HISTORY ({(Array.isArray(ctx) ? ctx : [ctx]).length})
          </h4>

          {(Array.isArray(ctx) ? ctx : [ctx]).map((c: any, i: number) => (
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
        </>
      )}
    </div>
  );
}
