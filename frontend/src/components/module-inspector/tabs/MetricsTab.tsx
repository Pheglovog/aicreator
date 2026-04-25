import { useState, useEffect } from 'react';
import type { ModuleData } from '../../../stores/editor-store';
import { api } from '../../../api/client';

interface Props {
  moduleData: ModuleData;
}

interface MetricsSummary {
  avgExecutionTimeMs: number;
  maxExecutionTimeMs: number;
  p95ExecutionTimeMs: number;
  avgMemoryUsageKb: number;
  maxMemoryUsageKb: number;
  totalInvocations: number;
  errorCount: number;
}

export function MetricsTab({ moduleData }: Props) {
  const [summary, setSummary] = useState<MetricsSummary | null>(null);

  useEffect(() => {
    loadMetrics();
  }, [moduleData.id]);

  const loadMetrics = async () => {
    try {
      const data = await api.getModuleMetricsSummary(moduleData.id);
      setSummary(data);
    } catch {
      setSummary(null);
    }
  };

  if (!summary) {
    return <p style={{ color: '#64748B', fontSize: 12 }}>No metrics data yet. Run the module to see metrics.</p>;
  }

  return (
    <div>
      <h4 style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 8 }}>EXECUTION METRICS</h4>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <MetricCard label="Avg Time" value={`${summary.avgExecutionTimeMs.toFixed(1)}ms`} />
        <MetricCard label="P95 Time" value={`${summary.p95ExecutionTimeMs.toFixed(1)}ms`} />
        <MetricCard label="Max Time" value={`${summary.maxExecutionTimeMs}ms`} />
        <MetricCard label="Avg Memory" value={`${summary.avgMemoryUsageKb.toFixed(0)}KB`} />
        <MetricCard label="Max Memory" value={`${summary.maxMemoryUsageKb}KB`} />
        <MetricCard label="Invocations" value={`${summary.totalInvocations}`} />
      </div>

      {summary.errorCount > 0 && (
        <div style={{ marginTop: 8, padding: '4px 8px', background: '#7F1D1D', borderRadius: 4, color: '#FCA5A5', fontSize: 11 }}>
          Errors: {summary.errorCount}
        </div>
      )}

      <p style={{ color: '#475569', fontSize: 10, marginTop: 12 }}>
        Charts with Recharts will be added in a future update.
      </p>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: '6px 8px', background: '#0F172A', borderRadius: 4 }}>
      <div style={{ fontSize: 10, color: '#64748B' }}>{label}</div>
      <div style={{ fontSize: 14, color: '#E2E8F0', fontWeight: 600 }}>{value}</div>
    </div>
  );
}
