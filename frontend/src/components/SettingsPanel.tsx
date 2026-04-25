import { useEffect } from 'react';
import { useSettingsStore } from '../stores/settings-store';
import { theme } from '../theme';

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  background: theme.bgInput,
  border: `1px solid ${theme.border}`,
  borderRadius: 'var(--radius-sm)',
  color: theme.textPrimary,
  fontSize: 13,
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 500,
  color: theme.textSecondary,
  marginBottom: 4,
};

const btnStyle: React.CSSProperties = {
  padding: '7px 16px',
  borderRadius: 'var(--radius-sm)',
  border: 'none',
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
};

export function SettingsPanel() {
  const {
    apiUrl, modelName, apiKey, apiKeySource,
    loading, saving, testing, testResult, panelOpen,
    loadSettings, saveSettings, testConnection,
    setApiUrl, setModelName, setApiKey, setApiKeySource,
    closePanel,
  } = useSettingsStore();

  useEffect(() => {
    if (panelOpen) {
      loadSettings();
    }
  }, [panelOpen, loadSettings]);

  if (!panelOpen) return null;

  return (
    <div
      onClick={closePanel}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: theme.bgCard,
          border: `1px solid ${theme.border}`,
          borderRadius: 'var(--radius-lg)',
          width: 440,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: `1px solid ${theme.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: theme.textPrimary }}>
            AI Provider Settings
          </span>
          <button onClick={closePanel} style={{
            background: 'none', border: 'none', color: theme.textMuted,
            cursor: 'pointer', fontSize: 18,
          }}>&times;</button>
        </div>

        {/* Form */}
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {loading && (
            <div style={{ textAlign: 'center', color: theme.textMuted, fontSize: 12 }}>Loading...</div>
          )}

          {!loading && (
            <>
              {/* API URL */}
              <div>
                <label style={labelStyle}>API Base URL</label>
                <input
                  style={inputStyle}
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>

              {/* Model Name */}
              <div>
                <label style={labelStyle}>Model Name</label>
                <input
                  style={inputStyle}
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="gpt-4o"
                />
              </div>

              {/* API Key */}
              <div>
                <label style={labelStyle}>API Key</label>
                <input
                  style={{ ...inputStyle }}
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={apiKeySet ? "••••••••" : "Enter API key"}
                  disabled={apiKeySource === 'env'}
                />

                {/* Env var toggle */}
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  marginTop: 6, cursor: 'pointer', fontSize: 11, color: theme.textMuted,
                }}>
                  <input
                    type="checkbox"
                    checked={apiKeySource === 'env'}
                    onChange={(e) => setApiKeySource(e.target.checked ? 'env' : 'manual')}
                    style={{ accentColor: theme.accent }}
                  />
                  Use environment variable (OPENAI_API_KEY)
                </label>
                {apiKeySource === 'env' && (
                  <div style={{ fontSize: 11, color: theme.success, marginTop: 2 }}>
                    Will read from OPENAI_API_KEY env var
                  </div>
                )}
              </div>

              {/* Test result */}
              {testResult && (
                <div style={{
                  padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                  fontSize: 12,
                  background: testResult.success ? theme.success + '18' : theme.error + '18',
                  color: testResult.success ? theme.success : theme.error,
                }}>
                  {testResult.success ? 'Connection successful!' : `Error: ${testResult.error}`}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 20px',
          borderTop: `1px solid ${theme.border}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <button
            onClick={() => testConnection()}
            disabled={testing || loading}
            style={{
              ...btnStyle,
              background: testing ? theme.textMuted : theme.borderLight,
              color: theme.textPrimary,
              opacity: testing || loading ? 0.5 : 1,
            }}
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={closePanel} style={{
              ...btnStyle, background: 'transparent',
              border: `1px solid ${theme.border}`, color: theme.textSecondary,
            }}>
              Cancel
            </button>
            <button
              onClick={() => saveSettings()}
              disabled={saving || loading}
              style={{
                ...btnStyle,
                background: saving ? theme.textMuted : theme.accent,
                color: '#000',
                opacity: saving || loading ? 0.5 : 1,
              }}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
