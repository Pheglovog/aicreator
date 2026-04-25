const BASE_URL = '/api/v1';

async function request(
  method: string,
  path: string,
  body?: unknown,
): Promise<any> {
  const opts: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== undefined) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${BASE_URL}${path}`, opts);
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  if (!res.ok) {
    const errData = JSON.parse(text);
    throw new Error(errData.error || `Request failed with status ${res.status}`);
  }
  return JSON.parse(text);
}

export const api = {
  // Projects
  listProjects: () => request('GET', '/projects'),
  createProject: (body: any) => request('POST', '/projects', body),
  getProject: (id: string) => request('GET', `/projects/${id}`),
  updateProject: (id: string, body: any) => request('PATCH', `/projects/${id}`, body),
  deleteProject: (id: string) => request('DELETE', `/projects/${id}`),

  // Constitution
  getConstitution: (projectId: string) => request('GET', `/projects/${projectId}/constitution`),
  upsertConstitution: (projectId: string, body: any) => request('PUT', `/projects/${projectId}/constitution`, body),

  // Layer Constraints
  getLayerConstraints: (projectId: string, layer: string) => request('GET', `/projects/${projectId}/layers/${layer}/constraints`),
  upsertLayerConstraints: (projectId: string, layer: string, body: any) => request('PUT', `/projects/${projectId}/layers/${layer}/constraints`, body),

  // Modules
  listModules: (projectId: string) => request('GET', `/projects/${projectId}/modules`),
  createModule: (projectId: string, body: any) => request('POST', `/projects/${projectId}/modules`, body),
  getModule: (id: string) => request('GET', `/modules/${id}`),
  updateModule: (id: string, body: any) => request('PATCH', `/modules/${id}`, body),
  deleteModule: (id: string) => request('DELETE', `/modules/${id}`),
  getModuleFilePath: (id: string) => request('GET', `/modules/${id}/file-path`),

  // Connections
  listConnections: (projectId: string) => request('GET', `/projects/${projectId}/connections`),
  createConnection: (projectId: string, body: any) => request('POST', `/projects/${projectId}/connections`, body),
  deleteConnection: (id: string) => request('DELETE', `/connections/${id}`),

  // Test Cases
  listTestCases: (moduleId: string) => request('GET', `/modules/${moduleId}/test-cases`),
  createTestCase: (moduleId: string, body: any) => request('POST', `/modules/${moduleId}/test-cases`, body),
  deleteTestCase: (id: string) => request('DELETE', `/test-cases/${id}`),

  // Runtime
  runModule: (moduleId: string, input: any) => request('POST', `/runtime/run-module/${moduleId}`, { input }),
  runTests: (moduleId: string) => request('POST', `/runtime/run-tests/${moduleId}`),
  runPipeline: (projectId: string, input?: any) => request('POST', `/runtime/run-pipeline/${projectId}`, input ? { initialInput: input } : {}),

  // Metrics
  getModuleMetricsSummary: (moduleId: string) => request('GET', `/metrics/module/${moduleId}/summary`),
  getModuleMetricsHistory: (moduleId: string) => request('GET', `/metrics/module/${moduleId}/history`),
  getProjectHeatmap: (projectId: string) => request('GET', `/metrics/project/${projectId}/heatmap`),

  // Settings
  getSettings: () => request('GET', '/settings'),
  updateSettings: (body: any) => request('PUT', '/settings', body),
  testConnection: () => request('POST', '/settings/test-connection'),

  // AI (SSE)
  generateCode: (body: any, onEvent: (event: MessageEvent) => void): EventSource | null => {
    // Use fetch + ReadableStream for POST-based SSE
    const controller = new AbortController();
    fetch(`${BASE_URL}/ai/generate-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    }).then(async (res) => {
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        let currentEvent = '';
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7);
          } else if (line.startsWith('data: ')) {
            const data = line.slice(6);
            onEvent(new MessageEvent(currentEvent, { data }));
          }
        }
      }
    }).catch((err) => {
      if (err.name !== 'AbortError') {
        onEvent(new MessageEvent('error', { data: JSON.stringify({ type: 'error', message: err.message }) }));
      }
    });
    return null;
  },

  generateTests: (moduleId: string, onEvent: (event: MessageEvent) => void): void => {
    fetch(`${BASE_URL}/ai/generate-tests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId }),
    }).then(async (res) => {
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        let currentEvent = '';
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEvent = line.slice(7);
          } else if (line.startsWith('data: ')) {
            const data = line.slice(6);
            onEvent(new MessageEvent(currentEvent, { data }));
          }
        }
      }
    }).catch((err) => {
      onEvent(new MessageEvent('error', { data: JSON.stringify({ type: 'error', message: err.message }) }));
    });
  },
};
